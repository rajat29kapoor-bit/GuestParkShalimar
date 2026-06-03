import { useState, useEffect, useCallback } from "react";

// ─── PASTE YOUR FIREBASE CONFIG HERE ─────────────────────────────────────────
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBJHRcht97SKGbLBQmvUm8NBd-Ho0G56KA",
  authDomain: "guest-parking---gallant.firebaseapp.com",
  databaseURL: "https://guest-parking---gallant-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "guest-parking---gallant",
  storageBucket: "guest-parking---gallant.firebasestorage.app",
  messagingSenderId: "2466344213",
  appId: "1:2466344213:web:18e9e9d5b5b4bb267e8d1c",
};
// ─────────────────────────────────────────────────────────────────────────────

const ADMIN_PIN = "1234";

// ─── Tower config (no Tower I, Tower G has 0 spots) ──────────────────────────
const TOWERS = [
  { id: "A", spots: 4 },
  { id: "B", spots: 2 },
  { id: "C", spots: 2 },
  { id: "D", spots: 4 },
  { id: "E", spots: 5 },
  { id: "F", spots: 2 },
  { id: "G", spots: 0 },
  { id: "H", spots: 3 },
  { id: "J", spots: 6 },
  { id: "K", spots: 2 },
  { id: "L", spots: 2 },
  { id: "M", spots: 2 },
];

const COMMON_SPOTS = 12;

// Build flat space list with tower + local index
const buildInitialSpaces = () => {
  const spaces = [];
  let globalId = 1;
  TOWERS.forEach(tower => {
    for (let i = 1; i <= tower.spots; i++) {
      spaces.push({
        id: `${tower.id}-${i}`,
        globalId: globalId++,
        tower: tower.id,
        spotNum: i,
        status: "free",
        occupiedBy: null,
        since: null,
      });
    }
  });
  for (let i = 1; i <= COMMON_SPOTS; i++) {
    spaces.push({
      id: `COM-${i}`,
      globalId: globalId++,
      tower: "Common",
      spotNum: i,
      status: "free",
      occupiedBy: null,
      since: null,
    });
  }
  return spaces;
};

const initialSpaces = buildInitialSpaces();
const TOTAL_SPACES = initialSpaces.length;

// ─── Setup Screen ─────────────────────────────────────────────────────────────
function SetupScreen({ onSave }) {
  const fields = ["apiKey","authDomain","databaseURL","projectId","storageBucket","messagingSenderId","appId"];
  const [vals, setVals] = useState({});
  const [pasteMode, setPasteMode] = useState(true);
  const [pasteText, setPasteText] = useState("");
  const [parseError, setParseError] = useState("");

  const handleParse = () => {
    try {
      setParseError("");
      const match = pasteText.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("Could not find a config object in the pasted text");
      // eslint-disable-next-line no-new-func
      const obj = Function('"use strict"; return (' + match[0] + ')')();
      setVals(obj);
      setPasteMode(false);
    } catch (e) {
      setParseError(e.message);
    }
  };

  const allFilled = fields.every(f => vals[f]);

  return (
    <div style={{
      minHeight: "100vh", background: "#0a0c12",
      backgroundImage: "radial-gradient(ellipse at 20% 0%, #0f1a35 0%, transparent 60%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24, fontFamily: "'DM Sans', sans-serif"
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500&family=DM+Mono&display=swap" rel="stylesheet" />
      <div style={{ width: "100%", maxWidth: 460 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🅿</div>
          <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 800, color: "#e8eaf2" }}>GuestPark Setup</div>
          <div style={{ fontSize: 14, color: "#6b7194", marginTop: 8, lineHeight: 1.6 }}>
            Connect your Firebase Realtime Database for live sync.<br />
            <span style={{ color: "#4f8aff" }}>firebase.google.com → Project Settings → Your Apps → Web</span>
          </div>
        </div>
        <div style={{ background: "#13161f", border: "1px solid #2a2e3e", borderRadius: 16, padding: 28 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
            {["Paste config", "Enter manually"].map((label, i) => (
              <button key={label} onClick={() => setPasteMode(i === 0)} style={{
                flex: 1, padding: "9px 0", borderRadius: 8,
                background: (i === 0) === pasteMode ? "linear-gradient(135deg, #4f8aff, #7c5cfc)" : "#1c1f2e",
                border: (i === 0) === pasteMode ? "none" : "1px solid #2e3248",
                color: (i === 0) === pasteMode ? "#fff" : "#6b7194",
                fontSize: 13, fontFamily: "'Syne', sans-serif", fontWeight: 600, cursor: "pointer"
              }}>{label}</button>
            ))}
          </div>
          {pasteMode ? (
            <>
              <textarea value={pasteText} onChange={e => setPasteText(e.target.value)}
                placeholder={`Paste your firebaseConfig object here:\n\nconst firebaseConfig = {\n  apiKey: "...",\n  databaseURL: "...",\n  ...\n};`}
                rows={8} style={{
                  width: "100%", boxSizing: "border-box",
                  background: "#1c1f2e", border: "1px solid #2e3248", borderRadius: 10,
                  padding: "12px 14px", color: "#e8eaf2", fontSize: 13, outline: "none",
                  fontFamily: "'DM Mono', monospace", resize: "vertical", marginBottom: 8
                }} />
              {parseError && <div style={{ color: "#ff6b6b", fontSize: 12, marginBottom: 10 }}>{parseError}</div>}
              <button onClick={handleParse} style={{
                width: "100%", padding: "12px 0", borderRadius: 10,
                background: "linear-gradient(135deg, #4f8aff, #7c5cfc)",
                border: "none", color: "#fff", fontSize: 14,
                fontFamily: "'Syne', sans-serif", fontWeight: 600, cursor: "pointer"
              }}>Parse Config</button>
            </>
          ) : (
            fields.map(field => (
              <div key={field} style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, color: "#6b7194", marginBottom: 5, fontFamily: "'DM Mono', monospace" }}>{field}</div>
                <input value={vals[field] || ""} onChange={e => setVals(v => ({ ...v, [field]: e.target.value }))}
                  placeholder={field === "databaseURL" ? "https://your-project-default-rtdb.firebaseio.com" : `Your ${field}`}
                  style={{
                    width: "100%", boxSizing: "border-box",
                    background: "#1c1f2e", border: "1px solid #2e3248", borderRadius: 8,
                    padding: "10px 12px", color: "#e8eaf2", fontSize: 13, outline: "none",
                    fontFamily: "'DM Mono', monospace"
                  }} />
              </div>
            ))
          )}
          {allFilled && (
            <button onClick={() => onSave(vals)} style={{
              width: "100%", padding: "14px 0", borderRadius: 10, marginTop: 8,
              background: "linear-gradient(135deg, #4cde8a, #22c55e)",
              border: "none", color: "#0a0e14", fontSize: 15,
              fontFamily: "'Syne', sans-serif", fontWeight: 700, cursor: "pointer"
            }}>Connect Firebase →</button>
          )}
        </div>
        <div style={{ textAlign: "center", marginTop: 16, fontSize: 12, color: "#4b4f6a" }}>
          Config is saved in your browser. You won't need to re-enter it.
        </div>
      </div>
    </div>
  );
}

// ─── PIN Modal ────────────────────────────────────────────────────────────────
function PinModal({ onSuccess, onClose }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const handleSubmit = () => {
    if (pin === ADMIN_PIN) { onSuccess(); }
    else { setError(true); setPin(""); setTimeout(() => setError(false), 800); }
  };
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,12,18,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(6px)" }}>
      <div style={{ background: "#13161f", border: "1px solid #2a2e3e", borderRadius: 16, padding: "40px 36px", width: 320, textAlign: "center", boxShadow: "0 24px 80px rgba(0,0,0,0.6)" }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>🔐</div>
        <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 700, color: "#e8eaf2", marginBottom: 6 }}>Guard Access</div>
        <div style={{ fontSize: 13, color: "#6b7194", marginBottom: 28 }}>Enter your PIN to manage spaces</div>
        <input type="password" inputMode="numeric" maxLength={4} value={pin}
          onChange={e => setPin(e.target.value.replace(/\D/g, ""))}
          onKeyDown={e => e.key === "Enter" && handleSubmit()} placeholder="••••"
          style={{
            width: "100%", boxSizing: "border-box",
            background: error ? "#2a1a1a" : "#1c1f2e",
            border: `1px solid ${error ? "#ff4d4d" : "#2e3248"}`,
            borderRadius: 10, padding: "14px 16px", color: "#e8eaf2", fontSize: 22,
            letterSpacing: 8, textAlign: "center", outline: "none", marginBottom: 16,
            fontFamily: "monospace", transition: "border-color 0.2s, background 0.2s"
          }} autoFocus />
        {error && <div style={{ color: "#ff4d4d", fontSize: 13, marginBottom: 12 }}>Incorrect PIN</div>}
        <button onClick={handleSubmit} style={{ width: "100%", padding: "13px 0", borderRadius: 10, background: "linear-gradient(135deg, #4f8aff, #7c5cfc)", border: "none", color: "#fff", fontSize: 15, fontFamily: "'Syne', sans-serif", fontWeight: 600, cursor: "pointer", marginBottom: 10 }}>Unlock</button>
        <button onClick={onClose} style={{ width: "100%", padding: "11px 0", borderRadius: 10, background: "transparent", border: "1px solid #2a2e3e", color: "#6b7194", fontSize: 14, cursor: "pointer" }}>Cancel</button>
      </div>
    </div>
  );
}

// ─── Space Modal ──────────────────────────────────────────────────────────────
function SpaceModal({ space, onClose, onUpdate, isAdmin }) {
  const [note, setNote] = useState(space.occupiedBy || "");
  const label = space.tower === "Common" ? `Common ${space.spotNum}` : `Tower ${space.tower} · Spot ${space.spotNum}`;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,12,18,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(6px)" }}>
      <div style={{ background: "#13161f", border: "1px solid #2a2e3e", borderRadius: 16, padding: "36px 32px", width: 340, boxShadow: "0 24px 80px rgba(0,0,0,0.6)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: "#e8eaf2" }}>{label}</div>
          <span style={{ padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: space.status === "free" ? "#0d2e1a" : "#2e1212", color: space.status === "free" ? "#4cde8a" : "#ff6b6b" }}>
            {space.status === "free" ? "AVAILABLE" : "OCCUPIED"}
          </span>
        </div>
        {space.status === "occupied" && space.occupiedBy && (
          <div style={{ background: "#1c1f2e", borderRadius: 10, padding: "12px 16px", marginBottom: 20, fontSize: 14, color: "#a0a5c0" }}>
            <span style={{ color: "#6b7194", marginRight: 6 }}>Note:</span>{space.occupiedBy}
            {space.since && <div style={{ color: "#4b4f6a", fontSize: 12, marginTop: 4 }}>Since {space.since}</div>}
          </div>
        )}
        {isAdmin && (space.status === "free" ? (
          <>
            <div style={{ fontSize: 13, color: "#6b7194", marginBottom: 8 }}>Note (optional)</div>
            <input value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Flat 4B Toyota Camry"
              style={{ width: "100%", boxSizing: "border-box", background: "#1c1f2e", border: "1px solid #2e3248", borderRadius: 10, padding: "12px 14px", color: "#e8eaf2", fontSize: 14, outline: "none", fontFamily: "'DM Sans', sans-serif", marginBottom: 16 }} />
            <button onClick={() => { onUpdate(space.id, "occupied", note || "Resident vehicle"); onClose(); }}
              style={{ width: "100%", padding: "13px 0", borderRadius: 10, background: "linear-gradient(135deg, #ff6b6b, #ff4d4d)", border: "none", color: "#fff", fontSize: 15, fontFamily: "'Syne', sans-serif", fontWeight: 600, cursor: "pointer", marginBottom: 10 }}>
              Mark as Occupied
            </button>
          </>
        ) : (
          <button onClick={() => { onUpdate(space.id, "free", null); onClose(); }}
            style={{ width: "100%", padding: "13px 0", borderRadius: 10, background: "linear-gradient(135deg, #4cde8a, #22c55e)", border: "none", color: "#0a0e14", fontSize: 15, fontFamily: "'Syne', sans-serif", fontWeight: 600, cursor: "pointer", marginBottom: 10 }}>
            Mark as Free
          </button>
        ))}
        <button onClick={onClose} style={{ width: "100%", padding: "11px 0", borderRadius: 10, background: "transparent", border: "1px solid #2a2e3e", color: "#6b7194", fontSize: 14, cursor: "pointer" }}>Close</button>
      </div>
    </div>
  );
}

// ─── Tower Section ────────────────────────────────────────────────────────────
function TowerSection({ tower, spaces, onSelect, isCommon }) {
  const towerSpaces = spaces.filter(s => s.tower === (isCommon ? "Common" : tower.id));
  const freeCount = towerSpaces.filter(s => s.status === "free").length;
  const total = towerSpaces.length;
  const label = isCommon ? "Common Area" : `Tower ${tower.id}`;
  const accentColor = isCommon ? "#f5a623" : "#7c9fff";

  if (!isCommon && tower.spots === 0) {
    return (
      <div style={{ background: "#0f1117", border: "1px solid #1c1f2e", borderRadius: 14, padding: "16px 18px", opacity: 0.5 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 700, color: "#4b4f6a" }}>Tower {tower.id}</div>
          <div style={{ fontSize: 11, color: "#4b4f6a", fontFamily: "'DM Mono', monospace", background: "#1c1f2e", padding: "2px 8px", borderRadius: 20 }}>No guest spots</div>
        </div>
      </div>
    );
  }

  // Dynamic grid columns based on count
  const cols = total <= 2 ? total : total <= 4 ? 4 : total <= 6 ? 6 : 6;

  return (
    <div style={{ background: "#0f1117", border: `1px solid ${accentColor}18`, borderRadius: 14, padding: "18px 18px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: accentColor, boxShadow: `0 0 6px ${accentColor}88` }} />
          <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 700, color: "#c8cadc" }}>{label}</div>
        </div>
        <div style={{
          fontSize: 11, fontFamily: "'DM Mono', monospace",
          color: freeCount > 0 ? "#4cde8a" : "#ff6b6b",
          background: freeCount > 0 ? "#0d2e1a" : "#2e1212",
          padding: "3px 10px", borderRadius: 20
        }}>{freeCount}/{total} free</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 8 }}>
        {towerSpaces.map(space => (
          <button key={space.id} onClick={() => onSelect(space)} style={{
            aspectRatio: "1", borderRadius: 10, minWidth: 0,
            border: `2px solid ${space.status === "free" ? "#1a3d28" : "#3d1a1a"}`,
            background: space.status === "free" ? "linear-gradient(135deg, #0d2e1a, #122b1d)" : "linear-gradient(135deg, #2a1212, #2e1616)",
            cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3,
            transition: "transform 0.15s"
          }}
            onMouseEnter={e => e.currentTarget.style.transform = "scale(1.08)"}
            onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
          >
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: space.status === "free" ? "#4cde8a" : "#ff6b6b", boxShadow: `0 0 7px ${space.status === "free" ? "#4cde8a88" : "#ff6b6b88"}` }} />
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, fontWeight: 600, color: space.status === "free" ? "#4cde8a" : "#ff6b6b" }}>
              {isCommon ? `C${space.spotNum}` : space.spotNum}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function ParkingApp() {
  const [dbRef, setDbRef] = useState(null);
  const [spaces, setSpaces] = useState(initialSpaces);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [syncStatus, setSyncStatus] = useState("connecting");

  useEffect(() => {
    const loadScript = src => new Promise((res, rej) => {
      if (document.querySelector(`script[src="${src}"]`)) return res();
      const s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
    Promise.all([
      loadScript("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js"),
      loadScript("https://www.gstatic.com/firebasejs/10.12.0/firebase-database-compat.js"),
    ]).then(() => {
      try {
        const app = window.firebase.apps.length ? window.firebase.app() : window.firebase.initializeApp(FIREBASE_CONFIG);
        const spacesRef = window.firebase.database().ref("parking/spaces");
        setDbRef(spacesRef);
        spacesRef.once("value", snap => { if (!snap.exists()) spacesRef.set(initialSpaces); });
        spacesRef.on("value", snap => {
          const data = snap.val();
          if (data) { setSpaces(Array.isArray(data) ? data : Object.values(data)); setLastUpdated(new Date()); setSyncStatus("live"); }
        }, () => setSyncStatus("error"));
      } catch (e) { setSyncStatus("error"); }
    }).catch(() => setSyncStatus("error"));
    return () => { try { window.firebase?.database().ref("parking/spaces").off(); } catch {} };
  }, [firebaseConfig]);

  const updateSpace = useCallback((id, status, note) => {
    const updated = spaces.map(s => s.id === id ? {
      ...s, status, occupiedBy: note,
      since: status === "occupied" ? new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null
    } : s);
    if (dbRef) dbRef.set(updated);
    else setSpaces(updated);
  }, [spaces, dbRef]);

  const freeCount = spaces.filter(s => s.status === "free").length;
  const occupiedCount = spaces.filter(s => s.status === "occupied").length;

  // Towers with spots (exclude G)
  const activeTowers = TOWERS.filter(t => t.spots > 0);
  const inactiveTowers = TOWERS.filter(t => t.spots === 0);

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@300;400;500&family=DM+Mono&display=swap" rel="stylesheet" />
      <div style={{ minHeight: "100vh", background: "#0a0c12", backgroundImage: "radial-gradient(ellipse at 20% 0%, #0f1a35 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, #1a0f2e 0%, transparent 60%)", padding: "0 0 60px 0", fontFamily: "'DM Sans', sans-serif" }}>

        {/* Header */}
        <div style={{ borderBottom: "1px solid #1c1f2e", padding: "18px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(10,12,18,0.8)", backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 10 }}>
          <div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 800, color: "#e8eaf2", letterSpacing: "-0.5px" }}>🅿 GuestPark</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: syncStatus === "live" ? "#4cde8a" : syncStatus === "error" ? "#ff6b6b" : "#f5a623", boxShadow: syncStatus === "live" ? "0 0 6px #4cde8a88" : "none", animation: syncStatus === "connecting" ? "pulse 1.5s infinite" : "none" }} />
              <span style={{ fontSize: 11, color: "#4b4f6a", fontFamily: "'DM Mono', monospace" }}>
                {syncStatus === "live" ? `Live · ${lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : syncStatus === "error" ? "Connection error" : "Connecting…"}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={() => isAdmin ? setIsAdmin(false) : setShowPin(true)} style={{ padding: "9px 16px", borderRadius: 10, background: isAdmin ? "#1c1f2e" : "linear-gradient(135deg, #4f8aff, #7c5cfc)", border: isAdmin ? "1px solid #2e3248" : "none", color: isAdmin ? "#a0a5c0" : "#fff", fontSize: 13, fontFamily: "'Syne', sans-serif", fontWeight: 600, cursor: "pointer" }}>
              {isAdmin ? "Exit Admin" : "Guard Login"}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div style={{ padding: "20px 20px 0", display: "flex", gap: 10, flexWrap: "wrap" }}>
          {[
            { label: "Available", value: freeCount, color: "#4cde8a", bg: "#0d2e1a" },
            { label: "Occupied", value: occupiedCount, color: "#ff6b6b", bg: "#2e1212" },
            { label: "Total Spots", value: TOTAL_SPACES, color: "#7c9fff", bg: "#0f1a35" },
          ].map(stat => (
            <div key={stat.label} style={{ flex: "1 1 80px", background: stat.bg, border: `1px solid ${stat.color}22`, borderRadius: 14, padding: "16px 18px" }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: 12, color: "#6b7194", marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Occupancy bar */}
        <div style={{ padding: "14px 20px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: "#6b7194" }}>Overall Occupancy</span>
            <span style={{ fontSize: 12, color: "#a0a5c0", fontFamily: "'DM Mono', monospace" }}>{Math.round((occupiedCount / TOTAL_SPACES) * 100)}%</span>
          </div>
          <div style={{ height: 5, background: "#1c1f2e", borderRadius: 10, overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: 10, width: `${(occupiedCount / TOTAL_SPACES) * 100}%`, background: occupiedCount / TOTAL_SPACES > 0.8 ? "linear-gradient(90deg, #ff6b6b, #ff4d4d)" : "linear-gradient(90deg, #4f8aff, #4cde8a)", transition: "width 0.5s ease" }} />
          </div>
        </div>

        {/* Tower grid */}
        <div style={{ padding: "20px 20px 0" }}>
          <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 700, color: "#4b4f6a", letterSpacing: 1, marginBottom: 12, textTransform: "uppercase" }}>Towers</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
            {TOWERS.map(tower => (
              <TowerSection key={tower.id} tower={tower} spaces={spaces} onSelect={setSelectedSpace} isCommon={false} />
            ))}
          </div>
        </div>

        {/* Common area */}
        <div style={{ padding: "20px 20px 0" }}>
          <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 700, color: "#4b4f6a", letterSpacing: 1, marginBottom: 12, textTransform: "uppercase" }}>Common Area</div>
          <TowerSection tower={{ id: "Common", spots: COMMON_SPOTS }} spaces={spaces} onSelect={setSelectedSpace} isCommon={true} />
        </div>

        {/* Legend + admin indicator */}
        <div style={{ padding: "20px 20px 0", display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
          {[{ color: "#4cde8a", label: "Available" }, { color: "#ff6b6b", label: "Occupied" }].map(l => (
            <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: l.color, boxShadow: `0 0 6px ${l.color}88` }} />
              <span style={{ fontSize: 12, color: "#6b7194" }}>{l.label}</span>
            </div>
          ))}
          {isAdmin && (
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#4f8aff", animation: "pulse 1.5s infinite" }} />
              <span style={{ fontSize: 12, color: "#4f8aff", fontFamily: "'Syne', sans-serif", fontWeight: 600 }}>Admin Mode</span>
            </div>
          )}
        </div>

        <style>{`@keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(1.4)} }`}</style>
      </div>

      {showPin && <PinModal onSuccess={() => { setIsAdmin(true); setShowPin(false); }} onClose={() => setShowPin(false)} />}
      {selectedSpace && <SpaceModal space={selectedSpace} isAdmin={isAdmin} onClose={() => setSelectedSpace(null)} onUpdate={updateSpace} />}
    </>
  );
}
