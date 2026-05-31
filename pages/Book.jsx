import React, { useState, useRef, useEffect } from "react";

const LOGO_URL = "https://media.base44.com/images/public/69d7ffc6677533fb2021a7d7/f6ebda50e_crop.png"; // SITE_LOGO_LOCKED
const AI_CHAT_LOGO = "https://media.base44.com/images/public/69d7ffc6677533fb2021a7d7/41a5b0d16_cropped_logo2.png"; // AI_CHAT_LOGO_LOCKED

const TIME_SLOTS = [
  "09:00","09:30","10:00","10:30","11:00","11:30",
  "13:00","13:30","14:00","14:30","15:00","15:30","16:00","16:30",
];

function formatTime(t) {
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${hour}:${String(m).padStart(2,"0")} ${ampm}`;
}

function isoDateStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function detectIntent(text) {
  var t = text.toLowerCase();
  if (t.match(/price|cost|how much|charge|fee|rate|tier|plan|starter|business|pro/)) return "pricing";
  if (t.match(/how long|time|days|week|quick|fast/)) return "timeline";
  if (t.match(/different|better|why you|why northern|competitor|unique/)) return "different";
  if (t.match(/need from me|require|what do you need|info/)) return "needs";
  if (t.match(/book|consult|call|meet|appoint|schedule/)) return "book";
  if (t.match(/pay|payment|invoice|card|deposit/)) return "payment";
  if (t.match(/thank|thanks|great|awesome|perfect/)) return "thanks";
  return null;
}

var FLOWS = {
  greeting: { msg: "Hey! I'm the NorthernsPrints assistant. What brings you here today?", options: ["I'm curious about pricing", "I want to book a consultation", "Just browsing"] },
  pricing: { msg: "Here is how we price it:\n\nStarter — $199 + $25/mo\n3-page site, contact form, basic SEO\n\nBusiness — $399 + $40/mo\nBooking, payments, automated reminders\n\nPro — $599 + $75/mo\nAI chat, priority support, quarterly updates\n\nPro + Voice — $699 + $99/mo\nEverything in Pro + AI answers your phone 24/7\n\nMost local businesses go with Business or Pro.", options: ["Starter sounds right", "Business sounds right", "Pro sounds right", "Not sure yet"] },
  timeline: { msg: "Most sites are live in 5 to 7 business days after your consultation. Pro builds take 10 to 14 days.\n\nWe move fast once we have your info.", options: ["What do you need from me?", "How much does it cost?"] },
  different: { msg: "Most web designers hand you a site and disappear.\n\nWe build the whole system — booking, payments, AI chat 24/7, AI voice after hours, automated reminders.\n\nCompetitors charge $599 plus and give you none of that.\n\nAlso we are local. South Milwaukee. You can actually reach us.", options: ["Show me pricing", "What do you need from me?"] },
  needs: { msg: "Not much from you:\n\nBusiness name and what you do\nLogo (we can make one if needed)\nAny photos you want on the site\nYour contact info\n\nWe handle everything else.", options: ["That sounds easy", "How much does it cost?", "How long does it take?"] },
  book: { msg: "You're already on the booking page — great! Just pick a date and time above and we'll get you scheduled.", options: ["Show me pricing", "What do you need from me?"] },
  payment: { msg: "You put down the one-time setup fee to kick things off. Monthly hosting starts once your site is live.\n\nWe accept card, PayPal, and more.", options: ["Show me pricing"] },
  starterPick: { msg: "Solid choice. Clean, professional, everything you need to get found online.\n\nJust pick a date above and we'll get you locked in.", options: ["What do you need from me?", "How long does it take?"] },
  businessPick: { msg: "Most popular for a reason. The automation alone saves owners hours every week.\n\nPick a date above — let's make it happen.", options: ["What do you need from me?"] },
  proPick: { msg: "The full package. AI handles your site AND your calls 24/7. You just run your business.\n\nPick a date and let's talk.", options: ["What do you need from me?"] },
  thanks: { msg: "Happy to help. Pick a date above whenever you're ready — consultations are always free.", options: ["Show me pricing", "What do you need from me?"] },
  browse: { msg: "No pressure. Most people here are wondering one of these things:", options: ["How much does a website cost?", "What makes you different?", "How long does it take?", "What do you need from me?"] },
  softClose: { msg: "No worries at all. I am right here when you are ready. Consultations are always free.", options: ["Show me pricing"] },
};

function TypingDots() {
  return (
    <div style={{ display:"flex", gap:5, padding:"12px 16px", background:"#111827", border:"1px solid #1e90ff22", borderRadius:"4px 16px 16px 16px", width:"fit-content", alignItems:"center" }}>
      {[0,1,2].map(function(i) { return <span key={i} style={{ width:7, height:7, borderRadius:"50%", background:"#1e90ff", display:"inline-block", animation:"npbounce 1.2s infinite", animationDelay:(i*0.2)+"s" }} />; })}
      <style>{"@keyframes npbounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }"}</style>
    </div>
  );
}

function AIChat() {
  var [messages, setMessages] = useState([]);
  var [input, setInput] = useState("");
  var [open, setOpen] = useState(false);
  var [typing, setTyping] = useState(false);
  var [unread, setUnread] = useState(0);
  var chatBodyRef = useRef(null);
  var lastBotRef = useRef(null);
  var lastBotIndex = messages.reduce(function(acc, m, i) { return m.from === "bot" ? i : acc; }, -1);

  function addBot(flowKey, delay) {
    if (delay === undefined) delay = 800;
    var flow = FLOWS[flowKey];
    if (!flow) return;
    setTyping(true);
    setTimeout(function() {
      setTyping(false);
      setMessages(function(prev) { return prev.concat([{ from:"bot", text:flow.msg, options:flow.options||[] }]); });
      if (!open) setUnread(function(u) { return u+1; });
    }, delay);
  }

  useEffect(function() {
    if (open && messages.length === 0) { setUnread(0); setTimeout(function() { addBot("greeting", 500); }, 200); }
    if (open) setUnread(0);
  }, [open]);

  useEffect(function() {
    if (lastBotRef.current && chatBodyRef.current) {
      setTimeout(function() { if (lastBotRef.current && chatBodyRef.current) { chatBodyRef.current.scrollTop = lastBotRef.current.offsetTop - 20; } }, 60);
    }
  }, [messages, typing]);

  function handleOption(opt) {
    setMessages(function(prev) { return prev.concat([{ from:"user", text:opt }]); });
    if (opt === "Show me pricing" || opt === "How much does a website cost?" || opt === "How much does it cost?") { addBot("pricing"); return; }
    if (opt === "Just browsing") { addBot("browse"); return; }
    if (opt === "How long does it take?") { addBot("timeline"); return; }
    if (opt === "What makes you different?") { addBot("different"); return; }
    if (opt === "What do you need from me?") { addBot("needs"); return; }
    if (opt === "Starter sounds right" || opt === "That sounds easy") { addBot("starterPick"); return; }
    if (opt === "Business sounds right") { addBot("businessPick"); return; }
    if (opt === "Pro sounds right") { addBot("proPick"); return; }
    if (opt === "Not sure yet") { addBot("softClose"); return; }
    if (opt === "I want to book a consultation") { addBot("book"); return; }
    if (opt === "I'm curious about pricing") { addBot("pricing"); return; }
    var intent = detectIntent(opt);
    if (intent) { addBot(intent); return; }
    addBot("browse");
  }

  function handleSend() {
    var val = input.trim();
    if (!val) return;
    setInput("");
    var intent = detectIntent(val);
    setMessages(function(prev) { return prev.concat([{ from:"user", text:val }]); });
    if (intent) { addBot(intent); return; }
    addBot("browse");
  }

  function handleKey(e) { if (e.key === "Enter") handleSend(); }

  return (
    <div style={{ position:"fixed", bottom:24, right:20, zIndex:9999 }}>
      {!open && (
        <button onClick={function() { setOpen(true); }} style={{ width:62, height:62, borderRadius:"50%", background:"none", border:"none", cursor:"pointer", padding:0, position:"relative", filter:"drop-shadow(0 4px 16px #1e90ff55)" }}>
          <img src={AI_CHAT_LOGO} alt="Chat" style={{ width:62, height:62, borderRadius:"50%", objectFit:"cover", display:"block" }} />
          {unread > 0 && <span style={{ position:"absolute", top:0, right:0, background:"#ff3b3b", color:"#fff", borderRadius:"50%", width:20, height:20, fontSize:12, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center" }}>{unread}</span>}
        </button>
      )}
      {open && (
        <div style={{ width:340, maxWidth:"calc(100vw - 32px)", background:"#0d1117", border:"1px solid #1e90ff33", borderRadius:20, boxShadow:"0 8px 40px #000a", display:"flex", flexDirection:"column", overflow:"hidden" }}>
          <div style={{ background:"linear-gradient(135deg,#112138,#0d1f3c)", padding:"14px 16px", display:"flex", alignItems:"center", gap:12, justifyContent:"space-between" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <img src={AI_CHAT_LOGO} alt="" style={{ width:36, height:36, borderRadius:"50%", objectFit:"cover" }} />
              <div>
                <div style={{ fontWeight:800, fontSize:15, color:"#fff" }}>NorthernsPrints AI</div>
                <div style={{ fontSize:11, color:"#1e90ff" }}>● Online now</div>
              </div>
            </div>
            <button onClick={function() { setOpen(false); }} style={{ background:"none", border:"none", color:"#6677aa", fontSize:22, cursor:"pointer", lineHeight:1 }}>×</button>
          </div>
          <div ref={chatBodyRef} style={{ height:380, overflowY:"auto", padding:"16px 14px", display:"flex", flexDirection:"column", gap:14 }}>
            {messages.map(function(m, i) {
              var isLastBot = (i === lastBotIndex);
              return (
                <div key={i} ref={isLastBot ? lastBotRef : null}>
                  {m.from === "bot" ? (
                    <div style={{ display:"flex", gap:8, alignItems:"flex-start" }}>
                      <img src={AI_CHAT_LOGO} alt="" style={{ width:24, height:24, objectFit:"contain", marginTop:4, flexShrink:0 }} />
                      <div style={{ flex:1 }}>
                        <div style={{ background:"#111827", border:"1px solid #1e90ff22", borderRadius:"4px 16px 16px 16px", padding:"10px 14px", color:"#c0d8ff", fontSize:14, lineHeight:1.6, whiteSpace:"pre-line" }}>{m.text}</div>
                        {m.options && m.options.length > 0 && (
                          <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginTop:8 }}>
                            {m.options.map(function(opt) {
                              return <button key={opt} onClick={function() { handleOption(opt); }} style={{ background:"#0d1f3c", border:"1px solid #1e90ff44", borderRadius:20, padding:"6px 14px", color:"#7ab8ff", fontSize:13, cursor:"pointer" }}>{opt}</button>;
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div style={{ display:"flex", justifyContent:"flex-end" }}>
                      <div style={{ background:"linear-gradient(135deg,#1e90ff,#7b2fff)", borderRadius:"16px 16px 4px 16px", padding:"10px 14px", color:"#fff", fontSize:14, maxWidth:"80%", lineHeight:1.5 }}>{m.text}</div>
                    </div>
                  )}
                </div>
              );
            })}
            {typing && (
              <div style={{ display:"flex", gap:8, alignItems:"flex-start" }}>
                <img src={AI_CHAT_LOGO} alt="" style={{ width:24, height:24, objectFit:"contain", marginTop:4, flexShrink:0 }} />
                <TypingDots />
              </div>
            )}
          </div>
          <div style={{ padding:"12px 14px", borderTop:"1px solid #1e90ff22", display:"flex", gap:8, alignItems:"center" }}>
            <input value={input} onChange={function(e) { setInput(e.target.value); }} onKeyDown={handleKey} placeholder="Ask anything..." style={{ flex:1, background:"#111827", border:"1px solid #1e90ff33", borderRadius:10, padding:"10px 13px", color:"#e0eaff", fontSize:14, outline:"none" }} />
            <button onClick={handleSend} style={{ background:"linear-gradient(135deg,#1e90ff,#7b2fff)", border:"none", borderRadius:10, width:40, height:40, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0 }}>
              <span style={{ color:"#fff", fontSize:16 }}>&#9658;</span>
            </button>
          </div>
          <div style={{ textAlign:"center", padding:"6px 0 10px", color:"#2a3a5a", fontSize:11 }}>Powered by NorthernsPrints AI</div>
        </div>
      )}
    </div>
  );
}

function Header() {
  var [open, setOpen] = useState(false);
  var [isDesktop, setIsDesktop] = useState(typeof window !== "undefined" && window.innerWidth >= 768);
  useEffect(function() {
    function handleResize() { setIsDesktop(window.innerWidth >= 768); }
    window.addEventListener("resize", handleResize);
    return function() { window.removeEventListener("resize", handleResize); };
  }, []);
  function go(path) { setOpen(false); window.location.href = path; }
  var NAV_LINKS = [["Home","/"],["Services","/Services"],["About","/About"],["Contact","/Contact"],["Book","/Book"]];
  return (
    <>
      <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:200, background:"#112138", borderBottom:"1px solid #1e90ff22", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 16px", height:64 }}>
        <button onClick={function() { go("/"); }} style={{ background:"none", border:"none", cursor:"pointer", padding:0, flex:"0 0 auto", maxWidth: isDesktop ? 260 : "calc(100% - 60px)" }}>
          <img src={LOGO_URL} alt="NorthernsPrints" style={{ width: isDesktop ? 220 : "66vw", maxWidth: isDesktop ? 220 : "calc(100% - 60px)", height:59, objectFit:"contain", objectPosition:"left center", display:"block" }} />
        </button>
        {isDesktop ? (
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            {NAV_LINKS.map(function(item) {
              return (
                <button key={item[0]} onClick={function() { go(item[1]); }} style={{ background:"none", border:"none", cursor:"pointer", color:"#c0d8ff", padding:"8px 14px", fontSize:15, fontWeight:500, borderRadius:8, transition:"background 0.2s" }}
                  onMouseEnter={function(e) { e.target.style.background="#1e90ff22"; e.target.style.color="#fff"; }}
                  onMouseLeave={function(e) { e.target.style.background="none"; e.target.style.color="#c0d8ff"; }}
                >{item[0]}</button>
              );
            })}
            <button onClick={function() { go("/Book"); }} style={{ background:"#1e90ff", color:"#fff", border:"none", borderRadius:10, padding:"9px 18px", fontWeight:700, fontSize:14, cursor:"pointer", marginLeft:8 }}>Book Free Consultation</button>
          </div>
        ) : (
          <button onClick={function() { setOpen(function(o) { return !o; }); }} style={{ background:"none", border:"none", cursor:"pointer", padding:10, display:"flex", flexDirection:"column", gap:5, flexShrink:0 }}>
            <span style={{ display:"block", width:26, height:3, background:"#1e90ff", borderRadius:2, transition:"all 0.3s", transform: open ? "rotate(45deg) translate(5px,6px)" : "none" }} />
            <span style={{ display:"block", width:26, height:3, background:"#1e90ff", borderRadius:2, transition:"all 0.3s", opacity: open ? 0 : 1 }} />
            <span style={{ display:"block", width:26, height:3, background:"#1e90ff", borderRadius:2, transition:"all 0.3s", transform: open ? "rotate(-45deg) translate(5px,-6px)" : "none" }} />
          </button>
        )}
      </nav>
      {!isDesktop && open && (
        <div style={{ position:"fixed", top:64, left:0, right:0, zIndex:199, background:"#112138", borderBottom:"1px solid #1e90ff33", display:"flex", flexDirection:"column", padding:"8px 0" }}>
          {NAV_LINKS.map(function(item) {
            return <button key={item[0]} onClick={function() { go(item[1]); }} style={{ background:"none", border:"none", borderBottom:"1px solid #1e90ff11", cursor:"pointer", color:"#c0d8ff", padding:"16px 24px", fontSize:17, textAlign:"left", width:"100%" }}>{item[0]}</button>;
          })}
          <div style={{ padding:"16px 20px" }}>
            <button onClick={function() { go("/Book"); }} style={{ width:"100%", background:"#1e90ff", color:"#fff", border:"none", borderRadius:10, padding:"14px", fontWeight:700, fontSize:16, cursor:"pointer" }}>Book Free Consultation</button>
          </div>
        </div>
      )}
    </>
  );
}

function Calendar({ selectedDate, onSelect }) {
  const today = new Date();
  today.setHours(0,0,0,0);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const firstDay = new Date(viewYear, viewMonth, 1);
  const lastDay = new Date(viewYear, viewMonth + 1, 0);
  const startDow = firstDay.getDay();
  const totalDays = lastDay.getDate();
  const monthName = firstDay.toLocaleDateString("en-US", { month:"long", year:"numeric" });
  const prevMonth = () => { if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y-1); } else setViewMonth(m => m-1); };
  const nextMonth = () => { if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y+1); } else setViewMonth(m => m+1); };
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) cells.push(new Date(viewYear, viewMonth, d));
  const isSelected = (d) => d && selectedDate && isoDateStr(d) === isoDateStr(selectedDate);
  const isPast = (d) => d && d < today;
  const isWeekend = (d) => d && (d.getDay() === 0 || d.getDay() === 6);
  const isToday = (d) => d && isoDateStr(d) === isoDateStr(today);
  return (
    <div style={{ background:"#0f0f1a", border:"1px solid #1e90ff33", borderRadius:16, padding:"20px 16px" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
        <button onClick={prevMonth} style={{ background:"none", border:"1px solid #1e90ff33", color:"#1e90ff", borderRadius:8, width:36, height:36, cursor:"pointer", fontSize:18 }}>‹</button>
        <span style={{ fontWeight:700, fontSize:17, color:"#c0d8ff" }}>{monthName}</span>
        <button onClick={nextMonth} style={{ background:"none", border:"1px solid #1e90ff33", color:"#1e90ff", borderRadius:8, width:36, height:36, cursor:"pointer", fontSize:18 }}>›</button>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4, marginBottom:6 }}>
        {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d => <div key={d} style={{ textAlign:"center", fontSize:12, fontWeight:700, color:"#334466", padding:"4px 0" }}>{d}</div>)}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4 }}>
        {cells.map((d, i) => {
          const disabled = !d || isPast(d) || isWeekend(d);
          const selected = isSelected(d);
          const todayMark = isToday(d);
          return (
            <button key={i} onClick={() => !disabled && onSelect(d)} disabled={disabled} style={{ aspectRatio:"1", borderRadius:8, border: selected ? "2px solid #1e90ff" : todayMark ? "1px solid #1e90ff66" : "1px solid transparent", background: selected ? "linear-gradient(135deg,#1e90ff,#7b2fff)" : todayMark ? "#1a1a2e" : "transparent", color: disabled ? "#222" : selected ? "#fff" : "#c0d8ff", fontSize:14, fontWeight: selected ? 700 : 400, cursor: disabled ? "not-allowed" : "pointer", display:"flex", alignItems:"center", justifyContent:"center", padding:0, minWidth:0 }}>{d ? d.getDate() : ""}</button>
          );
        })}
      </div>
      <p style={{ color:"#334466", fontSize:12, textAlign:"center", marginTop:12 }}>Weekends & past dates unavailable</p>
    </div>
  );
}

export default function Book() {
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name:"", email:"", phone:"", service:"", message:"" });

  useEffect(function() {
    document.title = "Book a Free Consultation — NorthernsPrints";
    var meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = "Schedule your free 30-minute consultation with NorthernsPrints. No pressure, just clarity on what your business needs online.";
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) { ogTitle = document.createElement('meta'); ogTitle.setAttribute('property','og:title'); document.head.appendChild(ogTitle); }
    ogTitle.content = "Book a Free Consultation — NorthernsPrints";
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (!ogDesc) { ogDesc = document.createElement('meta'); ogDesc.setAttribute('property','og:description'); document.head.appendChild(ogDesc); }
    ogDesc.content = "Book a free consultation with NorthernsPrints — South Milwaukee's local website design team. Pick a date and time that works for you.";
  }, []);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const niceDate = (d) => d ? d.toLocaleDateString("en-US",{ weekday:"long", month:"long", day:"numeric" }) : "";

  const doBook = async () => {
    setSending(true); setError("");
    try {
      const dateStr = isoDateStr(selectedDate);
      const payload = { ...form, date: dateStr, time: selectedTime, source:"Booking Page" };
      const res = await fetch("https://the-professor-2021a7d7.base44.app/functions/bookConsultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");
      setStep(4);
    } catch (err) {
      setError("Couldn't complete booking. Please call (414) 406-3546 or email NorthernsBusiness@gmail.com.");
    } finally { setSending(false); }
  };

  const stepLabels = ["Date","Time","Info"];
  const currentStepNum = typeof step === "number" ? step : 3;

  return (
    <div style={{ fontFamily:"system-ui,sans-serif", background:"#080810", color:"#f0f0f0", minHeight:"100vh" }}>
      <Header />
      <div style={{ height:64 }} />
      <div style={{ padding:"40px 20px 80px", maxWidth:680, margin:"0 auto" }}>
        <div style={{ textAlign:"center", marginBottom:36 }}>
          <h1 style={{ fontSize:"clamp(26px,6vw,42px)", fontWeight:900, margin:"0 0 10px" }}>Book a <span style={{ color:"#1e90ff" }}>Free Consultation</span></h1>
          <p style={{ color:"#6677aa", fontSize:15 }}>30 minutes with the NorthernsPrints team — no pressure, just clarity on what your business needs.</p>
        </div>

        {step !== 4 && (
          <div style={{ display:"flex", justifyContent:"center", alignItems:"center", gap:10, marginBottom:32 }}>
            {stepLabels.map((label, i) => {
              const n = i + 1; const active = currentStepNum === n; const done = currentStepNum > n;
              return (
                <React.Fragment key={n}>
                  <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                    <div style={{ width:32, height:32, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", background: done ? "#1e90ff" : active ? "linear-gradient(135deg,#1e90ff,#7b2fff)" : "#1a1a2e", border: active||done ? "none" : "1px solid #334466", color:"#fff", fontWeight:700, fontSize:14 }}>{done ? "✓" : n}</div>
                    <span style={{ fontSize:11, color: active ? "#1e90ff" : "#334466" }}>{label}</span>
                  </div>
                  {i < stepLabels.length - 1 && <div style={{ flex:1, height:1, background: currentStepNum > n ? "#1e90ff" : "#1a1a2e", maxWidth:60 }} />}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 style={{ fontSize:20, fontWeight:800, marginBottom:20, color:"#c0d8ff" }}>Pick a Date</h2>
            <Calendar selectedDate={selectedDate} onSelect={(d) => { setSelectedDate(d); setSelectedTime(null); }} />
            {selectedDate && (
              <div style={{ marginTop:20, textAlign:"center" }}>
                <div style={{ color:"#1e90ff", fontWeight:700, marginBottom:16 }}>📅 {niceDate(selectedDate)}</div>
                <button onClick={() => setStep(2)} style={{ background:"linear-gradient(135deg,#1e90ff,#7b2fff)", color:"#fff", border:"none", borderRadius:12, padding:"14px 48px", fontWeight:800, fontSize:17, cursor:"pointer" }}>Next — Pick a Time →</button>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div>
            <button onClick={() => setStep(1)} style={{ background:"none", border:"none", color:"#1e90ff", cursor:"pointer", fontSize:14, marginBottom:20, padding:0 }}>← Back</button>
            <h2 style={{ fontSize:20, fontWeight:800, marginBottom:6, color:"#c0d8ff" }}>Pick a Time</h2>
            <p style={{ color:"#334466", fontSize:14, marginBottom:20 }}>{niceDate(selectedDate)}</p>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:24 }}>
              {TIME_SLOTS.map(t => (
                <button key={t} onClick={() => setSelectedTime(t)} style={{ background: selectedTime === t ? "linear-gradient(135deg,#1e90ff,#7b2fff)" : "#0f0f1a", border: selectedTime === t ? "none" : "1px solid #1e90ff22", borderRadius:10, padding:"12px 0", color: selectedTime === t ? "#fff" : "#c0d8ff", fontWeight: selectedTime === t ? 700 : 400, fontSize:15, cursor:"pointer" }}>{formatTime(t)}</button>
              ))}
            </div>
            {selectedTime && (
              <div style={{ textAlign:"center" }}>
                <button onClick={() => setStep(3)} style={{ background:"linear-gradient(135deg,#1e90ff,#7b2fff)", color:"#fff", border:"none", borderRadius:12, padding:"14px 48px", fontWeight:800, fontSize:17, cursor:"pointer" }}>Next — Your Info →</button>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div>
            <button onClick={() => setStep(2)} style={{ background:"none", border:"none", color:"#1e90ff", cursor:"pointer", fontSize:14, marginBottom:20, padding:0 }}>← Back</button>
            <h2 style={{ fontSize:20, fontWeight:800, marginBottom:6, color:"#c0d8ff" }}>Your Info</h2>
            <p style={{ color:"#334466", fontSize:14, marginBottom:20 }}>{niceDate(selectedDate)} at {formatTime(selectedTime)}</p>
            <form onSubmit={(e) => { e.preventDefault(); doBook(); }} style={{ display:"flex", flexDirection:"column", gap:14 }}>
              {[
                { key:"name", label:"Full Name *", type:"text", placeholder:"Your name" },
                { key:"email", label:"Email *", type:"email", placeholder:"your@email.com" },
                { key:"phone", label:"Phone (optional)", type:"tel", placeholder:"(414) 000-0000" },
              ].map(field => (
                <div key={field.key}>
                  <label style={{ display:"block", fontSize:13, fontWeight:700, color:"#6677aa", marginBottom:6 }}>{field.label}</label>
                  <input type={field.type} placeholder={field.placeholder} value={form[field.key]} onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))} required={field.key==="name"||field.key==="email"}
                    style={{ width:"100%", background:"#0a0a14", border:"1px solid #1e90ff33", borderRadius:10, padding:"12px 14px", color:"#fff", fontSize:15, boxSizing:"border-box" }} />
                </div>
              ))}
              <div>
                <label style={{ display:"block", fontSize:13, fontWeight:700, color:"#6677aa", marginBottom:6 }}>Service Interest</label>
                <select value={form.service} onChange={e => setForm(prev => ({ ...prev, service: e.target.value }))}
                  style={{ width:"100%", background:"#0a0a14", border:"1px solid #1e90ff33", borderRadius:10, padding:"12px 14px", color: form.service ? "#fff" : "#6677aa", fontSize:15, boxSizing:"border-box", appearance:"none", WebkitAppearance:"none", cursor:"pointer" }}>
                  <option value="" disabled>Select a plan...</option>
                  <option value="Starter">Starter — $199 + $25/mo</option>
                  <option value="Business">Business — $399 + $40/mo</option>
                  <option value="Pro">Pro — $599 + $75/mo</option>
                  <option value="Pro + Voice">Pro + Voice — $699 + $99/mo</option>
                  <option value="Not sure yet">Not sure yet</option>
                </select>
              </div>
              <div>
                <label style={{ display:"block", fontSize:13, fontWeight:700, color:"#6677aa", marginBottom:6 }}>Anything else we should know?</label>
                <textarea placeholder="Tell us about your business..." value={form.message} onChange={e => setForm(prev => ({ ...prev, message: e.target.value }))} rows={4}
                  style={{ width:"100%", background:"#0a0a14", border:"1px solid #1e90ff33", borderRadius:10, padding:"12px 14px", color:"#fff", fontSize:15, resize:"vertical", boxSizing:"border-box" }} />
              </div>
              {error && <div style={{ color:"#ff6b6b", fontSize:14, textAlign:"center" }}>{error}</div>}
              <button type="submit" disabled={sending} style={{ background:"linear-gradient(135deg,#1e90ff,#7b2fff)", color:"#fff", border:"none", borderRadius:12, padding:"16px", fontWeight:800, fontSize:17, cursor: sending?"not-allowed":"pointer", opacity: sending?0.7:1, marginTop:8 }}>
                {sending ? "Booking..." : "Confirm Booking ✓"}
              </button>
            </form>
          </div>
        )}

        {step === 4 && (
          <div style={{ textAlign:"center", padding:"60px 20px" }}>
            <div style={{ fontSize:64, marginBottom:20 }}>🎉</div>
            <h2 style={{ fontWeight:900, fontSize:28, marginBottom:12 }}>You're Booked!</h2>
            <p style={{ color:"#6677aa", fontSize:16, marginBottom:8 }}>{niceDate(selectedDate)} at {formatTime(selectedTime)}</p>
            <p style={{ color:"#6677aa", fontSize:15, marginBottom:32 }}>A confirmation has been sent to {form.email}. The NorthernsPrints team will see you then!</p>
            <button onClick={() => window.location.href="/"} style={{ background:"linear-gradient(135deg,#1e90ff,#7b2fff)", color:"#fff", border:"none", borderRadius:12, padding:"14px 36px", fontWeight:800, fontSize:16, cursor:"pointer" }}>Back to Home</button>
          </div>
        )}
      </div>

      <AIChat />
    </div>
  );
}
