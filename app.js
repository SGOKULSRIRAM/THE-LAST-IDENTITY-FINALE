"use strict";
const $ = (s) => document.querySelector(s),
  K = "tli_db_v1";
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCsWGZktLVfvwopFE9-lzVT8r00RkZiaAg",
  authDomain: "the-last-identity-demo.firebaseapp.com",
  projectId: "the-last-identity-demo",
  storageBucket: "the-last-identity-demo.firebasestorage.app",
  messagingSenderId: "788579673830",
  appId: "1:788579673830:web:c4c9a445bb4733da39bd27",
};
const BOOTSTRAP_ADMIN_EMAIL = "singavarapugokul08@gmail.com";
let fbAuth = null,
  fbStore = null,
  cloudMode = false,
  cloudStaff = [];
try {
  if (typeof firebase !== "undefined") {
    firebase.initializeApp(FIREBASE_CONFIG);
    fbAuth = firebase.auth();
    fbStore = firebase.firestore();
  }
} catch (error) {
  console.error("Firebase initialization failed", error);
}
const e = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const ST = [
  "Newly Registered",
  "Under Investigation",
  "Possible Lead Found",
  "Awaiting Review",
  "Further Verification Required",
  "Officially Confirmed",
  "Closed",
];
const NAV = {
  dash: "Dashboard",
  missing: "Missing Persons",
  unid: "Unidentified Cases",
  match: "Possible Matches",
  review: "Forensic Review",
  scan: "Biometric Scan Station",
  verify: "Official Verification",
  track: "Case Tracking",
  family: "Family Notification",
  log: "Activity Log",
  users: "User Management",
};
const ROLES = {
  officer: ["dash", "missing", "unid", "match", "scan", "verify", "track", "family", "log"],
  reviewer: ["dash", "match", "review", "scan", "verify", "track", "log"],
  admin: ["dash", "log", "users"],
};
const GEN = ["Male", "Female", "Other", "Unknown"];
const now = () => new Date().toLocaleString(),
  stamp = (s) => ({ s, t: now(), ts: Date.now() }),
  H = (s) => [stamp(s)];

function seed() {
  return {
    users: [
      { ref: "U-1001", name: "Demo Officer", role: "officer", active: true },
      { ref: "U-1002", name: "Demo Reviewer", role: "reviewer", active: true },
      { ref: "U-1003", name: "Demo Admin", role: "admin", active: true },
    ],
    missing: [
      {
        ref: "MP-1001",
        name: "Ravi Kumar (fictional)",
        age: "25-35",
        gender: "Male",
        area: "Eluru Bus Stand",
        date: "2026-10-02",
        cloth: "Blue shirt, black trousers",
        station: "PS-DEMO-01",
        status: "Under Investigation",
        hist: H("Under Investigation"),
      },
      {
        ref: "MP-1002",
        name: "Lakshmi Devi (fictional)",
        age: "40-50",
        gender: "Female",
        area: "Tadepalligudem Market",
        date: "2026-09-15",
        cloth: "Green saree",
        station: "PS-DEMO-02",
        status: "Newly Registered",
        hist: H("Newly Registered"),
      },
      {
        ref: "MP-1003",
        name: "Suresh Babu (fictional)",
        age: "60-70",
        gender: "Male",
        area: "Bhimavaram Railway Station",
        date: "2026-08-20",
        cloth: "White dhoti",
        station: "PS-DEMO-01",
        status: "Officially Confirmed",
        hist: H("Officially Confirmed"),
      },
    ],
    unid: [
      {
        ref: "UC-1001",
        date: "2026-10-20",
        loc: "Eluru Bus Stand surroundings",
        age: "30-40",
        gender: "Male",
        desc: "Medium build, blue shirt",
        team: "Forensic Team A",
        docs: "DOC-REF-11",
        fingerprintRef: "",
        irisRef: "",
        status: "Under Investigation",
        hist: H("Under Investigation"),
      },
      {
        ref: "UC-1002",
        date: "2026-10-25",
        loc: "Kakinada Beach Road",
        age: "20-30",
        gender: "Female",
        desc: "Slim build, red kurta",
        team: "Forensic Team B",
        docs: "",
        fingerprintRef: "",
        irisRef: "",
        status: "Newly Registered",
        hist: H("Newly Registered"),
      },
      {
        ref: "UC-1003",
        date: "2026-08-30",
        loc: "Bhimavaram Railway premises",
        age: "60-75",
        gender: "Male",
        desc: "Elderly, white cloth",
        team: "Forensic Team A",
        docs: "",
        fingerprintRef: "",
        irisRef: "",
        status: "Officially Confirmed",
        hist: H("Officially Confirmed"),
      },
    ],
    leads: [],
    verifications: {},
    family: [
      {
        ref: "MP-1003",
        status: "Notified",
        date: "2026-11-02",
        officer: "Demo Officer",
        comm: "Completed",
        notes: "Fictional follow-up completed.",
      },
    ],
    logs: [{ t: now(), u: "system", a: "Demonstration data initialised" }],
  };
}

let db;
try {
  db = JSON.parse(localStorage.getItem(K));
} catch {}
db = db || seed();
if (!db.verifications) db.verifications = {};
for (const record of db.unid || []) {
  if (!db.verifications[record.ref]) {
    db.verifications[record.ref] = {
      verificationStatus: record.verificationStatus || "Not Requested",
      institutionalRef: record.institutionalRef || "",
      verificationNotes: record.verificationNotes || "",
      verificationOfficer: record.verificationOfficer || "",
    };
  }
  delete record.verificationStatus;
  delete record.institutionalRef;
  delete record.verificationNotes;
  delete record.verificationOfficer;
}
let me = null;
try {
  me = JSON.parse(sessionStorage.getItem("tli_me"));
} catch {}
const save = () => {
  if (cloudMode && fbStore) {
    return fbStore
      .collection("appData")
      .doc("current")
      .set({
        data: db,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      })
      .catch((error) => {
        console.error("Cloud save failed", error);
        toast("Cloud save failed. Your changes may not be shared.");
      });
    return;
  }
  try {
    localStorage.setItem(K, JSON.stringify(db));
  } catch {
    toast("Storage unavailable");
  }
};
const log = (a) => {
  db.logs.unshift({ t: now(), u: me ? me.name : "system", a });
  db.logs = db.logs.slice(0, 200);
  return save();
};
const toast = (m) => {
  const t = $("#ts");
  t.textContent = m;
  t.classList.add("on");
  setTimeout(() => t.classList.remove("on"), 2200);
};
const all = () => [
  ...db.missing.map((x) => ({ ...x, k: "missing" })),
  ...db.unid.map((x) => ({ ...x, k: "unid" })),
];
const badge = (s) => `<span class="b b${ST.indexOf(s)}">${e(s)}</span>`;
const tbl = (h, r) =>
  `<div class="tw"><table><thead><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${r.length ? r.map((x) => `<tr>${x.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${h.length}">No records yet.</td></tr>`}</tbody></table></div>`;
const confirmed = () =>
  all()
    .filter((x) => x.status == "Officially Confirmed")
    .map((x) => x.ref);

const CFG = {
  missing: {
    t: "Missing person",
    pre: "MP-",
    hist: 1,
    opt: [],
    cols: [["name"], ["age"], ["area"], ["date"]],
    h: ["Fictional name", "Age range", "Last seen", "Missing date"],
    f: () => [
      ["name", "Fictional name"],
      ["age", "Age range (e.g. 25-35)"],
      ["gender", "Gender", GEN],
      ["area", "Last-seen area"],
      ["date", "Missing date", "date"],
      ["cloth", "Clothing description"],
      ["station", "Reporting station reference"],
      ["status", "Case status", ST],
    ],
  },
  unid: {
    t: "Unidentified case",
    pre: "UC-",
    hist: 1,
    opt: ["docs"],
    cols: [["date"], ["loc"], ["age"], ["team"]],
    h: ["Discovered", "Location", "Age range", "Team"],
    f: () => [
      ["date", "Discovery date", "date"],
      ["loc", "General discovery location"],
      ["age", "Approximate age range (e.g. 30-40)"],
      ["gender", "Apparent gender", GEN],
      ["desc", "General description"],
      ["team", "Assigned investigation team"],
      ["docs", "Reference documents"],
      ["fingerprintRef", "Fingerprint evidence/reference number"],
      ["irisRef", "Iris evidence/reference number"],
      ["status", "Case status", ST],
    ],
  },
  family: {
    t: "Notification",
    opt: ["notes", "date"],
    f: () => [
      ["ref", "Case reference", confirmed()],
      [
        "status",
        "Notification status",
        ["Pending", "Notified", "Follow-up Needed"],
      ],
      ["date", "Notification date", "date"],
      ["officer", "Responsible authorised officer"],
      [
        "comm",
        "Communication status",
        ["Not Started", "Attempted", "Completed"],
      ],
      ["notes", "Follow-up notes"],
    ],
  },
  users: {
    t: "User",
    pre: "U-",
    opt: [],
    def: { active: true },
    f: () => [
      ["name", "Full name"],
      ["role", "Role", ["officer", "reviewer", "admin"]],
    ],
  },
};

/* modal */
const modal = (h) => {
  $("#mo").innerHTML =
    `<div class="md" role="dialog" aria-modal="true">${h}</div>`;
  $("#mo").classList.add("on");
};
const closeM = () => $("#mo").classList.remove("on");

/* auth */
function login() {
  const u = db.users.find((x) => x.ref == $("#lu").value);
  if ($("#lp").value !== "demo123")
    return ($("#er").textContent = "Wrong demo password. Use demo123.");
  if (!u || !u.active)
    return ($("#er").textContent = "This account is deactivated.");
  me = { ref: u.ref, name: u.name, role: u.role };
  sessionStorage.setItem("tli_me", JSON.stringify(me));
  log("Login: " + u.name);
  boot();
}
async function loginWithGoogle() {
  if (!fbAuth) {
    $("#er").textContent =
      "Firebase could not initialize. Check your internet connection and reload.";
    return;
  }
  try {
    await fbAuth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
  } catch (error) {
    console.error("Google sign-in failed", error);
    $("#er").textContent =
      error.code === "auth/popup-blocked"
        ? "Your browser blocked the Google sign-in popup. Allow popups for this site and try again."
        : `Google sign-in failed: ${error.message}`;
  }
}
async function logout() {
  if (me) await log("Logout: " + me.name);
  const wasCloud = Boolean(fbAuth && fbAuth.currentUser);
  me = null;
  cloudMode = false;
  cloudStaff = [];
  sessionStorage.removeItem("tli_me");
  location.hash = "";
  if (wasCloud && fbAuth) await fbAuth.signOut();
  boot();
}

function boot() {
  if (!me) {
    $("#app").innerHTML =
      `<div class="login"><div class="lb"><img src="icon.svg" alt=""><h1>THE LAST IDENTITY</h1><p>Every Identity Matters. Every Family Deserves to Know.</p>
 <p>Sign in with an authorized Google account to use cloud-saved records.</p><button class="btn" onclick="loginWithGoogle()">Sign in with Google</button>
 <p class="er" id="er"></p><hr>
 <p>Or use the local-only demo account. Demo changes stay in this browser.</p>
 <label>Account<select id="lu">${db.users
   .filter((u) => u.active)
   .map((u) => `<option value="${u.ref}">${e(u.name)} (${u.role})</option>`)
   .join("")}</select></label>
 <label>Demo password<input id="lp" type="password" value="demo123" autocomplete="off"></label>
 <button class="btn2" onclick="login()">Open local demo</button>
 <p>Demonstration login only. Not production authentication. Fictional data only.</p></div></div><div class="mo" id="mo"></div>`;
    return;
  }
  const nv = ROLES[me.role];
  $("#app").innerHTML =
    `<div id="scrollProgress" class="scroll-progress" aria-hidden="true"></div>
 <aside id="sb" aria-label="Main navigation"><div class="brand"><img src="icon.svg" alt=""><span>THE LAST IDENTITY</span><button class="nav-close" aria-label="Close menu" onclick="closeSidebar()">×</button></div><div class="orbit-stage"><div class="orbit-halo" aria-hidden="true"></div><nav>${nv
   .map((k, i) => {
     const angle = (i / nv.length) * Math.PI * 2 - Math.PI / 2;
     const x = Math.cos(angle) * 108;
     const y = (i - (nv.length - 1) / 2) * 48;
     const z = Math.sin(angle) * 70;
     return `<a class="motion-link helix-item" style="--orbit-x:${x.toFixed(1)}px;--orbit-y:${y.toFixed(1)}px;--orbit-z:${z.toFixed(1)}px;--item-delay:${i * 0.09}s" href="#${k}" data-k="${k}">${NAV[k]}</a>`;
   })
   .join("")}</nav></div></aside>
 <button id="navScrim" class="nav-scrim" aria-label="Close navigation" onclick="closeSidebar()"></button>
 <main><header><button class="ic" aria-label="Open menu" aria-controls="sb" onclick="toggleSidebar()">☰</button><h1 id="ttl"></h1><span class="who">${e(me.name)} (${me.role})<button class="btn2 sm" onclick="logout()">Log out</button></span></header>
 <div class="warn">Educational prototype. Fictional records only. Similarity scores are simulated and never prove identity.</div><section id="v"></section></main><div class="mo" id="mo"></div>`;
  $("#sb").onclick = (ev) => {
    if (ev.target.closest("a")) closeSidebar();
  };
  route();
}

function toggleSidebar() {
  const sidebar = $("#sb");
  const scrim = $("#navScrim");
  const open = sidebar.classList.toggle("open");
  scrim?.classList.toggle("on", open);
}

function closeSidebar() {
  $("#sb")?.classList.remove("open");
  $("#navScrim")?.classList.remove("on");
}

function applyScrollProgress() {
  const progress = $("#scrollProgress");
  if (!progress) return;

  const update = () => {
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
  };

  update();
  addEventListener("scroll", update, { passive: true });
}

function applyMotion() {
  applyScrollProgress();
  document.querySelectorAll(".motion-card").forEach((card) => {
    let startX = 0;
    let startY = 0;

    card.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      startX = event.clientX;
      startY = event.clientY;
      card.setPointerCapture(event.pointerId);
      card.classList.add("is-dragging");
    });

    card.addEventListener("pointermove", (event) => {
      if (!card.classList.contains("is-dragging")) return;
      const x = event.clientX - startX;
      const y = event.clientY - startY;
      card.style.transform = `translate(${x}px, ${y}px) scale(1.2)`;
    });

    const snapBack = (event) => {
      if (!card.classList.contains("is-dragging")) return;
      card.classList.remove("is-dragging");
      card.style.transform = "";
      if (card.hasPointerCapture?.(event.pointerId)) {
        card.releasePointerCapture(event.pointerId);
      }
    };

    card.addEventListener("pointerup", snapBack);
    card.addEventListener("pointercancel", snapBack);
  });
}

function route() {
  if (!me) return;
  const nv = ROLES[me.role];
  let k = location.hash.slice(1);
  if (!nv.includes(k)) {
    k = nv[0];
    history.replaceState(null, "", "#" + k);
  }
  $("#ttl").textContent = NAV[k];
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.toggle("on", a.dataset.k == k));
  $("#v").innerHTML = V[k]();
  applyMotion();
}
addEventListener("hashchange", route);
addEventListener("keydown", (ev) => {
  if (ev.key == "Escape") {
    closeM();
    closeSidebar();
  }
});

/* generic CRUD */
function form(k, ref) {
  const c = CFG[k],
    rec = ref ? db[k].find((x) => x.ref == ref) : {},
    f = c.f();
  if (k == "family" && !f[0][2].length && !ref)
    return toast("No officially confirmed cases yet");
  modal(`<h2>${ref ? "Edit " + e(ref) : "New " + c.t.toLowerCase()}</h2><div class="fg">${f.map(([n, l, t]) => `<label>${l}${Array.isArray(t) ? `<select id="f_${n}">${t.map((o) => `<option ${o == rec[n] ? "selected" : ""}>${e(o)}</option>`).join("")}</select>` : ["notes", "desc", "cloth"].includes(n) ? `<textarea id="f_${n}">${e(rec[n])}</textarea>` : `<input id="f_${n}" type="${t || "text"}" value="${e(rec[n])}">`}</label>`).join("")}</div>
 <p class="er" id="er"></p><div class="ac"><button class="btn2" onclick="closeM()">Cancel</button><button class="btn" onclick="saveRec('${k}','${ref || ""}')">Save</button></div>`);
}
function saveRec(k, ref) {
  const c = CFG[k],
    o = {};
  for (const [n, l] of c.f()) {
    o[n] = $("#f_" + n).value.trim();
    if (!o[n] && !c.opt.includes(n))
      return ($("#er").textContent = l + " is required.");
  }
  if (o.age && !/^\d{1,3}\s*-\s*\d{1,3}$/.test(o.age))
    return ($("#er").textContent = "Age range must look like 25-35.");
  for (const [n, , t] of c.f()) {
    if (t == "date" && o[n]) {
      const d = new Date(o[n] + "T00:00:00");
      if (Number.isNaN(d.getTime()))
        return ($("#er").textContent = "Enter a valid date.");
    }
  }
  for (const n of ["fingerprintRef", "irisRef", "institutionalRef"]) {
    if (n in o) {
      const v = o[n];
      if (/^\d{12}$/.test(v.replace(/\s/g, "")) ||
          /^(data:image|base64)/i.test(v) ||
          /aadhaar/i.test(v))
        return ($("#er").textContent =
          "Do not enter biometric images or Aadhaar numbers. Store only external evidence/reference IDs.");
    }
  }
  if (ref) {
    const r = db[k].find((x) => x.ref == ref),
      old = r.status;
    Object.assign(r, o);
    if (r.hist && old != r.status) r.hist.push(stamp(r.status));
    log(`${c.t} ${ref} updated`);
  } else {
    if (c.pre) o.ref = c.pre + (1001 + db[k].length);
    if (k == "family" && db[k].some((x) => x.ref == o.ref))
      return ($("#er").textContent =
        "A notification record already exists for this case.");
    if (db[k].some((x) => x.ref == o.ref))
      return ($("#er").textContent =
        "A record for this reference already exists.");
    if (c.hist) o.hist = H(o.status);
    if (c.def) Object.assign(o, c.def);
    db[k].unshift(o);
    log(`New ${c.t.toLowerCase()} ${o.ref} added`);
  }
  save();
  closeM();
  route();
  toast("Saved");
}
function det(k, ref) {
  const c = CFG[k],
    r = db[k].find((x) => x.ref == ref);
  modal(
    `<h2>${e(ref)}</h2><dl>${c
      .f()
      .map(([n, l]) => `<dt>${l}</dt><dd>${e(k == "unid" && n in verificationFor(ref) ? verificationFor(ref)[n] : r[n]) || "—"}</dd>`)
      .join(
        "",
      )}</dl>${r.hist ? `<h3 style="margin-top:14px">Case history</h3><ul class="tl">${r.hist.map((h) => `<li><b>${e(h.s)}</b><span>${e(h.t)}</span></li>`).join("")}</ul>` : ""}<div class="ac"><button class="btn2" onclick="closeM()">Close</button></div>`,
  );
}
function reg(k) {
  setTimeout(() => fill(k));
  return `<div class="bar"><input id="q" placeholder="Search by reference number" aria-label="Search" oninput="fill('${k}')"><select id="sf" aria-label="Filter by status" onchange="fill('${k}')"><option value="">All statuses</option>${ST.map((s) => `<option>${s}</option>`).join("")}</select>${me.role == "officer" ? `<button class="btn" onclick="form('${k}')">+ Add record</button>` : ""}</div><div id="tb"></div>`;
}
function fill(k) {
  const c = CFG[k],
    q = $("#q").value.toLowerCase(),
    s = $("#sf").value;
  $("#tb").innerHTML = tbl(
    ["Reference", ...c.h, "Status", ""],
    db[k]
      .filter((x) =>
        Object.values(x).some((value) =>
          String(value).toLowerCase().includes(q),
        ) && (!s || x.status == s),
      )
      .map((x) => [
        e(x.ref),
        ...c.cols.map(([n]) => e(x[n])),
        badge(x.status),
        `<button class="btn2 sm" onclick="det('${k}','${x.ref}')">View</button><button class="btn2 sm" onclick="form('${k}','${x.ref}')">Edit</button>`,
      ]),
  );
}

/* status + leads */
function setSt(k, ref, s) {
  const r = db[k].find((x) => x.ref == ref);
  if (!r || r.status == s) return;
  r.status = s;
  r.hist.push(stamp(s));
  log(`Case ${ref} status set to ${s}`);
  save();
}
const caseOf = (ref) => (ref.startsWith("MP") ? "missing" : "unid");
const adv = (ref, s, max) => {
  const r = db[caseOf(ref)].find((x) => x.ref == ref);
  if (ST.indexOf(r.status) < max) setSt(caseOf(ref), ref, s);
};
const ageR = (a) => {
  const m = String(a).match(/\d+/g);
  return m ? [+m[0], +(m[1] ?? m[0])] : [0, 0];
};
const tok = (s) =>
  new Set(
    String(s)
      .toLowerCase()
      .match(/[a-z]{4,}/g) || [],
  );
function score(m, u) {
  let s = 0,
    f = [];
  const [a, b] = ageR(m.age),
    [c, d] = ageR(u.age);
  if (a <= d && c <= b) {
    s += 35;
    f.push("Age range overlap");
  }
  if (m.gender == u.gender && m.gender != "Unknown") {
    s += 15;
    f.push("Gender consistent");
  }
  const A = tok(m.area),
    B = tok(u.loc);
  if ([...A].some((w) => B.has(w))) {
    s += 30;
    f.push("Area keyword overlap");
  }
  const g = (new Date(u.date) - new Date(m.date)) / 864e5;
  if (g >= 0 && g <= 90) {
    s += 20;
    f.push("Found within 90 days of missing date");
  }
  return { s: Math.min(s, 100), f };
}
function gen() {
  let n = 0;
  for (const m of db.missing)
    for (const u of db.unid) {
      if (db.leads.some((l) => l.m == m.ref && l.u == u.ref)) continue;
      const r = score(m, u);
      if (r.s >= 55) {
        db.leads.push({
          id: "L-" + (1001 + db.leads.length),
          m: m.ref,
          u: u.ref,
          score: r.s,
          fields: r.f,
          status: "New",
          notes: "",
        });
        adv(m.ref, "Possible Lead Found", 2);
        adv(u.ref, "Possible Lead Found", 2);
        n++;
      }
    }
  log(`Lead generation run: ${n} new simulated lead(s)`);
  save();
  route();
  toast(n + " new lead(s)");
}
function toReview(id) {
  const l = db.leads.find((x) => x.id == id);
  l.status = "Awaiting Review";
  adv(l.m, "Awaiting Review", 3);
  adv(l.u, "Awaiting Review", 3);
  log(`Lead ${id} sent to review queue`);
  save();
  route();
}
function decide(id, s) {
  const l = db.leads.find((x) => x.id == id);
  l.status = s;
  l.notes = $("#n_" + id).value.trim();
  l.by = me.name;
  if (s == "Further Verification Required") {
    [l.m, l.u].forEach((r) => adv(r, s, 5));
  } else {
    [l.m, l.u].forEach((r) => {
      const x = db[caseOf(r)].find((y) => y.ref == r);
      if (x.status == "Awaiting Review")
        setSt(caseOf(r), r, "Under Investigation");
    });
  }
  log(`Review decision for ${id}: ${s}`);
  save();
  route();
  toast("Decision recorded");
}
const sim = (l) => `${l.score}%<span class="sim">SIMULATED</span>`;
const verificationFor = (ref) =>
  db.verifications[ref] || {
    verificationStatus: "Not Requested",
    institutionalRef: "",
    verificationNotes: "",
    verificationOfficer: "",
  };

function openVerification(ref) {
  const r = db.unid.find((x) => x.ref == ref);
  if (!r) return;
  const v = verificationFor(ref);
  const statuses = [
    "Not Requested",
    "Pending Institutional Check",
    "Matched by Authorized Agency",
    "Not Matched",
    "Inconclusive",
    "Officially Confirmed",
  ];
  modal(`<h2>Official verification — ${e(ref)}</h2>
 <p class="warn">Educational prototype only. No biometric image capture or Aadhaar lookup is performed here. Record evidence and agency-reference IDs obtained through lawful, authorized government procedures.</p>
 <div class="fg">
  <label>Fingerprint evidence/reference number<input id="vf_fingerprint" value="${e(r.fingerprintRef)}" placeholder="External chain-of-custody reference"></label>
  <label>Iris evidence/reference number<input id="vf_iris" value="${e(r.irisRef)}" placeholder="External laboratory reference"></label>
  <label>Verification status<select id="vf_status">${statuses.map((s) => `<option ${s == v.verificationStatus ? "selected" : ""}>${e(s)}</option>`).join("")}</select></label>
  <label>Government agency reference<input id="vf_institutional" value="${e(v.institutionalRef)}" placeholder="Agency/case reference only"></label>
  <label>Authorized officer<input id="vf_officer" value="${e(v.verificationOfficer)}"></label>
  <label>Verification notes<textarea id="vf_notes">${e(v.verificationNotes)}</textarea></label>
 </div>
 <p class="er" id="er"></p><div class="ac"><button class="btn2" onclick="closeM()">Cancel</button><button class="btn" onclick="saveVerification('${ref}')">Save verification record</button></div>`);
}

function saveVerification(ref) {
  const r = db.unid.find((x) => x.ref == ref);
  if (!r) return;
  const fingerprintRef = $("#vf_fingerprint").value.trim();
  const irisRef = $("#vf_iris").value.trim();
  const verificationStatus = $("#vf_status").value;
  const institutionalRef = $("#vf_institutional").value.trim();
  const verificationOfficer = $("#vf_officer").value.trim();
  const verificationNotes = $("#vf_notes").value.trim();
  if (me.role != "reviewer")
    return ($("#er").textContent =
      "Only a forensic reviewer may save official verification details.");

  for (const value of [fingerprintRef, irisRef, institutionalRef]) {
    if (/^\d{12}$/.test(value.replace(/\s/g, "")) ||
        /^(data:image|base64)/i.test(value) ||
        /aadhaar/i.test(value))
      return ($("#er").textContent =
        "Do not enter biometric images or Aadhaar numbers. Store only external reference IDs.");
  }
  if (verificationStatus != "Not Requested" &&
      (!institutionalRef || !verificationOfficer))
    return ($("#er").textContent =
      "Agency reference and responsible officer are required for verification.");
  if (verificationStatus == "Officially Confirmed") {
    r.status = "Officially Confirmed";
    r.hist.push(stamp(r.status));
  }

  Object.assign(r, { fingerprintRef, irisRef });
  db.verifications[ref] = {
    verificationStatus,
    institutionalRef,
    verificationNotes,
    verificationOfficer,
  };
  log(`Official verification record updated for ${ref}: ${verificationStatus}`);
  save();
  closeM();
  route();
  toast("Verification record saved");
}

function setRole(ref, v) {
  const u = db.users.find((x) => x.ref == ref);
  u.role = v;
  if (me?.ref == ref) {
    me.role = v;
    sessionStorage.setItem("tli_me", JSON.stringify(me));
  }
  log(`Role changed for ${ref} to ${v}`);
  save();
  if (me?.ref == ref) route();
  toast("Role updated");
}
function toggleU(ref) {
  const u = db.users.find((x) => x.ref == ref);
  if (ref == me.ref) return toast("You cannot deactivate your own account");
  u.active = !u.active;
  log(`${u.name} ${u.active ? "activated" : "deactivated"}`);
  save();
  route();
}
function formStaff() {
  modal(`<h2>Authorize a Google account</h2><p>First have the person sign in once, then copy their UID from Firebase Authentication → Users.</p>
 <div class="fg"><label>Firebase Authentication UID<input id="sf_uid" required></label>
 <label>Google email<input id="sf_email" type="email" required></label>
 <label>Display name<input id="sf_name" required></label>
 <label>Application role<select id="sf_role"><option>officer</option><option>reviewer</option><option>admin</option></select></label></div>
 <p class="er" id="er"></p><div class="ac"><button class="btn2" onclick="closeM()">Cancel</button><button class="btn" onclick="saveStaff()">Authorize account</button></div>`);
}
async function saveStaff() {
  const uid = $("#sf_uid").value.trim();
  const email = $("#sf_email").value.trim().toLowerCase();
  const name = $("#sf_name").value.trim();
  const role = $("#sf_role").value;
  if (!uid || !email || !name)
    return ($("#er").textContent = "UID, email, and display name are required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return ($("#er").textContent = "Enter a valid email address.");
  if (cloudStaff.some((staff) => staff.uid === uid))
    return ($("#er").textContent = "This Firebase UID is already authorized.");
  try {
    const staff = { uid, email, name, role, active: true };
    await fbStore.collection("staff").doc(uid).set({
      email,
      name,
      role,
      active: true,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    cloudStaff.push(staff);
    closeM();
    route();
    toast("Staff account authorized");
  } catch (error) {
    console.error("Staff authorization failed", error);
    $("#er").textContent = `Could not authorize account: ${error.message}`;
  }
}
async function updateStaff(uid, role) {
  try {
    await fbStore.collection("staff").doc(uid).update({ role });
    const staff = cloudStaff.find((item) => item.uid === uid);
    if (staff) staff.role = role;
    route();
    toast("Staff role updated");
  } catch (error) {
    console.error("Staff role update failed", error);
    toast(`Could not update role: ${error.message}`);
  }
}
async function toggleStaff(uid) {
  if (uid === me.ref) return toast("You cannot deactivate your own account");
  const staff = cloudStaff.find((item) => item.uid === uid);
  if (!staff) return;
  try {
    await fbStore.collection("staff").doc(uid).update({ active: !staff.active });
    staff.active = !staff.active;
    route();
    toast(`Staff account ${staff.active ? "activated" : "deactivated"}`);
  } catch (error) {
    console.error("Staff account update failed", error);
    toast(`Could not update account: ${error.message}`);
  }
}
function resetDemo() {
  if (!confirm("Reset all demonstration data?")) return;
  db = seed();
  const current = me ? db.users.find((u) => u.ref == me.ref) : null;
  if (current) me = { ref: current.ref, name: current.name, role: current.role };
  if (me) sessionStorage.setItem("tli_me", JSON.stringify(me));
  save();
  toast("Demo data reset");
  route();
}

/* views */
const V = {
  dash() {
    const a = all(),
      pend = db.leads.filter((l) => l.status == "Awaiting Review").length,
      evidenceRefs = db.unid.filter(
        (r) => r.fingerprintRef || r.irisRef,
      ).length,
      verificationPending = db.unid.filter((r) =>
        ["Pending Institutional Check", "Inconclusive"].includes(
          verificationFor(r.ref).verificationStatus,
        ),
      ).length,
      mx = Math.max(1, ...ST.map((s) => a.filter((x) => x.status == s).length));
    const rec = a
      .sort((x, y) => y.hist.at(-1).ts - x.hist.at(-1).ts)
      .slice(0, 5);
    return `<div class="cards"><div class="card motion-card" tabindex="0"><b>${db.missing.length}</b><span>Missing-person records</span></div><div class="card motion-card" tabindex="0"><b>${db.unid.length}</b><span>Unidentified cases</span></div><div class="card motion-card" tabindex="0"><b>${db.leads.length}</b><span>Possible-match leads</span></div><div class="card motion-card" tabindex="0"><b>${pend}</b><span>Pending forensic reviews</span></div></div>
 <div class="grid2"><div class="panel"><h3>Investigation activity</h3>${ST.map(
   (s) => {
     const n = a.filter((x) => x.status == s).length;
     return `<div class="row"><span>${s}</span><div class="trk"><i style="width:${(n / mx) * 100}%"></i></div><b>${n}</b></div>`;
   },
 ).join("")}</div>
 <div class="panel"><h3>Recently updated cases</h3>${rec.map((x) => `<p style="margin:0 0 8px"><b>${e(x.ref)}</b> ${badge(x.status)}<br><small style="color:#9a8b7b">${e(x.hist.at(-1).t)}</small></p>`).join("")}</div></div>
 <section class="grid2 evidence-panels" aria-label="Biometric verification tools">
  <div class="panel evidence-panel"><h3>Fingerprint &amp; iris scanning</h3>
   <p>Scanning is not available in this educational prototype. No camera, fingerprint reader, iris scanner, or biometric-matching service is connected.</p>
   <p class="evidence-note">Any biometric collection or government-record comparison must happen only through approved, lawful agency systems operated by authorized personnel.</p>
   <button class="btn2" disabled aria-describedby="scan-notice">Scanner integration unavailable</button>
   <span id="scan-notice" class="sr-only">No biometric scanning is performed or stored by this application.</span>
  </div>
  <div class="panel evidence-panel"><h3>Verification evidence register</h3>
   <p>Track external case and evidence reference IDs only. This app does not store fingerprint or iris images, biometric templates, or Aadhaar numbers.</p>
   <div class="evidence-stats"><span><b>${evidenceRefs}</b> case(s) with evidence references</span><span><b>${verificationPending}</b> pending / inconclusive checks</span></div>
   ${ROLES[me.role].includes("verify") ? '<button class="btn" onclick="location.hash=\'verify\'">Manage verification references</button>' : '<span class="evidence-note">Reference management is limited to officers and reviewers.</span>'}
  </div>
 </section>
 <div class="panel" style="margin-top:14px"><h3>Recent activity</h3>${db.logs
   .slice(0, 6)
   .map(
     (l) =>
       `<p style="margin:0 0 6px;font-size:14px">${e(l.a)} <small style="color:#9a8b7b">— ${e(l.u)}, ${e(l.t)}</small></p>`,
   )
   .join("")}</div>`;
  },
  missing: () => reg("missing"),
  unid: () => reg("unid"),
  scan() {
    const fingerprintCases = db.unid.filter((r) => r.fingerprintRef);
    const irisCases = db.unid.filter((r) => r.irisRef);
    return `<p class="warn">Synthetic demo only. No fingerprint or iris is scanned, uploaded, stored, or matched. This prototype has no sensor integration or government-record connection.</p>
 <section class="grid2 evidence-panels" aria-label="Fingerprint and iris scan stations">
  <div class="panel evidence-panel scan-panel"><h3>Fingerprint station</h3>
   <div class="scan-placeholder" aria-hidden="true">DEMO</div>
   <p>Demo display only. For lawful collection or comparison, use an authorized external forensic system. This app records external reference IDs only.</p>
   <b>${fingerprintCases.length} case(s) with external reference</b>
   <button class="btn2" disabled>No scan available in demo</button>
  </div>
  <div class="panel evidence-panel scan-panel"><h3>Iris station</h3>
   <div class="scan-placeholder" aria-hidden="true">DEMO</div>
   <p>Demo display only. For lawful collection or comparison, use an authorized external forensic system. This app records external reference IDs only.</p>
   <b>${irisCases.length} case(s) with external reference</b>
   <button class="btn2" disabled>No scan available in demo</button>
  </div>
 </section>
 <div class="panel scan-register"><h3>External evidence references</h3>
  <p>Reference IDs only are stored in this demonstration app. Biometric samples and identity numbers must remain in approved systems.</p>
  ${db.unid.filter((r) => r.fingerprintRef || r.irisRef).length
    ? tbl(
        ["Case", "Fingerprint reference", "Iris reference", "Verification"],
        db.unid.filter((r) => r.fingerprintRef || r.irisRef).map((r) => [
          e(r.ref),
          e(r.fingerprintRef) || "—",
          e(r.irisRef) || "—",
          e(verificationFor(r.ref).verificationStatus),
        ]),
      )
    : '<p class="evidence-note">No external evidence references recorded.</p>'}
  <button class="btn" onclick="location.hash='verify'">Manage case references</button>
 </div>`;
  },
  match() {
    return (
      `<div class="bar">${me.role == "officer" ? '<button class="btn" onclick="gen()">Generate simulated leads</button>' : ""}</div><p class="warn">A lead is an investigative lead only. It uses non-sensitive metadata (age range, gender, area keywords, dates) and is never proof of identity.</p>` +
      tbl(
        [
          "Lead",
          "Missing",
          "Unidentified",
          "Similarity",
          "Contributing fields",
          "Status",
          "",
        ],
        db.leads.map((l) => [
          l.id,
          l.m,
          l.u,
          sim(l),
          e(l.fields.join(", ")),
          e(l.status),
          l.status == "New" && me.role == "officer"
            ? `<button class="btn2 sm" onclick="toReview('${l.id}')">Send to review</button>`
            : "",
        ]),
      )
    );
  },
  review() {
    const p = db.leads.filter((l) => l.status == "Awaiting Review"),
      d = db.leads.filter((l) =>
        ["Further Verification Required", "Not Supported"].includes(l.status),
      );
    return (
      `<h3 style="margin-bottom:10px">Pending leads</h3>` +
      (p.length
        ? p
            .map((l) => {
              const m = db.missing.find((x) => x.ref == l.m),
                u = db.unid.find((x) => x.ref == l.u);
              return `<div class="panel lead"><b>${l.id}</b> ${sim(l)}<p>Missing ${e(l.m)}: ${e(m.age)}, ${e(m.gender)}, ${e(m.area)}, missing since ${e(m.date)}</p><p>Unidentified ${e(l.u)}: ${e(u.age)}, ${e(u.gender)}, ${e(u.loc)}, found ${e(u.date)}</p><p>Contributing fields: ${e(l.fields.join(", "))}</p>
 <label style="display:grid;gap:4px;font-size:13px">Reviewer observations<textarea id="n_${l.id}"></textarea></label><div class="ac"><button class="btn2" onclick="decide('${l.id}','Not Supported')">Not supported by available information</button><button class="btn" onclick="decide('${l.id}','Further Verification Required')">Requires further verification</button></div></div>`;
            })
            .join("")
        : '<p class="warn">The review queue is empty. Officers can send leads here from Possible Matches.</p>') +
      `<h3 style="margin:18px 0 10px">Reviewed leads</h3>` +
      tbl(
        ["Lead", "Cases", "Decision", "Reviewer", "Notes"],
        d.map((l) => [
          l.id,
          `${l.m} / ${l.u}`,
          e(l.status),
          e(l.by || ""),
          e(l.notes) || "—",
        ]),
      )
    );
  },
  verify() {
    return (
      `<p class="warn">This module records external, lawful verification activities only. It does not capture fingerprints or iris scans and does not query Aadhaar or government databases.</p>` +
      tbl(
        ["Reference", "Verification", "Agency reference", "Evidence references", "Responsible officer", ""],
        db.unid.map((r) => [
          e(r.ref),
          e(verificationFor(r.ref).verificationStatus),
          e(verificationFor(r.ref).institutionalRef) || "—",
          `${e(r.fingerprintRef) || "No fingerprint reference"} / ${e(r.irisRef) || "No iris reference"}`,
          e(verificationFor(r.ref).verificationOfficer) || "—",
          me.role == "reviewer"
            ? `<button class="btn2 sm" onclick="openVerification('${r.ref}')">Update verification</button>`
            : "Reviewer action",
        ]),
      )
    );
  },
  track() {
    return tbl(
      ["Reference", "Type", "Status", "Timeline"],
      all().map((x) => [
        e(x.ref),
        x.k == "missing" ? "Missing person" : "Unidentified case",
        me.role != "officer"
          ? badge(x.status)
          : `<select aria-label="Status for ${x.ref}" onchange="setSt('${x.k}','${x.ref}',this.value);toast('Status updated')">${ST.map((s) => `<option ${s == x.status ? "selected" : ""}>${s}</option>`).join("")}</select>`,
        `<button class="btn2 sm" onclick="det('${x.k}','${x.ref}')">Timeline</button>`,
      ]),
    );
  },
  family() {
    return (
      `<div class="bar"><button class="btn" onclick="form('family')">+ Add notification record</button></div><p class="warn">Records only. No real family is contacted and no message is sent. Available after official confirmation.</p>` +
      tbl(
        ["Case", "Status", "Date", "Officer", "Communication", "Notes", ""],
        db.family.map((x) => [
          e(x.ref),
          e(x.status),
          e(x.date),
          e(x.officer),
          e(x.comm),
          e(x.notes) || "—",
          `<button class="btn2 sm" onclick="form('family','${x.ref}')">Edit</button>`,
        ]),
      )
    );
  },
  log() {
    return tbl(
      ["Time", "User", "Activity"],
      db.logs.map((l) => [e(l.t), e(l.u), e(l.a)]),
    );
  },
  users() {
    if (cloudMode)
      return (
        `<div class="bar"><button class="btn" onclick="formStaff()">+ Authorize Google account</button></div>
 <p class="warn">Invitees must sign in once with Google before you can authorize them. Find their UID in Firebase Authentication → Users. Only authorized accounts can read or change cloud records.</p>` +
        tbl(
          ["Firebase UID", "Name", "Email", "Role", "Access"],
          cloudStaff.map((staff) => [
            e(staff.uid),
            e(staff.name),
            e(staff.email),
            `<select aria-label="Role for ${e(staff.name)}" onchange="updateStaff('${e(staff.uid)}',this.value)">${["officer", "reviewer", "admin"].map((role) => `<option ${role == staff.role ? "selected" : ""}>${role}</option>`).join("")}</select>`,
            `<button class="btn2 sm" onclick="toggleStaff('${e(staff.uid)}')" ${staff.uid === me.ref ? "disabled" : ""}>${staff.active ? "Deactivate" : "Activate"}</button>`,
          ]),
        )
      );
    return (
      `<div class="bar"><button class="btn" onclick="form('users')">+ Add user</button><button class="btn2" onclick="resetDemo()">Reset demo data</button></div>` +
      tbl(
        ["ID", "Name", "Role", "Active"],
        db.users.map((u) => [
          u.ref,
          e(u.name),
          `<select aria-label="Role for ${e(u.name)}" onchange="setRole('${u.ref}',this.value)">${["officer", "reviewer", "admin"].map((r) => `<option ${r == u.role ? "selected" : ""}>${r}</option>`).join("")}</select>`,
          `<button class="btn2 sm" onclick="toggleU('${u.ref}')">${u.active ? "Deactivate" : "Activate"}</button>`,
        ]),
      )
    );
  },
};

async function activateCloudUser(user) {
  $("#app").innerHTML =
    `<div class="login"><div class="lb"><h1>THE LAST IDENTITY</h1><p>Checking staff authorization…</p></div></div>`;
  try {
    const staffRef = fbStore.collection("staff").doc(user.uid);
    let staffSnapshot = await staffRef.get();
    if (
      !staffSnapshot.exists &&
      user.email &&
      user.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL &&
      user.emailVerified
    ) {
      await staffRef.set({
        email: user.email,
        name: user.displayName || user.email,
        role: "admin",
        active: true,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });
      staffSnapshot = await staffRef.get();
    }
    if (!staffSnapshot.exists || staffSnapshot.data().active !== true) {
      me = null;
      cloudMode = false;
      $("#app").innerHTML =
        `<div class="login"><div class="lb"><h1>THE LAST IDENTITY</h1><p>This Google account has not been authorized as staff.</p><button class="btn2" onclick="logout()">Sign out</button></div></div>`;
      return;
    }
    const staff = staffSnapshot.data();
    if (!["officer", "reviewer", "admin"].includes(staff.role))
      throw new Error("The staff account has an invalid role.");
    me = {
      ref: user.uid,
      name: staff.name || user.displayName || user.email,
      role: staff.role,
    };
    sessionStorage.removeItem("tli_me");
    cloudMode = true;
    cloudStaff = [];
    if (me.role === "admin") {
      const staffSnapshotList = await fbStore.collection("staff").get();
      cloudStaff = staffSnapshotList.docs.map((doc) => ({
        uid: doc.id,
        ...doc.data(),
      }));
    }
    const stateRef = fbStore.collection("appData").doc("current");
    const stateSnapshot = await stateRef.get();
    if (stateSnapshot.exists) {
      const state = stateSnapshot.data().data;
      if (!state || !Array.isArray(state.missing) || !Array.isArray(state.unid))
        throw new Error("Cloud data is not in the expected format.");
      db = state;
    } else {
      if (me.role !== "admin")
        throw new Error("The app data has not been initialized by an administrator.");
      db = seed();
      db.users = [];
      await stateRef.set({
        data: db,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      });
    }
    boot();
  } catch (error) {
    console.error("Cloud authorization or data load failed", error);
    me = null;
    cloudMode = false;
    $("#app").innerHTML =
      `<div class="login"><div class="lb"><h1>THE LAST IDENTITY</h1><p class="er">Could not load cloud records: ${e(error.message)}</p><button class="btn2" onclick="logout()">Sign out</button></div></div>`;
  }
}

if (fbAuth && fbStore) {
  boot();
  fbAuth.getRedirectResult().catch((error) => {
    console.error("Google sign-in redirect failed", error);
    const message = $("#er");
    if (message) message.textContent = `Google sign-in failed: ${error.message}`;
  });
  fbAuth.onAuthStateChanged((user) => {
    if (user) {
      activateCloudUser(user);
    } else if (cloudMode) {
      cloudMode = false;
      cloudStaff = [];
      me = null;
      boot();
    }
  });
} else {
  boot();
}
if ("serviceWorker" in navigator)
  addEventListener("load", () =>
    navigator.serviceWorker.register("sw.js").catch(() => {}),
  );
