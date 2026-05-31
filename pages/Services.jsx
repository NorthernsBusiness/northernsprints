import React, { useState, useEffect, useRef } from "react";
import { ClientSocials } from "@/api/entities";

const LOGO_URL = "https://media.base44.com/images/public/69d7ffc6677533fb2021a7d7/f6ebda50e_crop.png"; // SITE_LOGO_LOCKED
const AI_CHAT_LOGO = "https://media.base44.com/images/public/69d7ffc6677533fb2021a7d7/41a5b0d16_cropped_logo2.png"; // AI_CHAT_LOGO_LOCKED

const SOCIAL_FIELDS = [
  { key: "facebook", label: "Facebook", icon: "📘" },
  { key: "instagram", label: "Instagram", icon: "📸" },
  { key: "tiktok", label: "TikTok", icon: "🎵" },
  { key: "google_review", label: "Google Review", icon: "⭐" },
  { key: "youtube", label: "YouTube", icon: "▶️" },
  { key: "twitter", label: "X / Twitter", icon: "🐦" },
  { key: "linkedin", label: "LinkedIn", icon: "💼" },
];

const TIERS = [
  {
    name: "Starter", emoji: "💼", price: "$199", monthly: "$25/mo",
    desc: "Get online fast with a clean, professional site.",
    features: ["Up to 3 pages","Mobile-friendly design","Contact form","Basic SEO — Google can find you","Custom domain (price assessed)"],
  },
  {
    name: "Business", emoji: "📈", price: "$399", monthly: "$40/mo",
    desc: "Everything in Starter plus the tools to run your business online.",
    features: ["Up to 5 pages","Online booking / calendar","Payment integration","Automated reminders (booking, 24hr, 1min)","SMS + email alerts — you & your customers","Custom domain (price assessed)"],
    popular: true,
  },
  {
    name: "Pro", emoji: "🤝", price: "$599", monthly: "$75/mo",
    desc: "The full package — automation, AI, and priority support.",
    features: ["Unlimited pages","Online booking / calendar","Payment integration","Automated reminders (booking, 24hr, 1min)","SMS + email alerts — you & your customers","Quarterly website updates (4x/year)","Priority support — same-day response","AI chat assistant (24/7)","Custom domain (price assessed)"],
  },
  {
    name: "Pro + Voice", emoji: "🛰️", price: "$699", monthly: "$99/mo",
    desc: "Everything in Pro — plus AI answers your phone 24/7.",
    features: ["Unlimited pages","Online booking / calendar","Payment integration","Automated reminders (booking, 24hr, 1min)","SMS + email alerts — you & your customers","Quarterly website updates (4x/year)","Priority support — same-day response","AI chat assistant (24/7)","AI voice calls (24/7) — powered by NorthernsPrints","Custom domain (price assessed)"],
    elite: true,
  },
];

function detectIntent(text) {
  var t = text.toLowerCase();
  if (t.match(/price|cost|how much|charge|fee|rate|tier|plan|starter|business|pro/)) return "pricing";
  if (t.match(/how long|time|days|week|quick|fast/)) return "timeline";
  if (t.match(/different|better|why you|why northern|competitor|unique/)) return "different";
  if (t.match(/need from me|require|what do you need|info/)) return "needs";
  if (t.match(/what business|who do you work|type of business/)) return "whoYouServe";
  if (t.match(/book|consult|call|meet|appoint|schedule/)) return "book";
  if (t.match(/pay|payment|invoice|card|deposit/)) return "payment";
  if (t.match(/phone|text|number|sms/)) return "collectPhone";
  if (t.match(/email|reach|contact|follow up/)) return "collectEmail";
  if (t.match(/hello|hi |hey|sup|yo /)) return "greeting";
  if (t.match(/thank|thanks|great|awesome|perfect/)) return "thanks";
  return null;
}

var FLOWS = {
  greeting: { msg: "Hey! I'm the NorthernsPrints assistant. What brings you here today?", options: ["I'm curious about pricing", "I want to book a consultation", "Just browsing"] },
  pricing: { msg: "Here is how we price it:\n\nStarter — $199 + $25/mo\n3-page site, contact form, basic SEO\n\nBusiness — $399 + $40/mo\nBooking, payments, automated reminders\n\nPro — $599 + $75/mo\nAI chat, priority support, quarterly updates\n\nPro + Voice — $699 + $99/mo\nEverything in Pro + AI answers your phone 24/7\n\nMost local businesses go with Business or Pro.", options: ["Starter sounds right", "Business sounds right", "Pro sounds right", "Not sure yet"] },
  timeline: { msg: "Most sites are live in 5 to 7 business days after your consultation. Pro builds take 10 to 14 days.\n\nWe move fast once we have your info.", options: ["What do you need from me?", "How much does it cost?", "Book a call"] },
  different: { msg: "Most web designers hand you a site and disappear.\n\nWe build the whole system — booking, payments, AI chat 24/7, AI voice after hours, automated reminders.\n\nCompetitors charge $599 plus and give you none of that.\n\nAlso we are local. South Milwaukee. You can actually reach us.", options: ["Show me pricing", "Book a consultation", "What do you need from me?"] },
  needs: { msg: "Not much from you:\n\nBusiness name and what you do\nLogo (we can make one if needed)\nAny photos you want on the site\nYour contact info\n\nWe handle everything else.", options: ["That sounds easy — book a call", "How much does it cost?", "How long does it take?"] },
  whoYouServe: { msg: "Any local service business — salons, contractors, cleaners, food spots, tutors, mechanics, freelancers, real estate agents...\n\nWhat kind of business are you running?", options: ["Service business", "Restaurant or food", "Retail or shop", "Something else"] },
  book: { msg: "Consultations are free, 30 minutes, zero pressure.\n\nWe will talk about your business, what you need, and the best setup. No commitment required.", options: ["Take me to booking", "Tell me about pricing first", "What do you need from me?"] },
  payment: { msg: "You put down the one-time setup fee to kick things off. Monthly hosting starts once your site is live.\n\nWe accept card, PayPal, and more.", options: ["Book a consultation", "What are the tiers?"] },
  starterPick: { msg: "Solid choice. Clean, professional, everything you need to get found online.\n\nWant to lock it in with a free consultation?", options: ["Book a consultation", "What do you need from me?", "How long does it take?"] },
  businessPick: { msg: "Most popular for a reason. The automation alone saves owners hours every week.\n\nReady to move forward?", options: ["Book a consultation", "What do you need from me?", "Tell me about automated reminders"] },
  proPick: { msg: "The full package. AI handles your site AND your calls 24/7. You just run your business.", options: ["Book a consultation", "What do you need from me?", "Tell me about AI voice"] },
  reminders: { msg: "When a client books, they automatically get:\n\nA confirmation right away\nA reminder 24 hours before\nA reminder 1 minute before\n\nAll via text and email. Zero effort on your end.", options: ["Book a consultation", "Show me pricing", "What else is included?"] },
  aiVoice: { msg: "When someone calls after hours, AI answers — collects their name, what they need, and helps them book.\n\nYou wake up with leads waiting, not missed calls.", options: ["Book a consultation", "Show me pricing"] },
  included: { msg: "Depending on your tier:\n\nMobile-friendly design\nContact form and booking system\nPayment collection\nAI chat and AI voice\nQuarterly site updates (Pro)\nReputation monitoring (add-on)", options: ["Book a consultation", "Show me pricing"] },
  thanks: { msg: "Happy to help. Consultations are always free — no pressure, just straight talk.\n\nAnything else?", options: ["Book a consultation", "Tell me about pricing", "What do you need from me?"] },
  browse: { msg: "No pressure — take your time. Most people visiting are usually wondering one of these things:", options: ["How much does a website cost?", "What makes you different?", "How long does it take?", "What do you need from me?"] },
  collectPhone: { msg: "Drop your number below and the NorthernsPrints team will text you shortly.", options: [], isInput: true, inputType: "phone", placeholder: "Your phone number" },
  collectEmail: { msg: "Drop your email and we will follow up shortly.", options: [], isInput: true, inputType: "email", placeholder: "Your email address" },
  contactSaved: { msg: "Got it! The NorthernsPrints team will reach out to you shortly.\n\nAnything else I can help with?", options: ["Show me pricing", "Book a consultation", "All good — thanks!"] },
  softClose: { msg: "No worries at all. I am right here when you are ready. Consultations are always free.", options: ["Actually, tell me about pricing", "Book a consultation"] },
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
  var [sawPricing, setSawPricing] = useState(false);
  var [awaitingInput, setAwaitingInput] = useState(null);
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
      setMessages(function(prev) { return prev.concat([{ from:"bot", text:flow.msg, options:flow.options||[], isInput:flow.isInput, inputType:flow.inputType, placeholder:flow.placeholder }]); });
      if (flowKey === "pricing") setSawPricing(true);
      if (flow.isInput) setAwaitingInput({ type: flow.inputType, placeholder: flow.placeholder });
      else setAwaitingInput(null);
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
    if (opt === "Take me to booking" || opt === "Book a consultation" || opt === "I want to book a consultation" || opt === "Ready to book" || opt === "Book a call" || opt === "That sounds easy — book a call") { window.location.href = "/Book"; return; }
    if (opt === "Show me pricing" || opt === "How much does a website cost?" || opt === "How much does it cost?" || opt === "What are the tiers?" || opt === "Tell me about pricing" || opt === "Actually, tell me about pricing" || opt === "I'm curious about pricing") { addBot("pricing"); return; }
    if (opt === "Just browsing") { addBot("browse"); return; }
    if (opt === "How long does it take?") { addBot("timeline"); return; }
    if (opt === "What makes you different?") { addBot("different"); return; }
    if (opt === "What do you need from me?") { addBot("needs"); return; }
    if (opt === "Starter sounds right") { addBot("starterPick"); return; }
    if (opt === "Business sounds right") { addBot("businessPick"); return; }
    if (opt === "Pro sounds right") { addBot("proPick"); return; }
    if (opt === "Tell me about automated reminders") { addBot("reminders"); return; }
    if (opt === "Tell me about AI voice") { addBot("aiVoice"); return; }
    if (opt === "What else is included?") { addBot("included"); return; }
    if (opt === "All good — thanks!" || opt === "Not sure yet" || opt === "Service business" || opt === "Restaurant or food" || opt === "Retail or shop" || opt === "Something else") { addBot("softClose"); return; }
    if (opt === "Tell me about pricing first") { addBot("pricing"); return; }
    if (opt === "What are the tiers?") { addBot("pricing"); return; }
    var intent = detectIntent(opt);
    if (intent) { addBot(intent); return; }
    addBot("browse");
  }

  function handleSend() {
    var val = input.trim();
    if (!val) return;
    setInput("");
    if (awaitingInput) {
      setMessages(function(prev) { return prev.concat([{ from:"user", text:val }]); });
      setAwaitingInput(null);
      addBot("contactSaved");
      return;
    }
    var intent = detectIntent(val);
    setMessages(function(prev) { return prev.concat([{ from:"user", text:val }]); });
    if (intent) { addBot(intent); return; }
    addBot("browse");
  }

  function handleKey(e) { if (e.key === "Enter") handleSend(); }

  var chatW = 340;
  return (
    <div style={{ position:"fixed", bottom:24, right:20, zIndex:9999 }}>
      {!open && (
        <button onClick={function() { setOpen(true); }} style={{ width:62, height:62, borderRadius:"50%", background:"none", border:"none", cursor:"pointer", padding:0, position:"relative", filter:"drop-shadow(0 4px 16px #1e90ff55)" }}>
          <img src={AI_CHAT_LOGO} alt="Chat" style={{ width:62, height:62, borderRadius:"50%", objectFit:"cover", display:"block" }} />
          {unread > 0 && <span style={{ position:"absolute", top:0, right:0, background:"#ff3b3b", color:"#fff", borderRadius:"50%", width:20, height:20, fontSize:12, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center" }}>{unread}</span>}
        </button>
      )}
      {open && (
        <div style={{ width:chatW, maxWidth:"calc(100vw - 32px)", background:"#0d1117", border:"1px solid #1e90ff33", borderRadius:20, boxShadow:"0 8px 40px #000a", display:"flex", flexDirection:"column", overflow:"hidden" }}>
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
            <input value={input} onChange={function(e) { setInput(e.target.value); }} onKeyDown={handleKey} placeholder={awaitingInput ? awaitingInput.placeholder : "Ask anything..."} style={{ flex:1, background:"#111827", border:"1px solid #1e90ff33", borderRadius:10, padding:"10px 13px", color:"#e0eaff", fontSize:14, outline:"none" }} />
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

export default function Services() {
  const [socialLinks, setSocialLinks] = useState([]);
  useEffect(function() {
    document.title = "Pricing & Services — NorthernsPrints";
    var meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = "Simple, transparent website pricing for South Milwaukee businesses. Starter from $199, Business, Pro, and Pro + Voice plans available.";
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) { ogTitle = document.createElement('meta'); ogTitle.setAttribute('property','og:title'); document.head.appendChild(ogTitle); }
    ogTitle.content = "Pricing & Services — NorthernsPrints";
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (!ogDesc) { ogDesc = document.createElement('meta'); ogDesc.setAttribute('property','og:description'); document.head.appendChild(ogDesc); }
    ogDesc.content = "NorthernsPrints website design plans starting at $199. Booking, payments, AI chat, and AI voice included in higher tiers.";
  }, []);
  useEffect(() => {
    ClientSocials.list().then(data => {
      if (data && data.length > 0) { const rec = data[0]; setSocialLinks(SOCIAL_FIELDS.map(f => ({ ...f, href: rec[f.key] || "" }))); }
      else { setSocialLinks(SOCIAL_FIELDS.map(f => ({ ...f, href: "" }))); }
    }).catch(() => setSocialLinks(SOCIAL_FIELDS.map(f => ({ ...f, href: "" }))));
  }, []);

  return (
    <div style={{ background:"#080810", color:"#fff", minHeight:"100vh", fontFamily:"system-ui,sans-serif" }}>
      <Header />
      <div style={{ height:64 }} />

      <section style={{ padding:"80px 24px 40px", textAlign:"center", maxWidth:700, margin:"0 auto" }}>
        <div style={{ display:"inline-block", background:"#1e90ff22", border:"1px solid #1e90ff44", borderRadius:999, padding:"6px 18px", fontSize:13, color:"#1e90ff", fontWeight:700, letterSpacing:1.5, marginBottom:24 }}>PRICING & SERVICES</div>
        <h1 style={{ fontSize:"clamp(28px,6vw,50px)", fontWeight:900, lineHeight:1.2, margin:"0 0 20px" }}>Simple, Transparent Pricing</h1>
        <p style={{ fontSize:"clamp(15px,3vw,18px)", color:"#8899bb", lineHeight:1.7 }}>No hidden fees. No long-term contracts. Just results.</p>
      </section>

      <section style={{ padding:"20px 20px 60px", maxWidth:960, margin:"0 auto", display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(320px, 1fr))", gap:24 }}>
        {TIERS.map(tier => (
          <div key={tier.name} style={{ background: tier.elite ? "linear-gradient(135deg,#1a0d3c,#0f0f1a)" : tier.popular ? "linear-gradient(135deg,#0d1f3c,#0f0f1a)" : "#0f0f1a", border: tier.elite ? "2px solid #7b2fff" : tier.popular ? "2px solid #1e90ff" : "1px solid #1e90ff22", borderRadius:20, padding:"28px 24px", position:"relative" }}>
            {tier.popular && <div style={{ position:"absolute", top:-14, left:"50%", transform:"translateX(-50%)", background:"linear-gradient(135deg,#1e90ff,#7b2fff)", borderRadius:999, padding:"4px 18px", fontSize:12, fontWeight:800, color:"#fff", letterSpacing:1.5 }}>MOST POPULAR</div>}
            {tier.elite && <div style={{ position:"absolute", top:-14, left:"50%", transform:"translateX(-50%)", background:"linear-gradient(135deg,#7b2fff,#ff6b9d)", borderRadius:999, padding:"4px 18px", fontSize:12, fontWeight:800, color:"#fff", letterSpacing:1.5 }}>FULL PACKAGE</div>}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
              <div>

                <div style={{ fontWeight:900, fontSize:22, marginTop:4 }}>{tier.name}</div>
                <div style={{ color:"#6677aa", fontSize:14, marginTop:4 }}>{tier.desc}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontWeight:900, fontSize:28, color: tier.elite ? "#a855f7" : "#1e90ff" }}>{tier.price}</div>
                <div style={{ color:"#6677aa", fontSize:14 }}>+ {tier.monthly}</div>
              </div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:20 }}>
              {tier.features.map(f => (
                <div key={f} style={{ display:"flex", alignItems:"center", gap:10, color:"#c0d8ff", fontSize:15 }}>
                  <span style={{ color: tier.elite ? "#a855f7" : "#1e90ff", fontWeight:900, fontSize:16 }}>✓</span>{f}
                </div>
              ))}
            </div>
            <button onClick={() => window.location.href="/Book"} style={{ width:"100%", background: tier.elite ? "linear-gradient(135deg,#7b2fff,#ff6b9d)" : tier.popular ? "linear-gradient(135deg,#1e90ff,#7b2fff)" : "transparent", color: (tier.popular||tier.elite) ? "#fff" : "#1e90ff", border: (tier.popular||tier.elite) ? "none" : "2px solid #1e90ff44", borderRadius:10, padding:"14px", fontWeight:700, fontSize:16, cursor:"pointer" }}>
              Get Started — Free Consultation
            </button>
            <button onClick={() => window.location.href="/Pay"} style={{ width:"100%", marginTop:10, background:"transparent", color:"#22c55e", border:"2px solid #22c55e44", borderRadius:10, padding:"12px", fontWeight:700, fontSize:15, cursor:"pointer" }}>
              💳 Pay Setup Fee Now
            </button>
          </div>
        ))}
      </section>

      <section style={{ padding:"20px 20px 60px", maxWidth:900, margin:"0 auto" }}>
        <h2 style={{ textAlign:"center", fontSize:"clamp(22px,5vw,34px)", fontWeight:900, marginBottom:8 }}>Add-Ons</h2>
        <p style={{ textAlign:"center", color:"#6677aa", fontSize:15, marginBottom:32 }}>Stack any of these onto any plan — pay only for what you need.</p>
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

          <div style={{ background:"#071a07", border:"1px solid #22c55e44", borderRadius:16, padding:"24px 20px" }}>
            <div style={{ fontWeight:800, fontSize:18, marginBottom:4 }}>🔗 Social Links <span style={{ color:"#6677aa", fontSize:13, fontWeight:400 }}>(website only — no account creation)</span></div>
            <div style={{ display:"flex", flexDirection:"column", gap:8, marginTop:12 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", background:"#0d2a0d", borderRadius:10, padding:"12px 16px" }}>
                <div style={{ color:"#c0ffc0", fontSize:14 }}>✅ Social links added <strong>during</strong> initial build</div>
                <div style={{ color:"#22c55e", fontWeight:900, fontSize:16, whiteSpace:"nowrap", marginLeft:12 }}>$50 flat</div>
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", background:"#0d2a0d", borderRadius:10, padding:"12px 16px" }}>
                <div style={{ color:"#c0ffc0", fontSize:14 }}>✅ Social links added <strong>after</strong> initial build</div>
                <div style={{ color:"#22c55e", fontWeight:900, fontSize:16, whiteSpace:"nowrap", marginLeft:12 }}>$15 / platform</div>
              </div>
            </div>
          </div>

          <div style={{ background:"#071a07", border:"1px solid #22c55e44", borderRadius:16, padding:"24px 20px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
              <div style={{ fontWeight:800, fontSize:18 }}>📧 Email Creation</div>
              <div style={{ color:"#22c55e", fontWeight:900, fontSize:18 }}>$30</div>
            </div>
            <div style={{ color:"#6677aa", fontSize:14, lineHeight:1.7 }}>We create a professional business email for you. Can be added to any plan. Required for social media creation and reputation management.</div>
          </div>

          <div style={{ background:"#071a07", border:"1px solid #22c55e44", borderRadius:16, padding:"24px 20px" }}>
            <div style={{ fontWeight:800, fontSize:18, marginBottom:4 }}>📱 Social Media Creation <span style={{ color:"#6677aa", fontSize:13, fontWeight:400 }}>(full setup from scratch)</span></div>
            <div style={{ color:"#6677aa", fontSize:14, lineHeight:1.7, marginBottom:12 }}>We create your accounts, post your photos, and link everything to your website.</div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              <div style={{ background:"#0d2a0d", borderRadius:10, padding:"14px 16px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ color:"#c0ffc0", fontWeight:700, fontSize:15 }}>✅ Social Starter Pack</div>
                  <div style={{ color:"#22c55e", fontWeight:900, fontSize:16, whiteSpace:"nowrap", marginLeft:12 }}>$180</div>
                </div>
                <div style={{ color:"#6677aa", fontSize:13, marginTop:6, lineHeight:1.6 }}>Business email + 2 social media accounts created + photos posted + all linked to your website. <span style={{ color:"#22c55e" }}>(Saves $10 vs. buying separately)</span></div>
              </div>
              <div style={{ background:"#0d2a0d", borderRadius:10, padding:"14px 16px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ color:"#c0ffc0", fontWeight:700, fontSize:15 }}>✅ Each additional social media after Starter Pack</div>
                  <div style={{ color:"#22c55e", fontWeight:900, fontSize:16, whiteSpace:"nowrap", marginLeft:12 }}>$79.99</div>
                </div>
                <div style={{ color:"#6677aa", fontSize:13, marginTop:6, lineHeight:1.6 }}>Account created, photos posted, link added to your website.</div>
              </div>
            </div>
          </div>

          <div style={{ background:"#071a07", border:"1px solid #22c55e44", borderRadius:16, padding:"24px 20px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
              <div style={{ fontWeight:800, fontSize:18 }}>⭐ Reputation Management</div>
              <div style={{ color:"#22c55e", fontWeight:900, fontSize:18 }}>$100/mo</div>
            </div>
            <div style={{ color:"#6677aa", fontSize:14, lineHeight:1.7 }}>Automatic review monitoring across Google, Yelp, and Facebook. Positive reviews get responses. Negative reviews trigger urgent alerts with drafted responses for your approval. Monthly report included.</div>
            <div style={{ marginTop:10, background:"#0d2a0d", borderRadius:8, padding:"10px 14px", color:"#c0ffc0", fontSize:13 }}>📧 Requires a business email. Add Email Creation ($30) if not already set up.</div>
          </div>

          <div style={{ background:"#071a07", border:"1px solid #22c55e44", borderRadius:16, padding:"24px 20px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
              <div style={{ fontWeight:800, fontSize:18 }}>✏️ Content Updates</div>
              <div style={{ color:"#22c55e", fontWeight:900, fontSize:18 }}>$50–$75</div>
            </div>
            <div style={{ color:"#6677aa", fontSize:14, lineHeight:1.7 }}>Need to update text, photos, hours, or anything on your site after it's live? We handle it fast. Price depends on scope.</div>
          </div>

        </div>
      </section>
        <p style={{ color:"#8899bb", fontSize:17, marginBottom:32 }}>Book a free call — we'll tell you exactly what you need.</p>
        <button onClick={() => window.location.href="/Book"} style={{ background:"linear-gradient(135deg,#1e90ff,#7b2fff)", color:"#fff", border:"none", borderRadius:14, padding:"18px 48px", fontWeight:800, fontSize:18, cursor:"pointer" }}>Book Free Consultation</button>
      </section>

      <footer style={{ borderTop:"1px solid #1e90ff22", padding:"40px 20px", display:"flex", flexDirection:"column", alignItems:"center", gap:20 }}>
        <div style={{ display:"flex", gap:24, flexWrap:"wrap", justifyContent:"center" }}>
          {[["Home","/"],["Services","/Services"],["About","/About"],["Contact","/Contact"],["Book","/Book"]].map(function(item) {
            return <button key={item[0]} onClick={function() { window.location.href = item[1]; }} style={{ background:"none", border:"none", color:"#6677aa", fontSize:14, cursor:"pointer", padding:"4px 0" }}>{item[0]}</button>;
          })}
        </div>
        {socialLinks.filter(s => s.href).length > 0 && (
          <div style={{ display:"flex", gap:16, flexWrap:"wrap", justifyContent:"center" }}>
            {socialLinks.filter(s => s.href).map(s => (
              <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" style={{ fontSize:22 }}>{s.icon}</a>
            ))}
          </div>
        )}
        <div style={{ color:"#334466", fontSize:13, textAlign:"center" }}>
          © {new Date().getFullYear()} NorthernsPrints — South Milwaukee, WI<br />
          <span style={{ fontSize:12 }}>We don't print paper. We print your presence online.</span>
        </div>
      </footer>

      <AIChat />
    </div>
  );
}
