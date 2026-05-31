import React, { useState, useEffect, useRef } from "react";
import { SavedLogo } from "@/api/entities";

const SITE_LOGO = "https://media.base44.com/images/public/69d7ffc6677533fb2021a7d7/f6ebda50e_crop.png";
const CHAT_LOGO = "https://media.base44.com/images/public/69d7ffc6677533fb2021a7d7/41a5b0d16_cropped_logo2.png";

const GRADIENTS = [
  { name: "Ocean Blue", a: "#1e90ff", b: "#7b2fff" },
  { name: "Fire", a: "#ff6a00", b: "#ee0979" },
  { name: "Emerald", a: "#00c853", b: "#00796b" },
  { name: "Gold", a: "#f7971e", b: "#ffd200" },
  { name: "Rose", a: "#f953c6", b: "#b91d73" },
  { name: "Midnight", a: "#232526", b: "#414345" },
  { name: "Arctic", a: "#00c6ff", b: "#0072ff" },
  { name: "Lava", a: "#ff4e50", b: "#f9d423" },
  { name: "Violet", a: "#8e2de2", b: "#4a00e0" },
  { name: "Mint", a: "#00b09b", b: "#96c93d" },
  { name: "Candy", a: "#f857a6", b: "#ff5858" },
  { name: "Slate", a: "#3a7bd5", b: "#3a6073" },
];

function SliderRow({ label, value, min, max, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
      <div style={{ width: 55, fontSize: 12, color: "#7ab8ff", flexShrink: 0 }}>{label}</div>
      <input
        type="range" min={min} max={max} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ flex: 1, accentColor: "#1e90ff", cursor: "pointer" }}
      />
      <div style={{ width: 36, fontSize: 12, color: "#aac", textAlign: "right", flexShrink: 0 }}>{value}px</div>
    </div>
  );
}

// ─── CROP TOOL ───────────────────────────────────────────────────────────────
function CropTool({ imageUrl, label, onSaved }) {
  const imgRef = useRef(null);
  const previewRef = useRef(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgRect, setImgRect] = useState({ w: 1, h: 1 });
  const [box, setBox] = useState({ x: 10, y: 10, w: 160, h: 80 });
  const [dragging, setDragging] = useState(null);
  const [top, setTop] = useState(0);
  const [bottom, setBottom] = useState(0);
  const [left, setLeft] = useState(0);
  const [right, setRight] = useState(0);
  const [useSliders, setUseSliders] = useState(false);
  const [status, setStatus] = useState("");
  const [resultUrl, setResultUrl] = useState("");

  useEffect(() => { setImgLoaded(false); setResultUrl(""); setStatus(""); setTop(0); setBottom(0); setLeft(0); setRight(0); }, [imageUrl]);

  function onImgLoad() {
    const img = imgRef.current;
    if (!img) return;
    const r = img.getBoundingClientRect();
    setImgRect({ w: r.width, h: r.height });
    setBox({ x: 10, y: 10, w: Math.round(r.width * 0.75), h: Math.round(r.height * 0.75) });
    setImgLoaded(true);
  }

  useEffect(() => {
    function update() {
      if (!imgRef.current) return;
      const r = imgRef.current.getBoundingClientRect();
      setImgRect({ w: r.width, h: r.height });
    }
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Sync sliders → box
  useEffect(() => {
    if (!useSliders) return;
    setBox({ x: left, y: top, w: Math.max(1, imgRect.w - left - right), h: Math.max(1, imgRect.h - top - bottom) });
  }, [top, bottom, left, right, useSliders, imgRect]);

  // Draw preview
  useEffect(() => {
    if (!previewRef.current || !imgLoaded) return;
    const img = imgRef.current;
    const scaleX = img.naturalWidth / (imgRect.w || 1);
    const scaleY = img.naturalHeight / (imgRect.h || 1);
    const cw = Math.max(1, box.w * scaleX);
    const ch = Math.max(1, box.h * scaleY);
    const canvas = previewRef.current;
    const maxW = Math.min(window.innerWidth - 60, 460);
    const s = Math.min(maxW / cw, 160 / ch, 1);
    canvas.width = Math.round(cw * s);
    canvas.height = Math.round(ch * s);
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const tmp = new Image();
    tmp.crossOrigin = "anonymous";
    tmp.onload = () => ctx.drawImage(tmp, box.x * scaleX, box.y * scaleY, cw, ch, 0, 0, canvas.width, canvas.height);
    tmp.src = imageUrl;
  }, [box, imgLoaded, imgRect, imageUrl]);

  function getRelPos(e) {
    const r = imgRef.current.getBoundingClientRect();
    const touch = e.touches ? e.touches[0] : e;
    return { x: touch.clientX - r.left, y: touch.clientY - r.top };
  }

  const handles = [
    { id: "tl", cx: box.x, cy: box.y },
    { id: "tm", cx: box.x + box.w / 2, cy: box.y },
    { id: "tr", cx: box.x + box.w, cy: box.y },
    { id: "ml", cx: box.x, cy: box.y + box.h / 2 },
    { id: "mr", cx: box.x + box.w, cy: box.y + box.h / 2 },
    { id: "bl", cx: box.x, cy: box.y + box.h },
    { id: "bm", cx: box.x + box.w / 2, cy: box.y + box.h },
    { id: "br", cx: box.x + box.w, cy: box.y + box.h },
  ];

  function startDrag(e, type, handleId) {
    e.preventDefault(); e.stopPropagation();
    const pos = getRelPos(e);
    setDragging({ type, handleId, startPos: pos, startBox: { ...box } });
  }

  function onMove(e) {
    if (!dragging || useSliders) return;
    e.preventDefault();
    const pos = getRelPos(e);
    const dx = pos.x - dragging.startPos.x;
    const dy = pos.y - dragging.startPos.y;
    const sb = dragging.startBox;
    const W = imgRect.w; const H = imgRect.h;
    if (dragging.type === "move") {
      setBox(b => ({ ...b, x: Math.max(0, Math.min(W - sb.w, sb.x + dx)), y: Math.max(0, Math.min(H - sb.h, sb.y + dy)) }));
      return;
    }
    const h = dragging.handleId;
    let { x, y, w, h: ht } = sb; const MIN = 20;
    if (h.includes("l")) { const nx = Math.max(0, Math.min(x + w - MIN, x + dx)); w = w - (nx - x); x = nx; }
    if (h.includes("r")) { w = Math.max(MIN, Math.min(W - x, w + dx)); }
    if (h.includes("t")) { const ny = Math.max(0, Math.min(y + ht - MIN, y + dy)); ht = ht - (ny - y); y = ny; }
    if (h.includes("b")) { ht = Math.max(MIN, Math.min(H - y, ht + dy)); }
    setBox({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(ht) });
  }

  function stopDrag() { setDragging(null); }

  async function handleSave() {
    if (!imgRef.current) return;
    setStatus("saving");
    const img = imgRef.current;
    const scaleX = img.naturalWidth / (imgRect.w || 1);
    const scaleY = img.naturalHeight / (imgRect.h || 1);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(box.w * scaleX);
    canvas.height = Math.round(box.h * scaleY);
    const ctx = canvas.getContext("2d");
    const tmp = new Image();
    tmp.crossOrigin = "anonymous";
    tmp.onload = async () => {
      ctx.drawImage(tmp, box.x * scaleX, box.y * scaleY, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/png");
      try {
        const blob = await (await fetch(dataUrl)).blob();
        const form = new FormData();
        form.append("file", blob, "cropped.png");
        const res = await fetch("https://the-professor-2021a7d7.base44.app/functions/uploadCrop", { method: "POST", body: form });
        const data = await res.json();
        const savedUrl = data.url || dataUrl;
        // Always save to SavedLogo entity — works whether URL is hosted or base64
        await SavedLogo.create({ name: label + " " + new Date().toLocaleTimeString(), url: savedUrl, notes: data.isDataUrl ? "Base64 crop — download to save permanently" : "Uploaded via LogoEditor" });
        setResultUrl(savedUrl);
        setStatus(data.isDataUrl ? "download" : "saved");
        onSaved && onSaved(savedUrl);
      } catch(err) {
        // Last resort — still save base64 to entity so it shows in Saved tab
        try { await SavedLogo.create({ name: label + " (local)", url: dataUrl, notes: "Local crop only" }); } catch(e) {}
        setResultUrl(dataUrl); setStatus("download");
      }
    };
    tmp.src = imageUrl;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button onClick={() => setUseSliders(false)} style={{ background: !useSliders ? "linear-gradient(135deg,#1e90ff,#7b2fff)" : "#111827", border: "1px solid #1e90ff33", borderRadius: 8, padding: "7px 14px", color: !useSliders ? "#fff" : "#7ab8ff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Drag Handles</button>
        <button onClick={() => setUseSliders(true)} style={{ background: useSliders ? "linear-gradient(135deg,#1e90ff,#7b2fff)" : "#111827", border: "1px solid #1e90ff33", borderRadius: 8, padding: "7px 14px", color: useSliders ? "#fff" : "#7ab8ff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Sliders</button>
      </div>

      {useSliders && (
        <div style={{ background: "#0f1624", border: "1px solid #1e90ff22", borderRadius: 12, padding: "16px 14px" }}>
          <div style={{ fontWeight: 700, fontSize: 12, color: "#6677aa", marginBottom: 12, letterSpacing: 1 }}>TRIM EDGES</div>
          <SliderRow label="Top" value={top} min={0} max={Math.max(0, imgRect.h - bottom - 1)} onChange={setTop} />
          <SliderRow label="Bottom" value={bottom} min={0} max={Math.max(0, imgRect.h - top - 1)} onChange={setBottom} />
          <SliderRow label="Left" value={left} min={0} max={Math.max(0, imgRect.w - right - 1)} onChange={setLeft} />
          <SliderRow label="Right" value={right} min={0} max={Math.max(0, imgRect.w - left - 1)} onChange={setRight} />
          <button onClick={() => { setTop(0); setBottom(0); setLeft(0); setRight(0); }} style={{ background: "none", border: "1px solid #1e90ff33", borderRadius: 7, padding: "5px 12px", color: "#7ab8ff", fontSize: 12, cursor: "pointer" }}>Reset</button>
        </div>
      )}

      {/* Image + overlay */}
      <div
        style={{ position: "relative", display: "inline-block", userSelect: "none", touchAction: "none", lineHeight: 0 }}
        onMouseMove={onMove} onMouseUp={stopDrag} onMouseLeave={stopDrag}
        onTouchMove={onMove} onTouchEnd={stopDrag}
      >
        <img ref={imgRef} src={imageUrl} alt="Source" crossOrigin="anonymous" onLoad={onImgLoad}
          style={{ display: "block", maxWidth: "100%", maxHeight: 260, borderRadius: 8, border: "1px solid #1e90ff22", pointerEvents: "none" }} />
        {imgLoaded && (
          <>
            <svg style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
              <defs><mask id="cmask"><rect width="100%" height="100%" fill="white" /><rect x={box.x} y={box.y} width={box.w} height={box.h} fill="black" /></mask></defs>
              <rect width="100%" height="100%" fill="rgba(0,0,0,0.55)" mask="url(#cmask)" />
              <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="none" stroke="#1e90ff" strokeWidth="2" />
            </svg>
            {!useSliders && (
              <>
                <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, cursor: "move", zIndex: 2 }}
                  onMouseDown={e => startDrag(e, "move", null)} onTouchStart={e => startDrag(e, "move", null)} />
                {handles.map(h => (
                  <div key={h.id} style={{ position: "absolute", left: h.cx - 9, top: h.cy - 9, width: 18, height: 18, background: "#1e90ff", border: "2px solid #fff", borderRadius: 4, zIndex: 10, cursor: "pointer", touchAction: "none" }}
                    onMouseDown={e => startDrag(e, "resize", h.id)} onTouchStart={e => startDrag(e, "resize", h.id)} />
                ))}
              </>
            )}
          </>
        )}
      </div>

      {/* Preview */}
      {imgLoaded && (
        <div style={{ background: "#0d0d1a", borderRadius: 12, overflow: "hidden", border: "1px solid #1e90ff22" }}>
          <div style={{ fontSize: 11, color: "#445", padding: "5px 12px", background: "#0a0a14", borderBottom: "1px solid #1e90ff11" }}>CROP PREVIEW</div>
          <div style={{ padding: 14, background: "#080810", display: "flex", justifyContent: "center" }}>
            <canvas ref={previewRef} style={{ maxWidth: "100%", borderRadius: 6 }} />
          </div>
        </div>
      )}

      <div style={{ fontSize: 12, color: "#334466" }}>Box: {box.w} x {box.h} px at ({box.x}, {box.y})</div>

      {status === "saved" && resultUrl && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ background: "#0f1a2a", border: "1px solid #00cc6644", borderRadius: 10, padding: "10px 14px", color: "#00cc66", fontSize: 13 }}>Saved! Copy URL below.</div>
          <input readOnly value={resultUrl} onClick={e => e.target.select()} style={{ width: "100%", background: "#111827", border: "1px solid #1e90ff33", borderRadius: 8, padding: "9px 12px", color: "#7ab8ff", fontSize: 11, boxSizing: "border-box" }} />
        </div>
      )}
      {status === "download" && (
        <div style={{ background: "#1a1a0f", border: "1px solid #ffaa0044", borderRadius: 10, padding: "10px 14px", color: "#ffcc66", fontSize: 13 }}>Upload failed — use Download to save the file then share it here.</div>
      )}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button onClick={handleSave} disabled={!imgLoaded || status === "saving"} style={{ background: "linear-gradient(135deg,#1e90ff,#7b2fff)", border: "none", borderRadius: 10, padding: "12px 22px", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
          {status === "saving" ? "Saving..." : "Save & Upload"}
        </button>
        {resultUrl && status === "download" && (
          <button onClick={() => { const a = document.createElement("a"); a.href = resultUrl; a.download = "crop.png"; a.click(); }} style={{ background: "#111827", border: "1px solid #1e90ff33", borderRadius: 10, padding: "12px 22px", color: "#7ab8ff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Download</button>
        )}
      </div>
    </div>
  );
}

// ─── LOGO PLACER ─────────────────────────────────────────────────────────────
function LogoPlacer() {
  var [logoUrl, setLogoUrl] = useState(SITE_LOGO);
  var [logoHeight, setLogoHeight] = useState(54);
  var [logoOpacity, setLogoOpacity] = useState(100);
  var [posX, setPosX] = useState(16);
  var [dragging, setDragging] = useState(false);
  var [dragOffsetX, setDragOffsetX] = useState(0);
  var [gradient, setGradient] = useState(GRADIENTS[0]);
  var [headerBg, setHeaderBg] = useState("#0d1b35");
  var [copied, setCopied] = useState(false);
  var [showCrop, setShowCrop] = useState(false);
  var headerRef = useRef(null);

  function onLogoDown(e) {
    e.preventDefault();
    e.stopPropagation();
    var r = headerRef.current.getBoundingClientRect();
    var touch = e.touches ? e.touches[0] : e;
    setDragOffsetX(touch.clientX - r.left - posX);
    setDragging(true);
  }

  function onHeaderMove(e) {
    if (!dragging) return;
    e.preventDefault();
    var r = headerRef.current.getBoundingClientRect();
    var touch = e.touches ? e.touches[0] : e;
    var newX = touch.clientX - r.left - dragOffsetX;
    setPosX(Math.max(0, Math.min(r.width - 40, newX)));
  }

  function onUp() { setDragging(false); }

  function copySettings() {
    navigator.clipboard.writeText(JSON.stringify({ logoUrl: logoUrl, x: Math.round(posX), height: logoHeight, opacity: logoOpacity }));
    setCopied(true);
    setTimeout(function() { setCopied(false); }, 2000);
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ fontSize:13, color:"#6677aa" }}>Drag the logo left or right inside the header. Use sliders to resize. Crop tool is below.</div>

      <div style={{ background:"#0f1624", border:"1px solid #1e90ff22", borderRadius:12, padding:"16px 14px" }}>
        <SliderRow label="Height" value={logoHeight} min={20} max={64} onChange={setLogoHeight} />
        <SliderRow label="Opacity" value={logoOpacity} min={10} max={100} onChange={setLogoOpacity} />
      </div>

      <div>
        <div style={{ fontSize:12, color:"#6677aa", marginBottom:8, fontWeight:700, letterSpacing:1 }}>COLOR SCHEME</div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
          {GRADIENTS.map(function(g) {
            return (
              <button key={g.name} onClick={function() { setGradient(g); }} title={g.name}
                style={{ width:34, height:34, borderRadius:8, background:"linear-gradient(135deg,"+g.a+","+g.b+")", border: gradient.name===g.name ? "3px solid #fff" : "2px solid transparent", cursor:"pointer", flexShrink:0 }} />
            );
          })}
        </div>
        <div style={{ marginTop:8, fontSize:12, color:"#6677aa" }}>
          <span style={{ color:"#e0eaff", fontWeight:700 }}>{gradient.name}</span> — {gradient.a} → {gradient.b}
        </div>
      </div>

      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
        <div style={{ fontSize:12, color:"#6677aa", fontWeight:700, letterSpacing:1 }}>HEADER BG</div>
        <input type="color" value={headerBg} onChange={function(e) { setHeaderBg(e.target.value); }} style={{ width:40, height:32, borderRadius:6, border:"none", cursor:"pointer" }} />
        <div style={{ fontSize:12, color:"#aac" }}>{headerBg}</div>
      </div>

      <div>
        <div style={{ fontSize:12, color:"#6677aa", marginBottom:6, fontWeight:700, letterSpacing:1 }}>LOGO URL</div>
        <input value={logoUrl} onChange={function(e) { setLogoUrl(e.target.value); }}
          style={{ width:"100%", background:"#111827", border:"1px solid #1e90ff33", borderRadius:10, padding:"10px 13px", color:"#e0eaff", fontSize:12, outline:"none", boxSizing:"border-box" }} />
      </div>

      {/* HEADER PREVIEW — fully draggable */}
      <div style={{ background:"#0d0d1a", borderRadius:14, overflow:"hidden", border:"1px solid #1e90ff22" }}>
        <div style={{ fontSize:11, color:"#7ab8ff", padding:"5px 14px", background:"#0a0a14", borderBottom:"1px solid #1e90ff11", letterSpacing:1 }}>DRAG LOGO IN HEADER ↔</div>
        <div
          ref={headerRef}
          style={{ background:headerBg, display:"flex", alignItems:"center", justifyContent:"flex-end", padding:"0 14px", height:68, position:"relative", userSelect:"none", touchAction:"none", cursor: dragging ? "grabbing" : "default", borderBottom:"1px solid #1e90ff22" }}
          onMouseMove={onHeaderMove} onMouseUp={onUp} onMouseLeave={onUp}
          onTouchMove={onHeaderMove} onTouchEnd={onUp}
        >
          <img
            src={logoUrl}
            alt="Logo"
            draggable={false}
            onMouseDown={onLogoDown}
            onTouchStart={onLogoDown}
            style={{
              position:"absolute",
              left: posX,
              top:"50%",
              transform:"translateY(-50%)",
              height: logoHeight+"px",
              maxWidth:"calc(100% - 110px)",
              objectFit:"contain",
              opacity: logoOpacity/100,
              cursor: dragging ? "grabbing" : "grab",
              zIndex:10,
              touchAction:"none",
            }}
          />
          <div style={{ display:"flex", gap:8, alignItems:"center", flexShrink:0, zIndex:20 }}>
            <div style={{ background:"linear-gradient(135deg,"+gradient.a+","+gradient.b+")", borderRadius:8, padding:"7px 12px", fontSize:12, color:"#fff", fontWeight:700 }}>Book</div>
            <div style={{ display:"flex", flexDirection:"column", gap:4, padding:5 }}>
              {[0,1,2].map(function(i) { return <span key={i} style={{ width:20, height:2.5, background:gradient.a, borderRadius:2, display:"block" }} />; })}
            </div>
          </div>
        </div>

        {/* Hero preview below header */}
        <div style={{ background:"#080810", padding:"20px 18px", textAlign:"center" }}>
          <div style={{ fontSize:9, color:"#1e90ff", fontWeight:700, letterSpacing:2, marginBottom:6 }}>SOUTH MILWAUKEE, WI</div>
          <div style={{ fontSize:16, fontWeight:900, color:"#e0eaff", lineHeight:1.3, marginBottom:8 }}>
            We Don't Print Paper.<br />
            <span style={{ background:"linear-gradient(135deg,"+gradient.a+","+gradient.b+")", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>We Print Your Presence.</span>
          </div>
          <div style={{ display:"flex", gap:8, justifyContent:"center" }}>
            <div style={{ background:"linear-gradient(135deg,"+gradient.a+","+gradient.b+")", color:"#fff", borderRadius:8, padding:"8px 14px", fontSize:11, fontWeight:700 }}>Book Free Consultation</div>
            <div style={{ border:"2px solid "+gradient.a+"44", color:gradient.a, borderRadius:8, padding:"8px 14px", fontSize:11, fontWeight:700 }}>See Pricing</div>
          </div>
        </div>
      </div>

      <div style={{ fontSize:12, color:"#445566", display:"flex", gap:16, flexWrap:"wrap" }}>
        <span>X Position: <b style={{ color:"#7ab8ff" }}>{Math.round(posX)}px</b></span>
        <span>Height: <b style={{ color:"#7ab8ff" }}>{logoHeight}px</b></span>
        <span>Opacity: <b style={{ color:"#7ab8ff" }}>{logoOpacity}%</b></span>
        <span>Gradient: <b style={{ color:"#7ab8ff" }}>{gradient.name}</b></span>
      </div>

      <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
        <button onClick={copySettings} style={{ background: copied ? "#00cc6622" : "#111827", border:"1px solid "+(copied ? "#00cc6644" : "#1e90ff33"), borderRadius:10, padding:"11px 20px", color: copied ? "#00cc66" : "#7ab8ff", fontWeight:700, fontSize:13, cursor:"pointer" }}>
          {copied ? "Copied! ✅" : "Copy Settings"}
        </button>
        <button onClick={function() { setShowCrop(function(v) { return !v; }); }} style={{ background:"#111827", border:"1px solid #1e90ff33", borderRadius:10, padding:"11px 20px", color:"#7ab8ff", fontWeight:700, fontSize:13, cursor:"pointer" }}>
          {showCrop ? "Hide Crop ▲" : "Open Crop Tool ▼"}
        </button>
      </div>

      {showCrop && (
        <div style={{ background:"#0f1624", border:"1px solid #1e90ff33", borderRadius:14, padding:"18px 14px" }}>
          <div style={{ fontWeight:800, fontSize:14, color:"#e0eaff", marginBottom:14 }}>Crop Logo</div>
          <CropTool imageUrl={logoUrl} label="Site Header Logo" onSaved={function(url) { setLogoUrl(url); }} />
        </div>
      )}
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function LogoEditor() {
  const [tab, setTab] = useState("place");
  const [savedLogos, setSavedLogos] = useState([]);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    if (tab === "saved") SavedLogo.list().then(setSavedLogos).catch(() => {});
  }, [tab]);

  function copyUrl(url) {
    navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(""), 2000);
  }

  const tabs = [
    ["place", "🖼 Place Logo"],
    ["site", "✂️ Crop Site Logo"],
    ["chat", "✂️ Crop Chat Logo"],
    ["saved", "💾 Saved"],
  ];

  return (
    <div style={{ background: "#080810", minHeight: "100vh", color: "#fff", fontFamily: "system-ui,sans-serif", padding: "20px 16px 80px" }}>
      <div style={{ maxWidth: 580, margin: "0 auto" }}>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
          <button onClick={() => window.location.href = "/"} style={{ background: "none", border: "1px solid #1e90ff33", borderRadius: 8, color: "#7ab8ff", padding: "8px 14px", cursor: "pointer", fontSize: 13 }}>← Site</button>
          <div>
            <div style={{ fontWeight: 900, fontSize: 20, color: "#e0eaff" }}>Logo Studio</div>
            <div style={{ color: "#6677aa", fontSize: 12 }}>Crop, place, and style your logos — no help needed</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 22, flexWrap: "wrap" }}>
          {tabs.map(([k, lbl]) => (
            <button key={k} onClick={() => setTab(k)} style={{ background: tab === k ? "linear-gradient(135deg,#1e90ff,#7b2fff)" : "#111827", border: "1px solid #1e90ff33", borderRadius: 10, padding: "9px 14px", color: tab === k ? "#fff" : "#7ab8ff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>{lbl}</button>
          ))}
        </div>

        {tab === "place" && <LogoPlacer />}
        {tab === "site" && <CropTool imageUrl={SITE_LOGO} label="Site Header Logo" onSaved={() => setTab("saved")} />}
        {tab === "chat" && <CropTool imageUrl={CHAT_LOGO} label="AI Chat Logo" onSaved={() => setTab("saved")} />}

        {tab === "saved" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {savedLogos.length === 0 && <div style={{ color: "#6677aa", padding: 20 }}>No logos saved yet.</div>}
            {savedLogos.map(logo => (
              <div key={logo.id} style={{ background: "#111827", border: "1px solid #1e90ff22", borderRadius: 12, padding: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <img src={logo.url} alt={logo.name} style={{ height: 44, maxWidth: 130, objectFit: "contain", background: "#0a0a14", borderRadius: 6, padding: 4 }} />
                <div style={{ flex: 1, minWidth: 100 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "#e0eaff" }}>{logo.name}</div>
                  <div style={{ fontSize: 10, color: "#334466", marginTop: 3, wordBreak: "break-all" }}>{logo.url.slice(0, 55)}...</div>
                </div>
                <button onClick={() => copyUrl(logo.url)} style={{ background: copied === logo.url ? "#00cc6622" : "#1e90ff22", border: "1px solid #1e90ff44", borderRadius: 8, padding: "7px 12px", color: copied === logo.url ? "#00cc66" : "#7ab8ff", fontSize: 12, cursor: "pointer", flexShrink: 0 }}>
                  {copied === logo.url ? "Copied!" : "Copy URL"}
                </button>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
