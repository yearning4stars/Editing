"use strict";
/* บัญชีผู้เล่น + ซิงก์ข้อมูลกับ Firestore (users/{uid})
   เครื่องผู้เล่นเป็นที่เก็บหลักระหว่างเล่น แล้วส่งขึ้นคลาวด์ตามหลัง เน็ตหลุดก็ยังเล่นต่อได้ */
G.Cloud = {
  SDK: "https://www.gstatic.com/firebasejs/13.5.1/",
  DOMAIN: "@citydays.example.com",   // Firebase ต้องใช้อีเมล จึงแปลงชื่อผู้ใช้เป็นอีเมลสมมติ (ไม่มีการส่งเมลจริง)
  db: null, auth: null, user: null, name: "", connecting: false, error: "", status: "", timer: 0, signingUp: false,

  configured() { return !!G.FIREBASE_CONFIG; },

  label() {
    if (!this.configured()) return "ยังไม่ได้ตั้งค่าออนไลน์";
    if (this.connecting) return "กำลังเชื่อมต่อ";
    return this.user ? this.name : "ยังไม่ได้เข้าสู่ระบบ";
  },

  init() {
    if (!this.configured()) return;
    this.connecting = true; this.refresh();
    const load = file => new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = this.SDK + file; s.onload = ok; s.onerror = () => no(new Error("load"));
      document.head.appendChild(s);
    });
    const giveUp = setTimeout(() => this.settle("เชื่อมต่อ Firebase ไม่ได้ ตอนนี้เล่นแบบไม่ล็อกอิน"), 8000);
    load("firebase-app-compat.js")
      .then(() => Promise.all([load("firebase-auth-compat.js"), load("firebase-firestore-compat.js")]))
      .then(() => {
        firebase.initializeApp(G.FIREBASE_CONFIG);
        this.auth = firebase.auth(); this.db = firebase.firestore();
        this.auth.onAuthStateChanged(u => { clearTimeout(giveUp); this.onUser(u); });
      })
      .catch(() => { clearTimeout(giveUp); this.settle("เชื่อมต่อ Firebase ไม่ได้ ตรวจอินเทอร์เน็ตแล้วเปิดหน้าใหม่"); });
  },

  settle(error) { this.connecting = false; this.error = error || ""; this.refresh(); },
  /* วาดหน้าเมนูใหม่ ถ้ากำลังอยู่หน้าเมนู */
  refresh() { if (!G.$("lobby").hidden && ["hub", "account", "team"].includes(G.Lobby.sel.view) && !G.Lobby.sel.shop) G.Lobby.render(); },

  /* สลับชุดข้อมูลในเครื่องไปตามบัญชี */
  use(uid) {
    if (uid !== G.Store.uid && G.Team) G.Team.detach();
    G.Store.uid = uid;
    G.Meta.d = null; G.Avatar.img = undefined; G.usedEvents = [];
    G.Lobby.sel.origin = "backstreets"; G.Lobby.sel.sub = null; G.Lobby.sel.reason = "nochoice"; G.Lobby.sel.name = "";
  },

  async onUser(u) {
    if (this.signingUp) return;                 // signUp() จัดการเองหลังย้ายข้อมูลเสร็จ
    if (G.$("lobby").hidden) return;           // อยู่ระหว่างเล่น ไม่สลับข้อมูลกลางคัน
    this.user = u; this.name = u ? u.email.split("@")[0] : "";
    this.use(u ? u.uid : "");
    G.Lobby.sel.name = this.name || "ผู้สมัครหมายเลข " + G.rnd(100, 999);
    if (u) await this.pull();
    this.settle(this.error);
  },

  keys() { return { meta: G.Meta.KEY, save: G.CONFIG.SAVE_KEY, avatar: G.Avatar.KEY }; },
  dirtyKey() { return G.Store.key("citydays_dirty"); },

  /* ส่งขึ้นคลาวด์แบบรวบยอด */
  queue() {
    try { localStorage.setItem(this.dirtyKey(), "1"); } catch (e) {}
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.push(), 1500);
  },
  async push() {
    clearTimeout(this.timer);
    if (!this.user || !this.db || G.Store.uid !== this.user.uid) return false;
    const data = { name: this.name, updatedAt: firebase.firestore.FieldValue.serverTimestamp() };
    const k = this.keys();
    Object.keys(k).forEach(f => data[f] = localStorage.getItem(G.Store.key(k[f])));
    const dirty = this.dirtyKey();
    try {
      localStorage.removeItem(dirty);
      await this.db.collection("users").doc(this.user.uid).set(data);
      this.status = "บันทึกขึ้นคลาวด์แล้ว";
      return true;
    } catch (e) {
      localStorage.setItem(dirty, "1");
      this.status = "ยังส่งขึ้นคลาวด์ไม่สำเร็จ จะลองใหม่ครั้งถัดไป";
      console.warn(e);
      return false;
    }
  },

  /* เข้าสู่ระบบ: ถ้าเครื่องนี้มีของที่ยังไม่ได้ส่ง ส่งขึ้นก่อน ไม่งั้นใช้ของบนคลาวด์ */
  async pull() {
    try {
      if (localStorage.getItem(this.dirtyKey())) return await this.push();
      const snap = await this.db.collection("users").doc(this.user.uid).get();
      if (!snap.exists) return await this.push();
      const d = snap.data(), k = this.keys();
      Object.keys(k).forEach(f => {
        if (typeof d[f] === "string") localStorage.setItem(G.Store.key(k[f]), d[f]);
        else localStorage.removeItem(G.Store.key(k[f]));
      });
      G.Meta.d = null; G.Avatar.img = undefined;
      this.status = "โหลดข้อมูลจากคลาวด์แล้ว";
    } catch (e) {
      console.warn(e);
      this.status = "โหลดข้อมูลจากคลาวด์ไม่ได้ ใช้ข้อมูลในเครื่องไปก่อน";
    }
  },

  checkInput(name, pass) {
    if (!/^[a-z0-9_]{3,20}$/.test(name)) return "ชื่อผู้ใช้ต้องเป็น a-z, 0-9 หรือ _ ยาว 3-20 ตัว";
    if (pass.length < 6) return "รหัสผ่านต้องยาวอย่างน้อย 6 ตัว";
    return "";
  },
  explain(e) {
    const m = {
      "auth/email-already-in-use": "ชื่อผู้ใช้นี้มีคนใช้แล้ว ลองชื่ออื่น",
      "auth/invalid-credential": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
      "auth/wrong-password": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
      "auth/user-not-found": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
      "auth/too-many-requests": "ลองผิดหลายครั้งเกินไป รอสักครู่แล้วลองใหม่",
      "auth/network-request-failed": "ต่อเน็ตไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่",
      "auth/operation-not-allowed": "ยังไม่ได้เปิด Email/Password ใน Firebase Console"
    };
    return m[e.code] || "ทำรายการไม่สำเร็จ (" + (e.code || e.message) + ")";
  },

  async signIn(name, pass) {
    name = name.trim().toLowerCase();
    const bad = this.checkInput(name, pass); if (bad) return bad;
    try { await this.auth.signInWithEmailAndPassword(name + this.DOMAIN, pass); return ""; }
    catch (e) { return this.explain(e); }
  },

  /* สมัครใหม่: ข้อมูลที่เล่นไว้แบบไม่ล็อกอินบนเครื่องนี้จะถูกคัดลอกเข้าบัญชีใหม่ */
  async signUp(name, pass) {
    name = name.trim().toLowerCase();
    const bad = this.checkInput(name, pass); if (bad) return bad;
    this.signingUp = true;
    try {
      const cred = await this.auth.createUserWithEmailAndPassword(name + this.DOMAIN, pass);
      const k = this.keys(), guest = {};
      Object.keys(k).forEach(f => guest[f] = localStorage.getItem(k[f]));
      this.signingUp = false;
      this.use(cred.user.uid);
      Object.keys(k).forEach(f => { if (guest[f] !== null) localStorage.setItem(G.Store.key(k[f]), guest[f]); });
      localStorage.setItem(this.dirtyKey(), "1");
      await this.onUser(cred.user);
      return "";
    } catch (e) { this.signingUp = false; return this.explain(e); }
  },

  async signOut() {
    await this.push();
    await this.auth.signOut();
  }
};
