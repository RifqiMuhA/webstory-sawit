import React, { useEffect, useRef, useState } from "react";
import bgImageLocal from "../assets/bg-sawit.jpg";

// ─── Data Ekspor (Dalam Miliar US$) ───────────────────────────────────────────
const exportData = [
  { year: 2021, sawit: 32.92, batubara: 32.83, besi: 20.93, elektrik: 11.78, kendaraan: 8.64 },
  { year: 2022, sawit: 35.16, batubara: 55.00, besi: 27.80, elektrik: 14.55, kendaraan: 10.97 },
  { year: 2023, sawit: 28.45, batubara: 43.57, besi: 26.70, elektrik: 14.35, kendaraan: 11.15 },
  { year: 2024, sawit: 26.86, batubara: 39.65, besi: 25.80, elektrik: 15.17, kendaraan: 11.01 },
  { year: 2025, sawit: 34.36, batubara: 32.04, besi: 27.97, elektrik: 19.19, kendaraan: 12.18 },
];

const commodities = [
  { key: "sawit",     name: "Minyak Kelapa Sawit",    color: "#FFFC00", isDominant: true  },
  { key: "batubara",  name: "Batu Bara",              color: "#ff8787", isDominant: false },
  { key: "besi",      name: "Besi & Baja",            color: "#b8b0ff", isDominant: false },
  { key: "elektrik",  name: "Mesin Elektrik",         color: "#64DCC8", isDominant: false },
  { key: "kendaraan", name: "Kendaraan & Bagiannya",  color: "#74c0fc", isDominant: false },
];

// Mencegah NaN pada fungsi matematika dasar
const clamp = (val, min, max) => {
  if (isNaN(val)) return min;
  return Math.min(Math.max(val, min), max);
};

// ─── AnimatedNumber ───────────────────────────────────────────────────────────
function AnimatedNumber({ value, isVisible }) {
  const [displayed, setDisplayed] = useState(0);
  const rafRef = useRef(null);
  
  useEffect(() => {
    if (!isVisible) { setDisplayed(0); return; }
    const target = parseFloat(value);
    if (isNaN(target)) return;

    const duration = 2000;
    const start = performance.now();
    
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      setDisplayed((eased * target).toFixed(2));
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isVisible, value]);
  
  return <span>{displayed}</span>;
}

// ─── Trendline Chart ──────────────────────────────────────────────────────────
function DashboardTrendChart() {
  const [hoveredLine, setHoveredLine] = useState(null);
  const [tooltip, setTooltip]         = useState(null);
  const [isVisible, setIsVisible]     = useState(false);
  const svgRef       = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => { if (containerRef.current) observer.unobserve(containerRef.current); };
  }, []);

  // ── SVG canvas ──
  const W = 750, H = 320;
  const pad = { top: 20, right: 40, bottom: 36, left: 44 };
  const iW = W - pad.left - pad.right;
  const iH = H - pad.top  - pad.bottom;

  const minYear = 2021, maxYear = 2025; 
  const maxVal = 60; 

  const getX = (yr)  => pad.left + ((yr - minYear) / (maxYear - minYear)) * iW;
  const getY = (val) => pad.top  + iH - ((val || 0) / maxVal) * iH; // Mencegah NaN jika val undefined

  const makePath = (key) =>
    exportData.map((d, i) => `${i === 0 ? "M" : "L"} ${getX(d.year)},${getY(d[key])}`).join(" ");

  const handleMove = (e, item, d) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    setTooltip({ x: e.clientX - rect.left, y: e.clientY - rect.top, ...item, year: d.year, val: d[item.key] });
    setHoveredLine(item.key);
  };

  const yTicks = [0, 15, 30, 45, 60];

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%", display: "flex", flexDirection: "column", gap: 0 }}
      onMouseLeave={() => { setHoveredLine(null); setTooltip(null); }}>

      {/* ── SVG ── */}
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", overflow: "visible", display: "block" }}>
        <defs>
          <filter id="glowSawit" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glowSecondary" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Grid lines Y */}
        {yTicks.map((val) => (
          <g key={val}>
            <line
              x1={pad.left} y1={getY(val)} x2={W - pad.right} y2={getY(val)}
              stroke={val === 0 ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.07)"}
              strokeWidth={val === 0 ? 1.5 : 1}
              strokeDasharray={val === 0 ? "none" : "5 5"}
            />
            <text
              x={pad.left - 8} y={getY(val) + 4}
              fill="rgba(255,255,255,0.65)" fontSize="13"
              fontFamily="'Poppins', sans-serif" textAnchor="end" fontWeight="500"
            >
              {val}
            </text>
          </g>
        ))}

        {/* Y-axis unit label */}
        <text
          x={pad.left - 8} y={pad.top - 10}
          fill="rgba(255,255,255,0.55)" fontSize="10"
          fontFamily="'Poppins', sans-serif" textAnchor="end"
        >
          Miliar US$
        </text>

        {/* X-axis tahun */}
        {exportData.map((d) => (
          <text
            key={d.year}
            x={getX(d.year)} y={H - 4}
            fill={d.year === 2025 ? "#FFFC00" : "rgba(255,255,255,0.6)"}
            fontWeight={d.year === 2025 ? 700 : 500}
            fontSize="13" fontFamily="'Poppins', sans-serif" textAnchor="middle"
          >
            {d.year}
          </text>
        ))}

        {/* Lines — secondary */}
        {commodities.filter(c => !c.isDominant).map((item) => {
          const hovered       = hoveredLine === item.key;
          const othersHovered = hoveredLine && hoveredLine !== item.key;
          const opacity       = hovered ? 1 : (othersHovered ? 0.12 : 0.75);
          const sw            = hovered ? 3.5 : 2.5;

          return (
            <g key={item.key}>
              <path
                d={makePath(item.key)}
                fill="none" stroke={item.color}
                strokeWidth={sw} opacity={opacity}
                strokeLinecap="round" strokeLinejoin="round"
                filter={hovered ? "url(#glowSecondary)" : undefined}
                pathLength="1000" strokeDasharray="1000"
                strokeDashoffset={isVisible ? 0 : 1000}
                style={{ transition: `stroke-dashoffset 2s cubic-bezier(0.25,1,0.5,1) 0.2s, opacity 0.3s, stroke-width 0.3s` }}
              />
              {exportData.map((d, i) => (
                <circle
                  key={i} cx={getX(d.year)} cy={getY(d[item.key])}
                  r={12} fill="transparent" style={{ cursor: "crosshair" }}
                  onMouseMove={(e) => handleMove(e, item, d)}
                />
              ))}
              {hovered && exportData.map((d, i) => (
                <circle
                  key={`dot-${i}`} cx={getX(d.year)} cy={getY(d[item.key])}
                  r={4} fill={item.color} opacity={0.9}
                  style={{ pointerEvents: "none" }}
                />
              ))}
            </g>
          );
        })}

        {/* SAWIT LINE */}
        {(() => {
          const item      = commodities[0];
          const hovered   = hoveredLine === item.key;
          const othersHvr = hoveredLine && hoveredLine !== item.key;
          const opacity   = othersHvr ? 0.25 : 1;
          const sw        = hovered ? 6 : 4.5;

          return (
            <g key={item.key}>
              <path
                d={makePath(item.key)} fill="none"
                stroke={item.color} strokeWidth={sw + 8} opacity={0.15}
                strokeLinecap="round" strokeLinejoin="round"
                pathLength="1000" strokeDasharray="1000"
                strokeDashoffset={isVisible ? 0 : 1000}
                style={{ transition: "stroke-dashoffset 1.8s cubic-bezier(0.25,1,0.5,1)", pointerEvents: "none" }}
              />
              <path
                d={makePath(item.key)} fill="none"
                stroke={item.color} strokeWidth={sw} opacity={opacity}
                strokeLinecap="round" strokeLinejoin="round"
                filter="url(#glowSawit)"
                pathLength="1000" strokeDasharray="1000"
                strokeDashoffset={isVisible ? 0 : 1000}
                style={{ transition: `stroke-dashoffset 1.8s cubic-bezier(0.25,1,0.5,1), opacity 0.3s, stroke-width 0.3s` }}
              />
              {isVisible && (
                <>
                  <circle cx={getX(2025)} cy={getY(34.36)} r={10} fill={item.color} opacity={0.2} style={{ pointerEvents: "none" }} />
                  <circle cx={getX(2025)} cy={getY(34.36)} r={6}  fill={item.color} opacity={0.9} style={{ pointerEvents: "none" }} />
                  <circle cx={getX(2025)} cy={getY(34.36)} r={3}  fill="#fff" opacity={1} style={{ pointerEvents: "none" }} />
                </>
              )}
              {exportData.map((d, i) => (
                <circle key={i} cx={getX(d.year)} cy={getY(d[item.key])}
                  r={14} fill="transparent" style={{ cursor: "crosshair" }}
                  onMouseMove={(e) => handleMove(e, item, d)}
                />
              ))}
              {hovered && exportData.map((d, i) => (
                <circle key={`dot-${i}`} cx={getX(d.year)} cy={getY(d[item.key])}
                  r={5} fill={item.color} stroke="#fff" strokeWidth={1.5}
                  style={{ pointerEvents: "none" }} />
              ))}
            </g>
          );
        })()}
      </svg>

      {/* ── Legenda ── */}
      <div style={{
        display: "flex", flexWrap: "wrap", gap: "10px 20px",
        paddingLeft: `${pad.left}px`, marginTop: "10px",
        opacity: isVisible ? 1 : 0, transition: "opacity 1s ease 1.5s",
      }}>
        {commodities.map((c) => (
          <div key={c.key} style={{
            display: "flex", alignItems: "center", gap: "7px",
            opacity: (!hoveredLine || hoveredLine === c.key) ? 1 : 0.3,
            transition: "opacity 0.3s",
          }}>
            <div style={{
              width: c.isDominant ? "24px" : "16px",
              height: c.isDominant ? "4px"  : "2.5px",
              borderRadius: "2px", backgroundColor: c.color,
              boxShadow: c.isDominant ? `0 0 6px ${c.color}` : "none",
            }} />
            <span style={{
              fontFamily: "'Poppins', sans-serif",
              fontSize: c.isDominant ? "0.8rem" : "0.75rem",
              color: c.isDominant ? c.color : "#bbb",
              fontWeight: c.isDominant ? 700 : 400,
            }}>{c.name}</span>
          </div>
        ))}
          <div style={{ marginTop: "12px", fontSize: "0.6rem", color: "rgba(255,255,255,0.55)", fontFamily: "'Poppins',sans-serif", lineHeight: 1.4 }}>
                  *Minyak Kelapa Sawit merujuk pada kategori HS 15 (Lemak & Minyak Nabati) menurut klasifikasi BPS.
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex flex-col gap-1">
                <p className="text-[10px] text-white/40">
                  Sumber: <a href="https://satudata.kemendag.go.id/data-informasi/perdagangan-luar-negeri/ekspor-non-migas-komoditi" target="_blank" rel="noopener noreferrer" className="hover:text-yellow-400 underline transition-colors cursor-pointer relative z-50 pointer-events-auto">Kementerian Perdagangan</a>
                </p>
              </div>
      </div>

      {/* ── Tooltip ── */}
      {tooltip && (
        <div style={{
          position: "absolute", left: tooltip.x, top: tooltip.y - 16,
          background: "rgba(8,12,8,0.96)", border: `1px solid ${tooltip.color}`,
          padding: "8px 14px", borderRadius: "8px",
          boxShadow: `0 8px 24px rgba(0,0,0,0.6), 0 0 12px ${tooltip.color}22`,
          pointerEvents: "none", zIndex: 100,
          transform: "translate(-50%, -100%)", backdropFilter: "blur(6px)",
        }}>
          <div style={{ fontSize: "0.65rem", fontFamily: "'Poppins',sans-serif", color: "#aaa", marginBottom: "2px", letterSpacing: "0.06em" }}>
            TAHUN {tooltip.year}
          </div>
          <div style={{ fontSize: "0.8rem", fontFamily: "'Poppins',sans-serif", fontWeight: 600, color: "#fff", marginBottom: "4px" }}>
            {tooltip.name}
          </div>
          <div style={{ fontSize: "1.15rem", fontFamily: "'Grandstander',sans-serif", fontWeight: 700, color: tooltip.color }}>
            US$ {tooltip.val} B
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function App() {
  const sectionRef = useRef(null);
  const [p, setP]  = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const section = sectionRef.current;
      if (!section) return;
      const { top, height } = section.getBoundingClientRect();
      const vh = window.innerHeight || 0;
      const scrollRange = height - vh;
      
      // Perlindungan ekstra untuk mencegah error NaN saat dibagi
      if (scrollRange <= 0) {
        setP(0);
      } else {
        const calculatedP = -top / scrollRange;
        // Gunakan nilai 0 jika perhitungan menghasilkan NaN
        setP(clamp(isNaN(calculatedP) ? 0 : calculatedP, 0, 1));
      }
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    // Beri sedikit jeda pada inisiasi awal agar tinggi elemen tersedia secara sempurna
    setTimeout(handleScroll, 100); 
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Memastikan crossfade dan opacity akan selalu mendapat angka valid
  const safeP = isNaN(p) ? 0 : p;
  const crossfade  = clamp((safeP - 0.4) / 0.2, 0, 1);
  const c1Opacity  = isNaN(1 - crossfade) ? 1 : 1 - crossfade;
  const c1Y        = isNaN(crossfade * -40) ? 0 : crossfade * -40;
  const c2Opacity  = isNaN(crossfade) ? 0 : crossfade;
  const c2Y        = isNaN((1 - crossfade) * 40) ? 0 : (1 - crossfade) * 40;
  
  const isC1Visible = c1Opacity > 0.1;
  const isC2Visible = c2Opacity > 0.1;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Grandstander:wght@700;900&family=Poppins:wght@300;400;500;600;700&display=swap');

        body {
          margin: 0;
          background: #060906;
        }

        .ei-wrap * { box-sizing: border-box; }

        /* ── Layout ── */
        .ei-split {
          display: flex;
          max-width: 1300px;
          margin: 0 auto;
          padding: 0 4% 0 5%;
          height: 100vh;
          position: relative;
          z-index: 10;
          gap: 32px;
        }
        .ei-left  {
          flex: 0 0 58%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding-top: 40px;
          padding-bottom: 20px;
        }
        .ei-right {
          flex: 0 0 42%;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          overflow: visible;
        }

        /* ── Judul utama ── */
        .ei-main-title {
          font-family: 'Grandstander', sans-serif;
          font-weight: 900;
          text-transform: uppercase;
          line-height: 1.0;
          margin: 0 0 6px 0;
          font-size: clamp(1.6rem, 2.5vw, 2.8rem);
          text-shadow: 0 2px 16px rgba(0,0,0,0.7), 0 0 32px rgba(0,0,0,0.5);
          letter-spacing: -0.01em;
        }

        /* ── Chart subtitle ── */
        .ei-chart-title {
          font-family: 'Grandstander', sans-serif;
          font-weight: 700;
          text-transform: uppercase;
          font-size: clamp(0.95rem, 1.4vw, 1.3rem);
          color: #fff;
          margin: 0 0 4px 0;
          letter-spacing: 0.02em;
        }

        /* ── Info card ── */
        .ei-card {
          background: rgba(12, 18, 12, 0.88);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 14px;
          padding: 28px 28px 24px;
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          box-shadow: 0 24px 48px rgba(0,0,0,0.55);
          position: absolute;
          right: 0;
          width: min(400px, 100%);
          will-change: transform, opacity;
        }

        /* ── Responsif ── */
        @media (max-width: 860px) {
          .ei-split { flex-direction: column; padding: 16px 5%; }
          .ei-left  { flex: none; width: 100%; padding-top: 24px; }
          .ei-right { flex: none; width: 100%; min-height: 240px; }
          .ei-card  { position: relative; right: auto; width: 100%; margin-top: 16px; }
          .ei-main-title { font-size: clamp(1.4rem, 5vw, 2rem); }
        }
      `}</style>

      <div ref={sectionRef} className="ei-wrap" style={{ position: "relative", backgroundColor: "#060906", height: "300vh" }}>
        <div style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden" }}>

          {/* ── Background ── */}
          <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
            <div style={{
              position: "absolute", inset: 0,
              backgroundImage: `url(${bgImageLocal})`,
              backgroundSize: "cover", backgroundPosition: "center",
            }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(6,9,6,0.9) 0%, rgba(6,9,6,0.65) 55%, rgba(6,9,6,0.2) 100%)" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(6,9,6,0.85) 0%, transparent 18%, transparent 80%, rgba(6,9,6,0.8) 100%)" }} />
          </div>

          {/* ── Split layout ── */}
          <div className="ei-split">

            {/* ════ KOLOM KIRI ════ */}
            <div className="ei-left">

              {/* Judul utama */}
              <h1 className="ei-main-title">
                <span style={{ color: "#FFFC00" }}>SAWIT,</span>{" "}
                <span style={{ color: "#ffffff" }}>PENOPANG EKONOMI INDONESIA</span>
              </h1>

              {/* Divider aksen */}
              <div style={{
                width: "48px", height: "3px", borderRadius: "2px",
                background: "linear-gradient(90deg,#FFFC00,transparent)",
                margin: "10px 0 16px",
              }} />

              {/* Chart section */}
              <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
                <h3 className="ei-chart-title">TREN PERKEMBANGAN EKSPOR NON MIGAS (2021–2025)</h3>
                <p style={{
                  fontFamily: "'Poppins',sans-serif", fontSize: "0.82rem",
                  color: "rgba(255,255,255,0.55)", margin: "0 0 10px", lineHeight: 1.5,
                }}>
                  Perbandingan nilai ekspor (Miliar US$) antara Minyak Kelapa Sawit
                  dengan komoditas industri terbesar lainnya.
                </p>
                <div style={{ flex: 1, minHeight: 0 }}>
                  <DashboardTrendChart />
                </div>
              </div>
            </div>

            {/* ════ KOLOM KANAN ════ */}
            <div className="ei-right">

              {/* Kartu 1: Pertumbuhan Ekspor */}
              <div className="ei-card" style={{ opacity: c1Opacity, transform: `translateY(${c1Y}px)`, pointerEvents: isC1Visible ? "auto" : "none" }}>
                <div style={{
                  color: "#FFFC00", fontFamily: "'Grandstander',sans-serif",
                  fontSize: "0.75rem", letterSpacing: "2px", marginBottom: "12px",
                  display: "flex", alignItems: "center", gap: "8px",
                }}>
                  <span style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#FFFC00", boxShadow: "0 0 8px #FFFC00" }} />
                  PERTUMBUHAN EKSPOR (2024-2025)
                </div>
                <h2 style={{ fontFamily: "'Grandstander',sans-serif", fontWeight: 900, fontSize: "clamp(2.8rem,4.5vw,4.2rem)", color: "#FFFC00", margin: 0, lineHeight: 1, letterSpacing: "-0.02em" }}>
                  +<AnimatedNumber value="27.94" isVisible={isC1Visible} />%
                </h2>
                <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: "0.92rem", marginTop: "16px", color: "#ccc", lineHeight: 1.65 }}>
                  Nilai ekspor sawit melonjak tajam dari US$ 26,86 Miliar pada 2024 menjadi{" "}
                  <strong style={{ color: "#FFFC00" }}>US$ 34,36 Miliar</strong> di tahun 2025. 
                  Kenaikan masif ini mengantarkan sawit kembali merebut posisi puncak sebagai komoditas ekspor andalan.
                </p>
              </div>

              {/* Kartu 2: Nilai Ekspor Nasional */}
              <div className="ei-card" style={{ opacity: c2Opacity, transform: `translateY(${c2Y}px)`, pointerEvents: isC2Visible ? "auto" : "none" }}>
                <div style={{
                  color: "#64DCC8", fontFamily: "'Grandstander',sans-serif",
                  fontSize: "0.75rem", letterSpacing: "2px", marginBottom: "12px",
                  display: "flex", alignItems: "center", gap: "8px",
                }}>
                  <span style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#64DCC8", boxShadow: "0 0 8px #64DCC8" }} />
                  NILAI EKSPOR NASIONAL (2025)
                </div>
                <h2 style={{ fontFamily: "'Grandstander',sans-serif", fontWeight: 900, fontSize: "clamp(2.8rem,4.5vw,4.2rem)", color: "#64DCC8", margin: 0, lineHeight: 1, letterSpacing: "-0.02em" }}>
                  US$<AnimatedNumber value="34.36" isVisible={isC2Visible} /><span style={{ fontSize: "40%" }}>B</span>
                </h2>
                <div style={{
                  display: "inline-block",
                  background: "rgba(125,194,127,0.12)",
                  border: "1px solid rgba(125,194,127,0.35)",
                  padding: "4px 10px", borderRadius: "5px",
                  color: "#64DCC8", fontSize: "0.72rem",
                  marginTop: "12px", fontFamily: "'Poppins',sans-serif",
                  letterSpacing: "0.08em", fontWeight: 600,
                }}>
                  12,73% TOTAL EKSPOR NON-MIGAS
                </div>
                <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: "0.92rem", marginTop: "14px", color: "#ccc", lineHeight: 1.65 }}>
                  Dengan kontribusi mencapai 12,73% dari seluruh barang non-migas Indonesia, 
                  sawit terbukti konsisten menjadi <strong style={{ color: "#64DCC8" }}>motor utama penggerak</strong> neraca perdagangan dan perputaran ekonomi nasional.
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>
    </>
  );
}