import { useState, useEffect } from "react";
import { Booking, ClientSocials } from "@/api/entities";

const LOGO_URL = "https://media.base44.com/images/public/69d7ffc6677533fb2021a7d7/97503ab08_cropped_logo.png";
const OWNER_PHONE = "4144063546@tmomail.net";
const OWNER_EMAIL = "NorthernsBusiness@gmail.com";
const SITE_URL = "https://the-professor-app-84549ec9.base44.app";

const SOCIAL_FIELDS = [
  { key: "facebook", label: "Facebook", icon: "📘", placeholder: "https://facebook.com/yourclient" },
  { key: "instagram", label: "Instagram", icon: "📸", placeholder: "https://instagram.com/yourclient" },
  { key: "tiktok", label: "TikTok", icon: "🎵", placeholder: "https://tiktok.com/@yourclient" },
  { key: "google_review", label: "Google Review", icon: "⭐", placeholder: "https://g.page/r/yourclient/review" },
  { key: "youtube", label: "YouTube", icon: "▶️", placeholder: "https://youtube.com/@yourclient" },
  { key: "twitter", label: "X / Twitter", icon: "🐦", placeholder: "https://x.com/yourclient" },
  { key: "linkedin", label: "LinkedIn", icon: "💼", placeholder: "https://linkedin.com/company/yourclient" },
];

function Header() {
  const [open, setOpen] = useState(false);
  const go = (path) => { setOpen(false); window.location.href = path; };
  return (
    <>
      <nav style={{ position:"sticky", top:0, left:0, right:0, zIndex:200, background:"rgba(10,10,15,0.98)", borderBottom:"1px solid #1e90ff33", padding:"0 20px", display:"flex", alignItems:"center", justifyContent:"space-between", height:64 }}>
        <img src={LOGO_URL} alt="NorthernsPrints" style={{ height:38, width:"auto", cursor:"pointer" }} onClick={() => go(SITE_URL)} />
        <button onClick={() => setOpen(!open)} style={{ background:"none", border:"none", cursor:"pointer", padding:10, display:"flex", flexDirection:"column", gap:5 }} aria-label="Menu">
          <span style={{ display:"block", width:26, height:3, background:"#1e90ff", borderRadius:2, transition:"all 0.3s", transform: open ? "rotate(45deg) translate(5px,6px)" : "none" }} />
          <span style={{ display:"block", width:26, height:3, background:"#1e90ff", borderRadius:2, transition:"all 0.3s", opacity: open ? 0 : 1 }} />
          <span style={{ display:"block", width:26, height:3, background:"#1e90ff", borderRadius:2, transition:"all 0.3s", transform: open ? "rotate(-45deg) translate(5px,-6px)" : "none" }} />
        </button>
      </nav>
      {open && (
        <div style={{ position:"fixed", top:64, left:0, right:0, zIndex:199, background:"rgba(10,10,15,0.99)", borderBottom:"1px solid #1e90ff33", display:"flex", flexDirection:"column", padding:"8px 0" }}>
          <button onClick={() => go(SITE_URL)} style={{ background:"none", border:"none", borderBottom:"1px solid #1e90ff11", cursor:"pointer", color:"#c0d8ff", padding:"16px 24px", fontSize:17, textAlign:"left", width:"100%" }}>🌐 Website</button>
        </div>
      )}
    </>
  );
}

export default function Dashboard() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState("all");
  const [customInput, setCustomInput] = useState("");
  const [quarterStart, setQuarterStart] = useState("");
  const [reportDelivery, setReportDelivery] = useState("text");
  const [reportSending, setReportSending] = useState(false);
  const [reportMsg, setReportMsg] = useState("");
  const [socials, setSocials] = useState(null);
  const [socialsForm, setSocialsForm] = useState({ client_name:"NorthernsPrints", facebook:"", instagram:"", tiktok:"", google_review:"", youtube:"", twitter:"", linkedin:"", notes:"" });
  const [socialsSaving, setSocialsSaving] = useState(false);
  const [socialsMsg, setSocialsMsg] = useState("");

  useEffect(() => {
    Booking.list().then(data => { setBookings(data || []); setLoading(false); }).catch(() => setLoading(false));
    ClientSocials.list().then(data => {
      if (data && data.length > 0) {
        setSocials(data[0]);
        setSocialsForm({ client_name:"NorthernsPrints", facebook:"", instagram:"", tiktok:"", google_review:"", youtube:"", twitter:"", linkedin:"", notes:"", ...data[0] });
      }
    }).catch(() => {});
    const interval = setInterval(() => {
      Booking.list().then(data => setBookings(data || [])).catch(() => {});
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const getFiltered = () => {
    const now = new Date();
    return bookings.filter(b => {
      if (!b.date) return filterMode === "all";
      const d = new Date(b.date);
      if (filterMode === "all") return true;
      if (filterMode === "week") {
        const start = new Date(now); start.setDate(now.getDate() - now.getDay());
        const end = new Date(start); end.setDate(start.getDate() + 6);
        return d >= start && d <= end;
      }
      if (filterMode === "month") return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      if (filterMode === "year") return d.getFullYear() === now.getFullYear();
      if (filterMode === "custom" && customInput) {
        const val = customInput.trim().toLowerCase();
        if (/^\d{4}$/.test(val)) return d.getFullYear() === parseInt(val);
        const months = ["january","february","march","april","may","june","july","august","september","october","november","december"];
        const mIdx = months.findIndex(m => m.startsWith(val));
        if (mIdx >= 0) return d.getMonth() === mIdx;
        if (/^\d{1,2}$/.test(val)) return d.getDate() === parseInt(val);
        return true;
      }
      if (filterMode === "quarter" && quarterStart) {
        const qs = new Date(quarterStart);
        const qe = new Date(qs); qe.setDate(qs.getDate() + 90);
        return d >= qs && d <= qe;
      }
      return true;
    });
  };

  const filtered = getFiltered();

  const buildReportText = (items, label) => {
    if (!items.length) return `📊 ${label}\n\nNo bookings found for this period.`;
    const lines = items.map((b, i) =>
      `${i+1}. ${b.name || "Unknown"}\n   📅 ${b.date || "N/A"} at ${b.time || "N/A"}\n   📱 ${b.phone || "No phone"}\n   📧 ${b.email || "No email"}\n   🏷️ ${b.service || "Not specified"}`
    );
    return `📊 ${label}\nTotal: ${items.length} booking(s)\n\n${lines.join("\n\n")}`;
  };

  const sendReport = async (label) => {
    setReportSending(true); setReportMsg("");
    try {
      const text = buildReportText(filtered, label);
      const destination = reportDelivery === "text" ? OWNER_PHONE : OWNER_EMAIL;
      const res = await fetch("/functions/contactNotify", {
        method:"POST", headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ to: destination, subject: label, body: text, type: reportDelivery }),
      });
      const data = await res.json();
      setReportMsg(data.ok ? "✅ Report sent!" : "❌ Failed: " + (data.error || "Unknown"));
    } catch (e) { setReportMsg("❌ Error: " + e.message); }
    finally { setReportSending(false); }
  };

  const saveSocials = async () => {
    setSocialsSaving(true); setSocialsMsg("");
    try {
      let result;
      if (socials && socials.id) { result = await ClientSocials.update(socials.id, socialsForm); }
      else { result = await ClientSocials.create(socialsForm); }
      setSocials(result);
      setSocialsMsg("✅ Social links saved!");
    } catch (e) { setSocialsMsg("❌ Error: " + e.message); }
    finally { setSocialsSaving(false); setTimeout(() => setSocialsMsg(""), 3000); }
  };

  const fmtDate = (d, t) => {
    if (!d) return "—";
    try {
      const dt = new Date(`${d}T${t || "00:00"}:00`);
      return dt.toLocaleDateString("en-US",{ weekday:"short", month:"short", day:"numeric" }) + (t ? ` @ ${dt.toLocaleTimeString("en-US",{ hour:"numeric", minute:"2-digit", hour12:true })}` : "");
    } catch { return d; }
  };

  const s = {
    page: { fontFamily:"system-ui,sans-serif", background:"#07070f", color:"#f0f0f0", minHeight:"100vh" },
    main: { padding:"24px 16px 80px", maxWidth:700, margin:"0 auto" },
    card: { background:"#0f0f1e", border:"1px solid #1e90ff22", borderRadius:12, padding:20, marginBottom:20 },
    title: { color:"#1e90ff", fontWeight:800, fontSize:13, letterSpacing:1, marginBottom:14, textTransform:"uppercase" },
    chip: (active) => ({ background: active ? "linear-gradient(135deg,#1e90ff,#7b2fff)" : "#1a1a2e", color: active ? "#fff" : "#c0d8ff", border: active ? "none" : "1px solid #1e90ff33", padding:"8px 16px", borderRadius:20, cursor:"pointer", fontSize:13, fontWeight:600 }),
    dchip: (active) => ({ background: active ? "#1e90ff" : "#1a1a2e", color: active ? "#fff" : "#c0d8ff", border: active ? "none" : "1px solid #1e90ff33", padding:"8px 18px", borderRadius:20, cursor:"pointer", fontSize:13, fontWeight:700 }),
    input: { background:"#0a0a14", border:"1px solid #1e90ff33", color:"#f0f0f0", borderRadius:8, padding:"10px 14px", fontSize:14, width:"100%", boxSizing:"border-box", marginTop:10 },
    bigBtn: { width:"100%", background:"linear-gradient(135deg,#1e90ff,#7b2fff)", color:"#fff", border:"none", padding:"14px", borderRadius:10, fontWeight:700, fontSize:15, cursor:"pointer", marginTop:10 },
    statBox: { background:"#0a0a14", border:"1px solid #1e90ff22", borderRadius:10, padding:"14px 18px", flex:1, textAlign:"center" },
    socialInput: { flex:1, background:"#0a0a14", border:"1px solid #1e90ff33", color:"#f0f0f0", borderRadius:8, padding:"10px 12px", fontSize:13 },
  };

  return (
    <div style={s.page}>
      <Header />
      <div style={s.main}>

        {/* HEADER */}
        <div style={{ marginBottom:24 }}>
          <div style={{ color:"#1e90ff", fontSize:11, fontWeight:700, letterSpacing:2, marginBottom:6 }}>PRO DASHBOARD</div>
          <h1 style={{ color:"#fff", fontWeight:900, fontSize:26, margin:"0 0 4px" }}>NorthernsPrints</h1>
          <p style={{ color:"#6677aa", fontSize:13, margin:0 }}>Business Operations Center</p>
          <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:6 }}>
            <span style={{ width:8, height:8, borderRadius:"50%", background:"#00cc66", display:"inline-block", boxShadow:"0 0 6px #00cc66" }} />
            <span style={{ color:"#00cc66", fontSize:11, fontWeight:600 }}>LIVE — auto-refreshes every 60s</span>
          </div>
        </div>

        {/* QUICK LINK */}
        <div style={{ marginBottom:20 }}>
          <button onClick={() => window.location.href = SITE_URL + "/Book"} style={{ width:"100%", background:"linear-gradient(135deg,#1c3a5f,#0f2238)", border:"1px solid #1e3a5f", borderRadius:12, padding:"14px 16px", color:"#60a5fa", display:"flex", alignItems:"center", gap:10, fontWeight:700, fontSize:14, cursor:"pointer" }}>
            <span style={{ fontSize:24 }}>📅</span>
            <div><div>Book a Client</div><div style={{ fontSize:11, color:"#64748b", fontWeight:400 }}>Schedule a consultation</div></div>
          </button>
        </div>

        {/* STATS */}
        <div style={{ display:"flex", gap:12, marginBottom:20, flexWrap:"wrap" }}>
          {[
            { num: bookings.length, label:"Total Bookings" },
            { num: bookings.filter(b => { const d=new Date(b.date),n=new Date(); return d.getMonth()===n.getMonth()&&d.getFullYear()===n.getFullYear(); }).length, label:"This Month" },
            { num: bookings.filter(b => { const d=new Date(b.date),n=new Date(),st=new Date(n); st.setDate(n.getDate()-n.getDay()); const en=new Date(st); en.setDate(st.getDate()+6); return d>=st&&d<=en; }).length, label:"This Week" },
            { num: bookings.filter(b => new Date(b.date).getFullYear()===new Date().getFullYear()).length, label:"This Year" },
          ].map(stat => (
            <div key={stat.label} style={s.statBox}>
              <div style={{ color:"#1e90ff", fontWeight:900, fontSize:28 }}>{stat.num}</div>
              <div style={{ color:"#6677aa", fontSize:12, marginTop:2 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* FILTER */}
        <div style={s.card}>
          <div style={s.title}>📅 View Bookings By</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
            {[["all","All Time"],["week","This Week"],["month","This Month"],["year","This Year"],["quarter","Quarter"],["custom","Custom"]].map(([mode, label]) => (
              <button key={mode} style={s.chip(filterMode===mode)} onClick={() => setFilterMode(mode)}>{label}</button>
            ))}
          </div>
          {filterMode === "custom" && (
            <input style={s.input} placeholder='Type a month (e.g. "April"), year (e.g. "2026"), or day number' value={customInput} onChange={e => setCustomInput(e.target.value)} />
          )}
          {filterMode === "quarter" && (
            <div>
              <div style={{ color:"#6677aa", fontSize:12, marginTop:10, marginBottom:4 }}>Quarter start date:</div>
              <input type="date" style={s.input} value={quarterStart} onChange={e => setQuarterStart(e.target.value)} />
            </div>
          )}
        </div>

        {/* BOOKINGS LIST */}
        <div style={s.card}>
          <div style={s.title}>📋 Bookings ({filtered.length})</div>
          {loading ? (
            <div style={{ color:"#334466", textAlign:"center", padding:"20px 0" }}>Loading...</div>
          ) : filtered.length === 0 ? (
            <div style={{ color:"#334466", textAlign:"center", padding:"20px 0" }}>No bookings found for this period.</div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {filtered.sort((a,b) => new Date(b.date) - new Date(a.date)).map(b => (
                <div key={b.id} style={{ background:"#0a0a1a", borderRadius:10, padding:"14px 16px", border:"1px solid #1e90ff11" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
                    <div style={{ fontWeight:700, fontSize:15, color:"#c0d8ff" }}>{b.name || "Unknown"}</div>
                    <div style={{ background:"#1e90ff22", color:"#1e90ff", borderRadius:6, padding:"2px 8px", fontSize:11, fontWeight:700 }}>{b.service || "General"}</div>
                  </div>
                  <div style={{ color:"#6677aa", fontSize:13 }}>📅 {fmtDate(b.date, b.time)}</div>
                  {b.phone && <div style={{ color:"#6677aa", fontSize:13 }}>📱 {b.phone}</div>}
                  {b.email && <div style={{ color:"#6677aa", fontSize:13 }}>📧 {b.email}</div>}
                  {b.message && <div style={{ color:"#4a5a7a", fontSize:12, marginTop:4, fontStyle:"italic" }}>"{b.message}"</div>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* REPORT */}
        <div style={s.card}>
          <div style={s.title}>📊 Send Report</div>
          <div style={{ display:"flex", gap:8, marginBottom:14 }}>
            {[["text","📱 Text"],["email","📧 Email"]].map(([val,label]) => (
              <button key={val} style={s.dchip(reportDelivery===val)} onClick={() => setReportDelivery(val)}>{label}</button>
            ))}
          </div>
          <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
            {["Weekly Report","Monthly Report","Quarterly Report"].map(label => (
              <button key={label} disabled={reportSending} onClick={() => sendReport(label)} style={{ background:"#1a1a2e", border:"1px solid #1e90ff33", color:"#c0d8ff", padding:"10px 18px", borderRadius:10, cursor:reportSending?"not-allowed":"pointer", fontSize:13, fontWeight:600 }}>{label}</button>
            ))}
          </div>
          {reportMsg && <div style={{ marginTop:10, fontSize:14, fontWeight:600, color: reportMsg.startsWith("✅") ? "#00cc66" : "#ff4466" }}>{reportMsg}</div>}
        </div>

        {/* SOCIAL LINKS */}
        <div style={s.card}>
          <div style={s.title}>🔗 Social Media Links</div>
          <p style={{ color:"#6677aa", fontSize:13, margin:"0 0 16px" }}>These show in the footer of every page. Leave blank to hide that icon.</p>
          <div style={{ marginBottom:14 }}>
            <div style={{ color:"#c0d8ff", fontSize:12, fontWeight:600, marginBottom:4 }}>Client / Site Name</div>
            <input style={s.socialInput} placeholder="e.g. NorthernsPrints" value={socialsForm.client_name || ""} onChange={e => setSocialsForm({ ...socialsForm, client_name: e.target.value })} />
          </div>
          {SOCIAL_FIELDS.map(f => (
            <div key={f.key} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
              <span style={{ fontSize:20, minWidth:28, textAlign:"center" }}>{f.icon}</span>
              <div style={{ flex:1 }}>
                <div style={{ color:"#6677aa", fontSize:11, marginBottom:3 }}>{f.label}</div>
                <input style={s.socialInput} placeholder={f.placeholder} value={socialsForm[f.key] || ""} onChange={e => setSocialsForm({ ...socialsForm, [f.key]: e.target.value })} />
              </div>
            </div>
          ))}
          <button style={s.bigBtn} onClick={saveSocials} disabled={socialsSaving}>{socialsSaving ? "Saving..." : "💾 Save Social Links"}</button>
          {socialsMsg && <div style={{ marginTop:10, fontSize:14, fontWeight:600, color: socialsMsg.startsWith("✅") ? "#00cc66" : "#ff4466" }}>{socialsMsg}</div>}
          {SOCIAL_FIELDS.some(f => socialsForm[f.key]) && (
            <div style={{ marginTop:16, borderTop:"1px solid #1e90ff22", paddingTop:14 }}>
              <div style={{ color:"#6677aa", fontSize:11, fontWeight:700, letterSpacing:1, marginBottom:10 }}>FOOTER PREVIEW</div>
              <div style={{ display:"flex", gap:14, flexWrap:"wrap" }}>
                {SOCIAL_FIELDS.filter(f => socialsForm[f.key]).map(f => (
                  <a key={f.key} href={socialsForm[f.key]} target="_blank" rel="noreferrer" style={{ fontSize:26, textDecoration:"none" }} title={f.label}>{f.icon}</a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* PRO NOTE */}
        <div style={{ background:"linear-gradient(135deg,#0a0a2e,#1a0a2e)", border:"1px solid #7b2fff44", borderRadius:12, padding:20, marginBottom:20 }}>
          <div style={{ color:"#7b2fff", fontWeight:800, fontSize:13, letterSpacing:1, marginBottom:8 }}>⭐ PRO MEMBER FEATURE</div>
          <p style={{ color:"#c0d8ff", fontSize:13, margin:0 }}>This dashboard is included in every Pro website NorthernsPrints builds. Your clients get their own version — filtered to their bookings, branded to their business.</p>
        </div>

        <button onClick={() => window.location.href = SITE_URL} style={{ background:"none", border:"none", color:"#334466", fontSize:13, cursor:"pointer", padding:0 }}>← Back to Website</button>
      </div>
    </div>
  );
}
