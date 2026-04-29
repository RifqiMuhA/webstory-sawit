// =====================================================================
// Section 7 — Regulasi Sawit (5 scrollytelling scenes)
// Single-file React component using GSAP + ScrollTrigger.
// Drop-in: <Section7Regulasi /> — fully self-contained.
// =====================================================================
import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// TAMBAHAN: Impor gambar pohon/rumput PNG Anda
import gambarPohonInti from '../assets/sawit-3d.png';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_HA = 159728;
const GAP_HA = 10469;

// Deterministic seeded PRNG so SSR & client render identical SVG (no hydration mismatch).
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Polygon corners (must match SVG below)
// Full HGU:        120,200  580,140  620,460   80,500
// Inti (~80% W):   120,200  470,160  500,470   80,500
// Plasma (~20%):   470,160  580,140  620,460  500,470

// Linear interpolation inside a quad parametrized by (u,v) in [0,1]
function quadPoint(quad, u, v) {
  // quad: [TL, TR, BR, BL]
  const [tl, tr, br, bl] = quad;
  const top = [tl[0] + (tr[0] - tl[0]) * u, tl[1] + (tr[1] - tl[1]) * u];
  const bot = [bl[0] + (br[0] - bl[0]) * u, bl[1] + (br[1] - bl[1]) * u];
  return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v];
}

const INTI_QUAD = [
  [120, 200],
  [470, 160],
  [500, 470],
  [80, 500],
];
const PLASMA_QUAD = [
  [470, 160],
  [580, 140],
  [620, 460],
  [500, 470],
];

function buildTrees() {
  const rand = mulberry32(20240425);
  const trees = [];

  // INTI (green) — fully planted, denser grid
  const iCols = 14;
  const iRows = 9;
  for (let r = 0; r < iRows; r++) {
    for (let c = 0; c < iCols; c++) {
      const u = (c + 0.5) / iCols;
      const v = (r + 0.5) / iRows;
      const [x, y] = quadPoint(INTI_QUAD, u, v);
      trees.push({
        x: x + (rand() - 0.5) * 8,
        y: y + (rand() - 0.5) * 6,
        s: 0.55 + rand() * 0.35,
        zone: "inti",
      });
    }
  }

  // PLASMA (orange) — only ~81% planted, leave clustered gaps
  const pCols = 6;
  const pRows = 9;
  // Reserve some cells as a "grey cluster" (the unplanted 19%)
  const greyCells = new Set();
  // Pick contiguous-ish gap cells in lower portion
  const gapTargets = [
    [4, 5], [5, 5], [4, 6], [5, 6], [3, 7], [4, 7], [5, 7], [4, 8], [5, 8],
    [2, 8], [3, 8],
  ];
  gapTargets.forEach(([c, r]) => greyCells.add(`${c},${r}`));

  for (let r = 0; r < pRows; r++) {
    for (let c = 0; c < pCols; c++) {
      if (greyCells.has(`${c},${r}`)) continue;
      // small additional sparse drop to feel organic (still ~81% overall)
      if (rand() > 0.96) continue;
      const u = (c + 0.5) / pCols;
      const v = (r + 0.5) / pRows;
      const [x, y] = quadPoint(PLASMA_QUAD, u, v);
      trees.push({
        x: x + (rand() - 0.5) * 6,
        y: y + (rand() - 0.5) * 5,
        s: 0.55 + rand() * 0.35,
        zone: "plasma",
      });
    }
  }

  return trees;
}

function buildGreyClusters() {
  // Tidy diagonal-hatched clusters inside plasma quad to represent unrealized 19%.
  const rand = mulberry32(7777);
  const cells = [
    [4, 5], [5, 5], [4, 6], [5, 6], [3, 7], [4, 7], [5, 7], [4, 8], [5, 8],
    [2, 8], [3, 8],
  ];
  const cellW = 1 / 6;
  const cellH = 1 / 9;
  return cells.map(([c, r]) => {
    const pad = 0.06;
    const u0 = c * cellW + cellW * pad;
    const u1 = (c + 1) * cellW - cellW * pad;
    const v0 = r * cellH + cellH * pad;
    const v1 = (r + 1) * cellH - cellH * pad;
    const tl = quadPoint(PLASMA_QUAD, u0, v0);
    const tr = quadPoint(PLASMA_QUAD, u1, v0);
    const br = quadPoint(PLASMA_QUAD, u1, v1);
    const bl = quadPoint(PLASMA_QUAD, u0, v1);
    return {
      points: `${tl[0]},${tl[1]} ${tr[0]},${tr[1]} ${br[0]},${br[1]} ${bl[0]},${bl[1]}`,
      jitter: rand(),
    };
  });
}

function buildAsh() {
  const rand = mulberry32(424242);
  return Array.from({ length: 28 }, () => ({
    x: 80 + rand() * 540,
    y: 100 + rand() * 400,
    r: 0.6 + rand() * 1.4,
    o: 0.35 + rand() * 0.4,
  }));
}

export default function Section7Regulasi() {
  const rootRef = useRef(null);
  const stageRef = useRef(null);

  const bgRef = useRef(null);
  const fogRef = useRef(null);
  const vignetteRef = useRef(null);

  const polyOutlineRef = useRef(null);
  const polyGroupRef = useRef(null);
  const intiFillRef = useRef(null);
  const plasmaFillRef = useRef(null);
  const greyGroupRef = useRef(null);
  const treesGroupRef = useRef(null);
  const timelineBarRef = useRef(null);
  const timelineGroupRef = useRef(null);
  const ashRef = useRef(null);
  const labelTotalRef = useRef(null);
  const label80Ref = useRef(null);
  const label20Ref = useRef(null);
  const label81Ref = useRef(null);
  const labelGapRef = useRef(null);

  const scenesRef = useRef([]);
  const setScene = (i) => (el) => {
    if (el) scenesRef.current[i] = el;
  };

  // Deterministic geometry — computed once, stable between SSR & client.
  const trees = useMemo(buildTrees, []);
  const greyClusters = useMemo(buildGreyClusters, []);
  const ash = useMemo(buildAsh, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const outline = polyOutlineRef.current;
      const length = outline.getTotalLength();
      gsap.set(outline, {
        strokeDasharray: length,
        strokeDashoffset: length,
        opacity: 1,
      });

      gsap.set(intiFillRef.current, { opacity: 0 });
      gsap.set(plasmaFillRef.current, { opacity: 0 });
      gsap.set(greyGroupRef.current, { opacity: 0 });
      gsap.set(treesGroupRef.current, { opacity: 0 });
      gsap.set(timelineGroupRef.current, { opacity: 0 });
      gsap.set(timelineBarRef.current, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(ashRef.current, { opacity: 0 });

      scenesRef.current.forEach((s, i) => {
        gsap.set(s, { opacity: i === 0 ? 1 : 0, y: i === 0 ? 0 : 30 });
      });

      gsap.set(
        [
          labelTotalRef.current,
          label80Ref.current,
          label20Ref.current,
          label81Ref.current,
          labelGapRef.current,
        ],
        { opacity: 0 },
      );

      // breathing
      gsap.to(polyGroupRef.current, {
        y: "+=8",
        duration: 4,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });

      // ash drift
      if (ashRef.current) {
        Array.from(ashRef.current.children).forEach((p, i) => {
          gsap.to(p, {
            y: "-=40",
            x: `+=${(i % 2 === 0 ? 1 : -1) * 12}`,
            opacity: 0.2,
            duration: 4 + (i % 5),
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            delay: i * 0.2,
          });
        });
      }

      const animateCount = (el, from, to, suffix = "", decimals = 0) => {
        const obj = { v: from };
        return gsap.to(obj, {
          v: to,
          ease: "power2.out",
          onUpdate: () => {
            if (el) el.textContent = obj.v.toFixed(decimals) + suffix;
          },
        });
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "+=5200",
          scrub: 1,
          pin: stageRef.current,
          anticipatePin: 1,
        },
      });

      // SCENE 1
      tl.to(outline, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut" }, 0)
        .from(polyGroupRef.current, { scale: 0.85, transformOrigin: "50% 50%", duration: 2, ease: "power3.out" }, 0)
        .to(labelTotalRef.current, { opacity: 1, duration: 0.6 }, 1.2)
        .to(bgRef.current, { backgroundPosition: "50% 30%", duration: 4, ease: "none" }, 0)
        .to(fogRef.current, { opacity: 0.35, duration: 2 }, 0);

      tl.to(scenesRef.current[0], { opacity: 0, y: -30, duration: 0.6 }, 2.4)
        .to(scenesRef.current[1], { opacity: 1, y: 0, duration: 0.8 }, 2.6);

      // SCENE 2 — 80/20
      tl.to(intiFillRef.current, { opacity: 1, duration: 1.2, ease: "power2.out" }, 2.8)
        .from(intiFillRef.current, { scaleX: 0, transformOrigin: "left center", duration: 1.2, ease: "power3.out" }, 2.8)
        .to(plasmaFillRef.current, { opacity: 1, duration: 1.2 }, 3.4)
        .from(plasmaFillRef.current, { scaleX: 0, transformOrigin: "left center", duration: 1.2, ease: "power3.out" }, 3.4)
        .to(label80Ref.current, { opacity: 1, duration: 0.6 }, 3.6)
        .to(label20Ref.current, { opacity: 1, duration: 0.6 }, 4.0)
        .add(animateCount(label80Ref.current.querySelector(".num"), 0, 80, "%"), 3.6)
        .add(animateCount(label20Ref.current.querySelector(".num"), 0, 20, "%"), 4.0);

      tl.to(scenesRef.current[1], { opacity: 0, y: -30, duration: 0.6 }, 5.0)
        .to(scenesRef.current[2], { opacity: 1, y: 0, duration: 0.8 }, 5.2);

      // SCENE 3 — trees grow
      tl.to(polyGroupRef.current, { scale: 1.05, x: -20, duration: 1.5, ease: "power2.inOut" }, 5.0)
        .to(treesGroupRef.current, { opacity: 1, duration: 0.4 }, 5.6);

      // grow inti trees first, plasma after
      const intiTrees = treesGroupRef.current?.querySelectorAll(".tree-inti");
      const plasmaTrees = treesGroupRef.current?.querySelectorAll(".tree-plasma");
      if (intiTrees) {
        tl.from(
          intiTrees,
          {
            scaleY: 0,
            transformOrigin: "center bottom",
            duration: 0.5,
            ease: "power3.out",
            stagger: { each: 0.012, from: "start" },
          },
          5.6,
        );
      }
      if (plasmaTrees) {
        tl.from(
          plasmaTrees,
          {
            scaleY: 0,
            transformOrigin: "center bottom",
            duration: 0.5,
            ease: "power3.out",
            stagger: { each: 0.02, from: "start" },
          },
          6.4,
        );
      }

      tl.to(timelineGroupRef.current, { opacity: 1, duration: 0.5 }, 5.8)
        .to(timelineBarRef.current, { scaleX: 0.81, duration: 2.5, ease: "power2.inOut" }, 5.9)
        .to(label81Ref.current, { opacity: 1, duration: 0.6 }, 6.6)
        .add(animateCount(label81Ref.current.querySelector(".num"), 0, 81, "%"), 6.6);

      tl.to(scenesRef.current[2], { opacity: 0, y: -30, duration: 0.6 }, 8.4)
        .to(scenesRef.current[3], { opacity: 1, y: 0, duration: 0.8 }, 8.6);

      // SCENE 4 — grey clusters appear, hatched
      tl.to(greyGroupRef.current, { opacity: 1, duration: 1.0, ease: "power2.out" }, 8.6);
      const greyCells = greyGroupRef.current?.querySelectorAll(".grey-cell");
      if (greyCells) {
        tl.from(
          greyCells,
          {
            opacity: 0,
            scale: 0.6,
            transformOrigin: "center center",
            duration: 0.5,
            ease: "power2.out",
            stagger: { each: 0.06, from: "center" },
          },
          8.6,
        );
      }
      tl.to(stageRef.current, { filter: "saturate(0.7)", duration: 1.6 }, 8.8)
        .to(labelGapRef.current, { opacity: 1, duration: 0.6 }, 9.4)
        .add(animateCount(labelGapRef.current.querySelector(".num"), 0, GAP_HA, " HA"), 9.4);

      tl.to(scenesRef.current[3], { opacity: 0, y: -30, duration: 0.6 }, 10.6)
        .to(scenesRef.current[4], { opacity: 1, y: 0, duration: 0.8 }, 10.8);

      // SCENE 5 — consequence
      tl.to(bgRef.current, { filter: "brightness(0.35)", duration: 2 }, 10.8)
        .to(stageRef.current, { filter: "saturate(0.4) brightness(0.85)", duration: 2 }, 10.8)
        .to(polyGroupRef.current, { scale: 0.9, x: 0, duration: 2, ease: "power3.inOut" }, 10.8)
        .to(vignetteRef.current, { opacity: 0.85, duration: 2 }, 10.8)
        .to(ashRef.current, { opacity: 1, duration: 1.5 }, 11.2)
        .to(
          [label80Ref.current, label20Ref.current, label81Ref.current, labelTotalRef.current],
          { opacity: 0.15, duration: 1.5 },
          10.8,
        );

      animateCount(labelTotalRef.current.querySelector(".num"), 0, TOTAL_HA, " HA");
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      style={{
        position: "relative",
        width: "100%",
        background: "#0a0d0a",
        color: "#eae6dc",
        fontFamily: '"Grandstander", system-ui, sans-serif',
      }}
    >
      <style>{`
        .story-headline {
          font-family: "Grandstander", system-ui, sans-serif;
          font-weight: 900;
          letter-spacing: -0.02em;
          line-height: 0.95;
          color: #f4efe2;
          text-transform: uppercase;
        }
        .story-kicker {
          font-family: "Grandstander", system-ui, sans-serif;
          font-weight: 700;
          letter-spacing: 0.28em;
          font-size: 11px;
          color: #f57c00;
          text-transform: uppercase;
          display: inline-block;
          padding: 6px 10px;
          border: 1px solid rgba(245,124,0,0.45);
          background: rgba(245,124,0,0.08);
        }
        .story-sub {
          font-weight: 500;
          color: #b8b3a4;
          line-height: 1.55;
          font-size: 17px;
        }
        .story-stat {
          font-family: "Grandstander", system-ui, sans-serif;
          font-weight: 800;
          color: #f4efe2;
        }
        .scene-text {
          position: absolute;
          inset: 0;
          padding: 8vh 5vw;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 22px;
          pointer-events: none;
        }
        .floating-label {
          position: absolute;
          padding: 10px 14px;
          background: rgba(10,13,10,0.78);
          border: 1px solid rgba(244,239,226,0.18);
          backdrop-filter: blur(6px);
          color: #f4efe2;
          font-family: "Grandstander", sans-serif;
          font-weight: 700;
          font-size: 12px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          white-space: nowrap;
        }
        .floating-label .num {
          display: block;
          font-size: 22px;
          letter-spacing: 0;
          margin-top: 2px;
          color: #fff;
        }
        @media (max-width: 900px) {
          .split-grid { grid-template-columns: 1fr !important; }
          .text-panel { width: 100% !important; padding: 4vh 6vw !important; }
          .story-headline { font-size: 36px !important; }
        }
      `}</style>

      <div
        ref={stageRef}
        className="split-grid"
        style={{
          position: "relative",
          width: "100%",
          height: "100vh",
          display: "grid",
          gridTemplateColumns: "38% 62%",
          overflow: "hidden",
        }}
      >
        <div
          ref={bgRef}
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(120% 80% at 50% 30%, #1a2a1c 0%, #0a120b 55%, #050706 100%)",
            backgroundSize: "120% 120%",
            backgroundPosition: "50% 50%",
            zIndex: 0,
          }}
        />
        <div
          ref={fogRef}
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(60% 40% at 30% 20%, rgba(180,200,180,0.18), transparent 60%), radial-gradient(50% 30% at 80% 80%, rgba(120,140,120,0.12), transparent 60%)",
            opacity: 0,
            zIndex: 1,
            pointerEvents: "none",
          }}
        />
        <div
          ref={vignetteRef}
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(80% 80% at 50% 50%, transparent 40%, #000 100%)",
            opacity: 0.4,
            zIndex: 5,
            pointerEvents: "none",
          }}
        />

        {/* LEFT — text */}
        <div
          className="text-panel"
          style={{
            position: "relative",
            zIndex: 4,
            padding: "8vh 4vw",
            borderRight: "1px solid rgba(244,239,226,0.06)",
            background:
              "linear-gradient(90deg, rgba(5,7,6,0.85) 0%, rgba(5,7,6,0.45) 100%)",
          }}
        >
          <div ref={setScene(0)} className="scene-text">
            <h1 className="story-headline" style={{ fontSize: "clamp(40px, 5vw, 68px)" }}>
              Garis<br />Kesepakatan
            </h1>
            <p className="story-sub" style={{ maxWidth: 420 }}>
              Izin diberikan. Sebuah perusahaan diperbolehkan membuka hutan ini —
              dengan salah satu janji hukumnya (UU 39/2014): <span style={{ color: "#f57c00", fontWeight: 700 }}>
              20% dari lahannya (HGU) adalah milik masyarakat (plasma).</span>
            </p>
          </div>

          <div ref={setScene(1)} className="scene-text">
            <h1 className="story-headline" style={{ fontSize: "clamp(40px, 5vw, 68px)" }}>
              <br />Kenyataan Lapangan
            </h1>
            <p className="story-sub" style={{ maxWidth: 420 }}>
              Mengambil contoh kasus Sumatera Selatan, yang seharusnya terdapat 54 ribu hektar kebun plasma dari total 159 ribuan hektar Hak Guna Usaha (HGU).
            </p>
            <div style={{ display: "flex", gap: 28, marginTop: 8 }}>
              <Stat label="Inti (Perusahaan)" value="±105.366 HA" accent="#2e7d32" />
              <Stat label="Plasma (Target)" value="±54.362 HA" accent="#f57c00" />
            </div>
          </div>

          <div ref={setScene(2)} className="scene-text">
            <h1 className="story-headline" style={{ fontSize: "clamp(40px, 5vw, 68px)" }}>
              Realisasi<br />yang<br />Macet
            </h1>
            <p className="story-sub" style={{ maxWidth: 420 }}>
              Penanaman dimulai, tapi tidak terpenuhi selama 10 tahun perusahaan berjalan. Inti perusahaan tertanam
              penuh, sementara hanya <strong>81%</strong> kebun plasma yang benar-benar diwujudkan.
            </p>
            <div style={{ display: "flex", gap: 28, marginTop: 8 }}>
              <Stat label="Realisasi Plasma" value="±43.893 HA" accent="#f57c00" />
              <Stat label="Capaian" value="81% dari target" />
            </div>
          </div>

          <div ref={setScene(3)} className="scene-text">
            <h1 className="story-headline" style={{ fontSize: "clamp(40px, 5vw, 68px)" }}>
              Zona<br />Abu
            </h1>
            <p className="story-sub" style={{ maxWidth: 420 }}>
              Sisa 19% itu menjadi petak-petak telantar — hutan sudah hilang, Data riwayat menunjukkan selama 10 tahun perusahaan masih belum memenuhi kewajibannya.
            </p>
            <div style={{ display: "flex", gap: 28, marginTop: 8 }}>
              <Stat label="Tidak Direalisasi" value="±10.468 HA" accent="#9e9e9e" />
              <Stat label="≈ 19%" value="dari target plasma" />
            </div>
          </div>

          <div ref={setScene(4)} className="scene-text">
            <h1 className="story-headline" style={{ fontSize: "clamp(38px, 4.6vw, 64px)" }}>
              Hutan Hilang.<br />Janji Tidak<br />Terpenuhi.
            </h1>
            <p className="story-sub" style={{ maxWidth: 440 }}>
              Akankah regulasi hanya menjadi saksi bisu deforestasi yang sia-sia?
            </p>
            <div style={{
              marginTop: 12,
              padding: "14px 18px",
              borderLeft: "2px solid #f57c00",
              fontSize: 13,
              color: "#8a8576",
              maxWidth: 420,
              letterSpacing: "0.04em",
            }}>
              Sumber data: Pergub sumatera selatan nomor 33 tahun 2023.
            </div>
          </div>
        </div>

        {/* RIGHT — visual */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <svg
            viewBox="0 0 700 600"
            preserveAspectRatio="xMidYMid meet"
            style={{ width: "100%", height: "100%", display: "block" }}
          >
            <defs>
              <linearGradient id="intiGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3a8a3f" />
                <stop offset="100%" stopColor="#1f5224" />
              </linearGradient>
              <linearGradient id="plasmaGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f59733" />
                <stop offset="100%" stopColor="#b85b00" />
              </linearGradient>
              <pattern id="hatchGrey" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="#2c2c2a" />
                <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(244,239,226,0.32)" strokeWidth="1.2" />
              </pattern>
              <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="0.6" />
              </filter>
            </defs>

            <g ref={polyGroupRef} style={{ transformOrigin: "350px 320px" }}>
              <ellipse cx="350" cy="510" rx="260" ry="22" fill="rgba(0,0,0,0.55)" filter="url(#soft)" />

              <polygon
                ref={intiFillRef}
                points="120,200 470,160 500,470 80,500"
                fill="url(#intiGrad)"
              />
              <polygon
                ref={plasmaFillRef}
                points="470,160 580,140 620,460 500,470"
                fill="url(#plasmaGrad)"
              />

              <polygon
                ref={polyOutlineRef}
                points="120,200 580,140 620,460 80,500"
                fill="none"
                stroke="#f4efe2"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              {/* Trees */}
              <g ref={treesGroupRef}>
                {trees.map((t, i) => {
                  const imgWidth = 24;  // Lebar gambar PNG (sesuaikan jika perlu)
                  const imgHeight = 24; // Tinggi gambar PNG (sesuaikan jika perlu)
                  
                  return (
                    <g
                      key={i}
                      className={t.zone === "inti" ? "tree tree-inti" : "tree tree-plasma"}
                      transform={`translate(${t.x.toFixed(2)} ${t.y.toFixed(2)}) scale(${t.s.toFixed(3)})`}
                    >
                      {/* Menggunakan SATU gambar (gambarPohonInti) untuk SEMUA zona */}
                      <image
                        href={gambarPohonInti}
                        x={-imgWidth / 2} 
                        y={-imgHeight}    
                        width={imgWidth}
                        height={imgHeight}
                        preserveAspectRatio="xMidYMax meet" 
                      />
                    </g>
                  );
                })}
              </g>

              {/* Grey clusters (tidy hatched cells inside plasma) */}
              <g ref={greyGroupRef}>
                {greyClusters.map((g, i) => (
                  <g key={i} className="grey-cell">
                    <polygon
                      points={g.points}
                      fill="url(#hatchGrey)"
                      stroke="rgba(244,239,226,0.45)"
                      strokeWidth="0.8"
                    />
                  </g>
                ))}
              </g>

              {/* corner ticks */}
              {[
                [120, 200],
                [580, 140],
                [620, 460],
                [80, 500],
              ].map(([x, y], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r="3.5" fill="#f4efe2" />
                  <circle cx={x} cy={y} r="8" fill="none" stroke="#f4efe2" strokeOpacity="0.35" />
                </g>
              ))}

              <line x1="580" y1="140" x2="600" y2="100" stroke="#f4efe2" strokeOpacity="0.5" strokeWidth="1" />
              <text x="554" y="96" fill="#f4efe2" fontFamily="Grandstander" fontSize="10" letterSpacing="3">
                BATAS HGU
              </text>

              

              {/* Ash particles */}
              <g ref={ashRef}>
                {ash.map((p, i) => (
                  <circle
                    key={i}
                    cx={p.x.toFixed(2)}
                    cy={p.y.toFixed(2)}
                    r={p.r.toFixed(2)}
                    fill="#d8d2c1"
                    opacity={p.o.toFixed(2)}
                  />
                ))}
              </g>
            </g>
          </svg>

          {/* Floating labels */}
          <div ref={labelTotalRef} className="floating-label" style={{ right: "50%", bottom: "10%" }}>
            Total Area (HGU Agregat)
            <span className="num">±159.728 HA</span>
          </div>
          <div
            ref={label80Ref}
            className="floating-label"
            style={{ left: "22%", top: "32%", borderColor: "rgba(46,125,50,0.6)" }}
          >
            Inti (Perusahaan)
            <span className="num" style={{ color: "#7ed084" }}>0%</span>
          </div>
          <div
            ref={label20Ref}
            className="floating-label"
            style={{ right: "3%", top: "20%", borderColor: "rgba(245,124,0,0.6)" }}
          >
            Plasma (Target)
            <span className="num" style={{ color: "#ffb15a" }}>0%</span>
          </div>
          <div
            ref={label81Ref}
            className="floating-label"
            style={{ right: "3%", top: "40%", borderColor: "rgba(245,124,0,0.7)" }}
          >
            Realisasi Plasma
            <span className="num" style={{ color: "#ffb15a" }}>0%</span>
          </div>
          <div
            ref={labelGapRef}
            className="floating-label"
            style={{ right: "4%", bottom: "10%", borderColor: "rgba(158,158,158,0.7)" }}
          >
            Zona Abu-Abu (Tidak Direalisasi)
            <span className="num" style={{ color: "#cfcfcf" }}>0 HA</span>
          </div>

          {/* Scene indicator */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 18,
              transform: "translateX(-50%)",
              display: "flex",
              gap: 8,
              zIndex: 6,
            }}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                style={{
                  width: 22,
                  height: 2,
                  background: "rgba(244,239,226,0.35)",
                  display: "block",
                }}
              />
            ))}
          </div>
          <div className="absolute top-0 w-full h-48 bg-gradient-to-b from-[#0a0d0a] to-transparent z-[20] pointer-events-none"></div>
          <div className="absolute bottom-0 w-full h-48 bg-gradient-to-t from-[#0a0d0a] to-transparent z-[20] pointer-events-none"></div>
        </div>
      </div>

    </div>
  );
}

function Stat({ label, value, accent, small }) {
  return (
    <div>
      <div
        style={{
          fontSize: 10,
          letterSpacing: "0.2em",
          color: "#8a8576",
          textTransform: "uppercase",
          marginBottom: 6,
        }}
      >
        {label}
      </div>
      <div
        className="story-stat"
        style={{
          fontSize: small ? 13 : 20,
          color: accent ?? "#f4efe2",
          fontWeight: small ? 500 : 800,
        }}
      >
        {value}
      </div>
    </div>
  );
}   