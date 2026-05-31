import React, { useState, useEffect, useRef } from "react";
import { ClientSocials } from "@/api/entities";

const LOGO_URL = "https://media.base44.com/images/public/69d7ffc6677533fb2021a7d7/f6ebda50e_crop.png"; // SITE_LOGO_LOCKED // SITE_LOGO_UNLOCKED — Mr. Northern recropping 2026-04-18
const AI_CHAT_LOGO = "https://media.base44.com/images/public/69d7ffc6677533fb2021a7d7/41a5b0d16_cropped_logo2.png"; // AI_CHAT_LOGO_LOCKED — do not change

const SOCIAL_FIELDS = [
  { key: "facebook", label: "Facebook", icon: "📘" },
  { key: "instagram", label: "Instagram", icon: "📸" },
  { key: "tiktok", label: "TikTok", icon: "🎵" },
  { key: "google_review", label: "Google Review", icon: "⭐" },
  { key: "youtube", label: "YouTube", icon: "▶️" },
  { key: "twitter", label: "X / Twitter", icon: "🐦" },
  { key: "linkedin", label: "LinkedIn", icon: "💼" },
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
  greeting: {
    msg: "Hey! I'm the NorthernsPrints assistant. What brings you here today?",
    options: ["I'm curious about pricing", "I want to book a consultation", "Just browsing"]
  },
  pricing: {
    msg: "Here is how we price it:\n\nStarter — $199 + $25/mo\n3-page site, contact form, basic SEO\n\nBusiness — $399 + $40/mo\nBooking, payments, automated reminders\n\nPro — $599 + $75/mo\nAI chat, priority support, quarterly updates\n\nPro + Voice — $699 + $99/mo\nEverything in Pro + AI answers your phone 24/7\n\nMost local businesses go with Business or Pro.",
    options: ["Starter sounds right", "Business sounds right", "Pro sounds right", "Not sure yet"]
  },
  timeline: {
    msg: "Most sites are live in 5 to 7 business days after your consultation. Pro builds take 10 to 14 days.\n\nWe move fast once we have your info.",
    options: ["What do you need from me?", "How much does it cost?", "Book a call"]
  },
  different: {
    msg: "Most web designers hand you a site and disappear.\n\nWe build the whole system — booking, payments, AI chat 24/7, AI voice after hours, automated reminders.\n\nCompetitors charge $599 plus and give you none of that.\n\nAlso we are local. South Milwaukee. You can actually reach us.",
    options: ["Show me pricing", "Book a consultation", "What do you need from me?"]
  },
  needs: {
    msg: "Not much from you:\n\nBusiness name and what you do\nLogo (we can make one if needed)\nAny photos you want on the site\nYour contact info\n\nWe handle everything else.",
    options: ["That sounds easy — book a call", "How much does it cost?", "How long does it take?"]
  },
  whoYouServe: {
    msg: "Any local service business — salons, contractors, cleaners, food spots, tutors, mechanics, freelancers, real estate agents...\n\nWhat kind of business are you running?",
    options: ["Service business", "Restaurant or food", "Retail or shop", "Something else"]
  },
  book: {
    msg: "Consultations are free, 30 minutes, zero pressure.\n\nWe will talk about your business, what you need, and the best setup. No commitment required.",
    options: ["Take me to booking", "Tell me about pricing first", "What do you need from me?"]
  },
  payment: {
    msg: "You put down the one-time setup fee to kick things off. Monthly hosting starts once your site is live.\n\nWe accept card, PayPal, and more.",
    options: ["Book a consultation", "What are the tiers?"]
  },
  starterPick: {
    msg: "Solid choice. Clean, professional, everything you need to get found online.\n\nWant to lock it in with a free consultation?",
    options: ["Book a consultation", "What do you need from me?", "How long does it take?"]
  },
  businessPick: {
    msg: "Most popular for a reason. The automation alone saves owners hours every week.\n\nReady to move forward?",
    options: ["Book a consultation", "What do you need from me?", "Tell me about automated reminders"]
  },
  proPick: {
    msg: "The full package. AI handles your site AND your calls 24/7. You just run your business.",
    options: ["Book a consultation", "What do you need from me?", "Tell me about AI voice"]
  },
  reminders: {
    msg: "When a client books, they automatically get:\n\nA confirmation right away\nA reminder 24 hours before\nA reminder 1 minute before\n\nAll via text and email. Zero effort on your end.",
    options: ["Book a consultation", "Show me pricing", "What else is included?"]
  },
  aiVoice: {
    msg: "When someone calls after hours, AI answers — collects their name, what they need, and helps them book.\n\nYou wake up with leads waiting, not missed calls.",
    options: ["Book a consultation", "Show me pricing"]
  },
  included: {
    msg: "Depending on your tier:\n\nMobile-friendly design\nContact form and booking system\nPayment collection\nAI chat and AI voice\nQuarterly site updates (Pro)\nReputation monitoring (add-on)",
    options: ["Book a consultation", "Show me pricing"]
  },
  greeting: {
    msg: "Hey! Good to see you. What is on your mind?",
    options: ["How much does a website cost?", "How long does it take?", "What makes you different?", "Ready to book"]
  },
  thanks: {
    msg: "Happy to help. Consultations are always free — no pressure, just straight talk.\n\nAnything else?",
    options: ["Book a consultation", "Tell me about pricing", "What do you need from me?"]
  },
  browse: {
    msg: "No pressure — take your time. Most people visiting are usually wondering one of these things:",
    options: ["How much does a website cost?", "What makes you different?", "How long does it take?", "What do you need from me?"]
  },
  collectPhone: {
    msg: "Drop your number below and the NorthernsPrints team will text you shortly.",
    options: [], isInput: true, inputType: "phone", placeholder: "Your phone number"
  },
  collectEmail: {
    msg: "Drop your email and we will follow up shortly.",
    options: [], isInput: true, inputType: "email", placeholder: "Your email address"
  },
  contactSaved: {
    msg: "Got it! The NorthernsPrints team will reach out to you shortly.\n\nAnything else I can help with?",
    options: ["Show me pricing", "Book a consultation", "All good — thanks!"]
  },
  softClose: {
    msg: "No worries at all. I am right here when you are ready. Consultations are always free.",
    options: ["Actually, tell me about pricing", "Book a consultation"]
  }
};

function TypingDots() {
  return (
    <div style={{ display:"flex", gap:5, padding:"12px 16px", background:"#111827", border:"1px solid #1e90ff22", borderRadius:"4px 16px 16px 16px", width:"fit-content", alignItems:"center" }}>
      {[0,1,2].map(function(i) {
        return (
          <span key={i} style={{ width:7, height:7, borderRadius:"50%", background:"#1e90ff", display:"inline-block", animation:"npbounce 1.2s infinite", animationDelay:(i*0.2)+"s" }} />
        );
      })}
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
      setMessages(function(prev) { return prev.concat([{ from:"bot", text:flow.msg, options:flow.options || [], isInput:flow.isInput, inputType:flow.inputType, placeholder:flow.placeholder }]); });
      if (flowKey === "pricing") setSawPricing(true);
      if (flow.isInput) setAwaitingInput({ type: flow.inputType, placeholder: flow.placeholder });
      else setAwaitingInput(null);
      if (!open) setUnread(function(u) { return u+1; });
    }, delay);
  }

  useEffect(function() {
    if (open && messages.length === 0) {
      setUnread(0);
      setTimeout(function() { addBot("greeting", 500); }, 200);
    }
    if (open) setUnread(0);
  }, [open]);

  useEffect(function() {
    if (lastBotRef.current && chatBodyRef.current) {
      setTimeout(function() {
        if (lastBotRef.current && chatBodyRef.current) {
          chatBodyRef.current.scrollTop = lastBotRef.current.offsetTop - 20;
        }
      }, 60);
    }
  }, [messages, typing]);

  function handleOption(opt) {
    setMessages(function(prev) { return prev.concat([{ from:"user", text:opt }]); });

    if (opt === "Take me to booking" || opt === "Book a consultation" || opt === "I want to book a consultation" || opt === "Ready to book" || opt === "Book a call" || opt === "That sounds easy — book a call") {
      window.location.href = "/Book"; return;
    }
    if (opt === "Show me pricing" || opt === "How much does a website cost?" || opt === "How much does it cost?" || opt === "What are the tiers?" || opt === "Tell me about pricing" || opt === "Actually, tell me about pricing" || opt === "I'm curious about pricing") {
      addBot(sawPricing ? "pricing" : "pricing"); return;
    }
    if (opt === "Just browsing") { addBot("browse"); return; }
    if (opt === "How long does it take?") { addBot("timeline"); return; }
    if (opt === "What makes you different?") { addBot("different"); return; }
    if (opt === "What do you need from me?") { addBot("needs"); return; }
    if (opt === "Starter sounds right") { addBot("starterPick"); return; }
    if (opt === "Business sounds right") { addBot("businessPick"); return; }
    if (opt === "Pro sounds right") { addBot("proPick"); return; }
    if (opt === "Not sure yet") { addBot("pricing"); return; }
    if (opt === "Tell me about automated reminders") { addBot("reminders"); return; }
    if (opt === "Tell me about AI voice") { addBot("aiVoice"); return; }
    if (opt === "What else is included?") { addBot("included"); return; }
    if (opt === "Service business" || opt === "Restaurant or food" || opt === "Retail or shop" || opt === "Something else") { addBot("book"); return; }
    if (opt === "Text my number") { addBot("collectPhone"); return; }
    if (opt === "Email me") { addBot("collectEmail"); return; }
    if (opt === "All good — thanks!" || opt === "No thanks") { addBot("softClose"); return; }
    if (opt === "Tell me about pricing first") { addBot("pricing"); return; }
    if (opt === "Ready to book") { window.location.href = "/Book"; return; }

    var intent = detectIntent(opt);
    if (intent === "book") { window.location.href = "/Book"; return; }
    if (FLOWS[intent]) { addBot(intent); return; }

    addBot("browse");
  }

  function handleSend() {
    var text = input.trim();
    if (!text) return;
    setMessages(function(prev) { return prev.concat([{ from:"user", text:text }]); });
    setInput("");

    if (awaitingInput) {
      setAwaitingInput(null);
      setMessages(function(prev) { return prev.concat([{ from:"bot", text:"Got it! The NorthernsPrints team will reach out to you shortly.", options:["Show me pricing","Book a consultation"] }]); });
      return;
    }

    var intent = detectIntent(text);
    if (intent === "book") { window.location.href = "/Book"; return; }
    if (FLOWS[intent]) { addBot(intent); return; }
    addBot("browse");
  }

  function handleKey(e) {
    if (e.key === "Enter") { e.preventDefault(); handleSend(); }
  }

  return (
    <div style={{ position:"fixed", bottom:24, right:20, zIndex:9999 }}>
      <button
        onClick={function() { setOpen(function(o) { return !o; }); }}
        style={{ position:"relative", width:62, height:62, borderRadius:"50%", background:"none", border:"none", cursor:"pointer", padding:0, filter:"drop-shadow(0 4px 16px #1e90ff55)" }}
      >
        {open
          ? <span style={{ color:"#fff", fontSize:20, fontWeight:900 }}>X</span>
          : <img src={AI_CHAT_LOGO} alt="Chat" style={{ width:62, height:62, borderRadius:"50%", objectFit:"cover", display:"block" }} />
        }
        {!open && unread > 0 && (
          <div style={{ position:"absolute", top:0, right:0, width:18, height:18, borderRadius:"50%", background:"#ff4466", color:"#fff", fontSize:11, fontWeight:900, display:"flex", alignItems:"center", justifyContent:"center" }}>{unread}</div>
        )}
      </button>

      {open && (
        <div style={{ position:"absolute", bottom:100, right:0, width:"min(370px,93vw)", background:"#0a0a14", border:"1px solid #1e90ff44", borderRadius:20, display:"flex", flexDirection:"column", maxHeight:"72vh", boxShadow:"0 8px 40px #000c" }}>

          <div style={{ padding:"14px 18px", borderBottom:"1px solid #1e90ff22", display:"flex", alignItems:"center", gap:12, background:"#0d0d1a", borderRadius:"20px 20px 0 0" }}>
            <img src={AI_CHAT_LOGO} alt="NP" style={{ width:36, height:36, borderRadius:"50%", objectFit:"cover" }} />
            <div>
              <div style={{ fontWeight:800, fontSize:14, color:"#e0eaff" }}>NorthernsPrints</div>
              <div style={{ fontSize:11, color:"#00cc66", display:"flex", alignItems:"center", gap:4 }}>
                <span style={{ width:7, height:7, borderRadius:"50%", background:"#00cc66", display:"inline-block" }} />
                Online now
              </div>
            </div>
            <button onClick={function() { setOpen(false); }} style={{ marginLeft:"auto", background:"none", border:"none", color:"#6677aa", fontSize:20, cursor:"pointer" }}>X</button>
          </div>

          <div ref={chatBodyRef} style={{ flex:1, overflowY:"auto", padding:"16px 12px", display:"flex", flexDirection:"column", gap:12 }}>
            {messages.map(function(m, i) {
              return (
                <div key={i} ref={i === lastBotIndex ? lastBotRef : null}>
                  {m.from === "bot" ? (
                    <div style={{ display:"flex", gap:8, alignItems:"flex-start" }}>
                      <img src={AI_CHAT_LOGO} alt="" style={{ width:24, height:24, objectFit:"contain", marginTop:4, flexShrink:0 }} />
                      <div style={{ flex:1 }}>
                        <div style={{ background:"#111827", border:"1px solid #1e90ff22", borderRadius:"4px 16px 16px 16px", padding:"11px 14px", color:"#e0eaff", fontSize:14, lineHeight:1.65, whiteSpace:"pre-line", maxWidth:"88%" }}>{m.text}</div>
                        {m.options && m.options.length > 0 && (
                          <div style={{ marginTop:8, display:"flex", flexDirection:"column", gap:6 }}>
                            {m.options.map(function(opt, j) {
                              return (
                                <button key={j} onClick={function() { handleOption(opt); }} style={{ background:"#0f1624", border:"1px solid #1e90ff44", borderRadius:10, padding:"9px 13px", color:"#7ab8ff", fontSize:13, cursor:"pointer", textAlign:"left" }}>{opt}</button>
                              );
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
            <input
              value={input}
              onChange={function(e) { setInput(e.target.value); }}
              onKeyDown={handleKey}
              placeholder={awaitingInput ? awaitingInput.placeholder : "Ask anything..."}
              style={{ flex:1, background:"#111827", border:"1px solid #1e90ff33", borderRadius:10, padding:"10px 13px", color:"#e0eaff", fontSize:14, outline:"none" }}
            />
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

export default function Home() {
  var [socialLinks, setSocialLinks] = useState([]);

  useEffect(function() {
    document.title = "NorthernsPrints — Website Design in South Milwaukee, WI";
    var meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = "We build fast, automated websites for local businesses in South Milwaukee, WI. Booking, payments, AI chat, and AI voice included. Starter plans from $199.";
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) { ogTitle = document.createElement('meta'); ogTitle.setAttribute('property','og:title'); document.head.appendChild(ogTitle); }
    ogTitle.content = "NorthernsPrints — Website Design in South Milwaukee, WI";
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (!ogDesc) { ogDesc = document.createElement('meta'); ogDesc.setAttribute('property','og:description'); document.head.appendChild(ogDesc); }
    ogDesc.content = "Local website design for South Milwaukee businesses. Automated booking, payments, AI chat, and more.";
  }, []);

  useEffect(function() {
    ClientSocials.list().then(function(data) {
      if (data && data.length > 0) {
        var rec = data[0];
        setSocialLinks(SOCIAL_FIELDS.map(function(f) { return Object.assign({}, f, { href: rec[f.key] || "" }); }));
      } else {
        setSocialLinks(SOCIAL_FIELDS.map(function(f) { return Object.assign({}, f, { href: "" }); }));
      }
    }).catch(function() {
      setSocialLinks(SOCIAL_FIELDS.map(function(f) { return Object.assign({}, f, { href: "" }); }));
    });
  }, []);

  return (
    <div style={{ background:"#080810", color:"#fff", minHeight:"100vh", fontFamily:"system-ui,sans-serif" }}>
      <Header />
      <div style={{ height:64 }} />

      <section style={{ padding:"80px 24px 60px", textAlign:"center", maxWidth:800, margin:"0 auto" }}>
        <div style={{ display:"inline-block", background:"#1e90ff22", border:"1px solid #1e90ff44", borderRadius:999, padding:"6px 18px", fontSize:13, color:"#1e90ff", fontWeight:700, letterSpacing:1.5, marginBottom:24 }}>SOUTH MILWAUKEE, WI</div>
        <h1 style={{ fontSize:"clamp(32px,7vw,60px)", fontWeight:900, lineHeight:1.15, margin:"0 0 24px" }}>
          We Don't Print Paper.<br />
          <span style={{ background:"linear-gradient(135deg,#1e90ff,#7b2fff)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>We Print Your Presence.</span>
        </h1>
        <p style={{ fontSize:"clamp(16px,3vw,20px)", color:"#8899bb", lineHeight:1.7, marginBottom:40 }}>
          Professional websites built for local businesses — with booking, payments, AI chat, and automated reminders included.
        </p>
        <div style={{ display:"flex", gap:16, justifyContent:"center", flexWrap:"wrap" }}>
          <button onClick={function() { window.location.href="/Book"; }} style={{ background:"linear-gradient(135deg,#1e90ff,#7b2fff)", color:"#fff", border:"none", borderRadius:12, padding:"16px 36px", fontWeight:800, fontSize:17, cursor:"pointer" }}>Book Free Consultation</button>
          <button onClick={function() { window.location.href="/Services"; }} style={{ background:"transparent", color:"#1e90ff", border:"2px solid #1e90ff44", borderRadius:12, padding:"16px 36px", fontWeight:800, fontSize:17, cursor:"pointer" }}>See Pricing</button>
        </div>
      </section>

      <section style={{ padding:"60px 24px", maxWidth:900, margin:"0 auto" }}>
        <h2 style={{ textAlign:"center", fontSize:"clamp(24px,5vw,38px)", fontWeight:900, marginBottom:40 }}>Everything Your Business Needs</h2>
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          {[
            { icon:"🤖", title:"AI Chat + AI Voice", desc:"AI answers questions on your site 24/7. AI voice handles calls after hours. Never miss a lead." },
            { icon:"📅", title:"Automated Booking", desc:"Clients book online. They get confirmation, 24-hour reminder, and a 1-minute heads-up. All automatic." },
            { icon:"💳", title:"Payments Built In", desc:"Accept payments directly from your site. No redirects, no confusion." },
            { icon:"⭐", title:"Reputation Management", desc:"We monitor Google, Yelp, and Facebook reviews. Bad ones trigger urgent alerts with AI drafted responses." },
          ].map(function(f) {
            return (
              <div key={f.title} style={{ background:"#0f0f1a", border:"1px solid #1e90ff22", borderRadius:16, padding:"24px 20px", display:"flex", gap:16, alignItems:"flex-start" }}>
                <span style={{ fontSize:34, minWidth:42 }}>{f.icon}</span>
                <div>
                  <div style={{ fontWeight:800, fontSize:17, marginBottom:6 }}>{f.title}</div>
                  <div style={{ color:"#6677aa", fontSize:15, lineHeight:1.7 }}>{f.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section style={{ padding:"60px 24px", textAlign:"center" }}>
        <h2 style={{ fontSize:"clamp(24px,5vw,38px)", fontWeight:900, marginBottom:16 }}>Ready to Get Online?</h2>
        <p style={{ color:"#8899bb", fontSize:17, marginBottom:32 }}>Book a free 30-minute consultation. No pressure, no commitment.</p>
        <button onClick={function() { window.location.href="/Book"; }} style={{ background:"linear-gradient(135deg,#1e90ff,#7b2fff)", color:"#fff", border:"none", borderRadius:12, padding:"18px 48px", fontWeight:800, fontSize:18, cursor:"pointer" }}>Book Now — It's Free</button>
      </section>

      <footer style={{ borderTop:"1px solid #1e90ff22", padding:"40px 20px", display:"flex", flexDirection:"column", alignItems:"center", gap:20 }}>
        <div style={{ display:"flex", gap:24, flexWrap:"wrap", justifyContent:"center" }}>
          {[["Home","/"],["Services","/Services"],["About","/About"],["Contact","/Contact"],["Book","/Book"]].map(function(item) {
            return (
              <button key={item[0]} onClick={function() { window.location.href=item[1]; }} style={{ background:"none", border:"none", color:"#6677aa", fontSize:15, cursor:"pointer" }}>{item[0]}</button>
            );
          })}
        </div>
        {socialLinks.filter(function(s) { return s.href; }).length > 0 && (
          <div style={{ display:"flex", gap:18 }}>
            {socialLinks.filter(function(s) { return s.href; }).map(function(s) {
              return (
                <a key={s.key} href={s.href} target="_blank" rel="noreferrer" title={s.label} style={{ fontSize:24, textDecoration:"none" }}>{s.icon}</a>
              );
            })}
          </div>
        )}
        <div style={{ color:"#334466", fontSize:13 }}>2026 NorthernsPrints. All rights reserved. South Milwaukee, WI.</div>
      </footer>

      <AIChat />
    </div>
  );
}

