import React, { useEffect, useState, useRef } from 'react';

// --- DATA POLA PIXEL ART (10x10) ---
const PETANI_PATTERN = [
  0,0,0,0,1,1,0,0,0,0,
  0,0,0,1,1,1,1,0,0,0,
  0,0,1,1,1,1,1,1,0,0,
  0,1,1,1,1,1,1,1,1,0,
  1,1,1,1,1,1,1,1,1,1,
  0,0,1,1,0,1,0,1,0,0,
  0,0,0,1,1,1,1,0,0,0,
  0,0,0,0,1,1,0,0,0,0,
  0,0,0,1,1,1,1,0,0,0,
  0,0,1,1,1,1,1,1,0,0,
];

const SOPIR_PATTERN = [
  0,0,1,1,1,1,1,0,0,0,
  0,1,1,1,1,1,1,1,1,0,
  0,0,1,1,1,1,1,1,1,1,
  0,0,1,1,0,1,0,1,0,0,
  0,0,0,1,1,1,1,0,0,0,
  0,0,0,0,1,1,0,0,0,0,
  0,0,1,1,1,1,1,1,0,0,
  0,1,1,1,1,1,1,1,1,0,
  1,1,1,1,1,1,1,1,1,1,
  1,1,0,1,1,1,1,0,1,1,
];

const KARYAWAN_PATTERN = [
  0,0,1,1,1,1,1,1,0,0,
  0,1,1,1,1,1,1,1,1,0,
  1,1,1,1,1,1,1,1,1,1,
  0,0,1,1,0,1,0,1,0,0,
  0,0,0,1,1,1,1,0,0,0,
  0,0,0,0,1,1,0,0,0,0,
  0,0,1,1,1,1,1,1,0,0,
  0,1,1,0,1,1,0,1,1,0,
  1,1,1,0,1,1,0,1,1,1,
  1,1,0,0,0,0,0,0,1,1,
];

// --- PALET WARNA BARU DARI GAMBAR ---
const COLOR_PETANI = '#01f9c6';

const textShadowPetani = `
  0 0 10px rgba(47, 143, 157, 0.6),
  0 0 20px rgba(47, 143, 157, 0.4),
  0 0 40px rgba(47, 143, 157, 0.2)
`;
const COLOR_KARYAWAN = '#eaffff';  // Sage / Hijau Muda
const COLOR_PENDUKUNG = '#fdff00'; 
const COLOR_RASPBERRY = '#ff4466';

const textShadowRaspberry = `
  0 0 3px rgba(255, 255, 255, 0.18),
  0 0 8px rgba(255, 68, 102, 0.35),
  0 0 16px rgba(255, 68, 102, 0.28),
  0 0 28px rgba(255, 68, 102, 0.18)
`;

// --- OPTIMASI EKSTREM: GENERATOR SVG STRING UNTUK GRID ---
const getSvgUri = (pattern, color) => {
  let rects = '';
  pattern.forEach((pixel, i) => {
    if (pixel) {
      const x = i % 10;
      const y = Math.floor(i / 10);
      rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${color}" />`;
    }
  });
  const svgString = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" shape-rendering="crispEdges">${rects}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
};

const SVG_PETANI = getSvgUri(PETANI_PATTERN, COLOR_PETANI);
const SVG_KARYAWAN = getSvgUri(KARYAWAN_PATTERN, COLOR_KARYAWAN);
const SVG_PENDUKUNG = getSvgUri(SOPIR_PATTERN, COLOR_PENDUKUNG);

// --- KOMPONEN PIXEL FACE ---
const PixelFaceAnimated = ({ pattern, color, delayOffset = 0, size = "4px" }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(10, 1fr)',
        gap: '0px',
        width: `calc(${size} * 10)`,
        height: `calc(${size} * 10)`,
      }}>
        {pattern.map((pixel, i) => (
          <div
            key={i}
            className="pixel-dot"
            style={{
              width: size,
              height: size,
              backgroundColor: pixel ? color : 'transparent',
              animationDelay: `${delayOffset + (i * 10)}ms`, 
            }}
          />
        ))}
      </div>
    </div>
  );
};

// --- KOMPONEN UTAMA ---
export default function App() {
  const [mainCount, setMainCount] = useState(0);
  const [progress, setProgress] = useState(0);
  const [windowHeight, setWindowHeight] = useState(800);
  
  // STATE BARU UNTUK HOVER LEGEND & VISIBILITY
  const [hoveredCategory, setHoveredCategory] = useState(null); 
  const [isPage1Visible, setIsPage1Visible] = useState(true);
  
  const containerRef = useRef(null);

  useEffect(() => {
    const styleEl = document.createElement('style');
    styleEl.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Grandstander:wght@700;900&family=Poppins:wght@400;500;600&display=swap');
      
      body { margin: 0; background: #0c0f12; color: white; overflow-x: hidden; }
      
      .pixel-dot {
        opacity: 0;
        transform: scale(0);
        animation: popPixel 0.15s ease-out forwards;
      }
      
      @keyframes popPixel {
        0% { opacity: 0; transform: scale(0); }
        80% { transform: scale(1.2); }
        100% { opacity: 1; transform: scale(1); }
      }

      @keyframes bounceFade {
        0%, 100% { opacity: 0.5; transform: translateY(0); }
        50% { opacity: 1; transform: translateY(5px); }
      }

      /* Animasi mengambang untuk dua kotak keterangan */
      @keyframes floatUpDown {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-12px); }
      }
      
      /* Animasi hover untuk legend box */
      .legend-item {
        transition: all 0.3s ease;
        padding: 8px;
        border-radius: 8px;
        border: 1px solid transparent;
      }
      .legend-item:hover {
        background: rgba(255, 255, 255, 0.05);
        transform: translateX(10px);
        border-color: rgba(255,255,255,0.1);
      }
    `;
    document.head.appendChild(styleEl);
    return () => document.head.removeChild(styleEl);
  }, []);

  // Update windowHeight saat layar di-resize
  useEffect(() => {
    const updateHeight = () => setWindowHeight(window.innerHeight);
    window.addEventListener('resize', updateHeight);
    updateHeight();
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  // Observer Scroll untuk Scrollytelling
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!containerRef.current) return;
      
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const rect = containerRef.current.getBoundingClientRect();
          let p = -rect.top / windowHeight;
          // Progress di-cap dari 0 sampai 3
          p = Math.max(0, Math.min(p, 3));
          setProgress(p);
          ticking = false;
        });
        ticking = true;
      }
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); 
    return () => window.removeEventListener('scroll', handleScroll);
  }, [windowHeight]);

  // Pantau kapan halaman 1 terlihat atau hilang
  useEffect(() => {
    if (progress > 0.8) {
      setIsPage1Visible(false);
    } else if (progress < 0.2) {
      setIsPage1Visible(true);
    }
  }, [progress]);

  // Animasi Hitungan 16,5 Juta - Aman dari gangguan scroll
  useEffect(() => {
    let animationFrameId;
    let timer;

    if (isPage1Visible) {
      // Halaman terlihat, mulai animasi dari awal
      let startTime = null;
      const duration = 2500;
      const targetValue = 16.5;

      const animateCount = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const elapsedTime = timestamp - startTime;
        const p = Math.min(elapsedTime / duration, 1);
        
        // Efek easeOut cubic
        const easeOut = 1 - Math.pow(1 - p, 3); 
        setMainCount(targetValue * easeOut);

        if (p < 1) {
          animationFrameId = requestAnimationFrame(animateCount);
        }
      };

      setMainCount(0); // Set ke nol sebelum mulai
      timer = setTimeout(() => {
        animationFrameId = requestAnimationFrame(animateCount);
      }, 100);
      
    } else {
      // Halaman tidak terlihat, reset angka langsung ke 0
      setMainCount(0);
    }
    
    return () => {
      clearTimeout(timer);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [isPage1Visible]); // Hanya dijalankan saat status visibilitas berubah, bukan setiap pixel di-scroll

  // Generate Murni 330 SVG Statis
  const gridFaces = React.useMemo(() => {
    return Array.from({ length: 330 }).map((_, i) => {
      if (i < 104) return SVG_PETANI;
      if (i < 194) return SVG_KARYAWAN;
      return SVG_PENDUKUNG;
    });
  }, []);

  // --- LOGIKA TRANSFORMASI BERDASARKAN PROGRESS SCROLL ---
  
  // 1. Halaman 1 Fade Out
  let page1Opacity = 1;
  if (progress > 0.2) page1Opacity = Math.max(0, 1 - (progress - 0.2) / 0.6);

  // 2. Grid Zoom IN (Dari Kecil ke Normal) & Fade In
  let gridScale = 0.2; 
  let gridOpacity = 0;
  if (progress > 0.2) {
    const scaleProgress = Math.min((progress - 0.2) / 0.8, 1);
    const easeScale = 1 - Math.pow(1 - scaleProgress, 3); 
    gridScale = 0.2 + (0.8 * easeScale); 
    gridOpacity = scaleProgress; 
  }

  // 3. Posisi Y Kotak Floating Keterangan
  let boxY = 100;
  let boxOpacity = 0;
  if (progress > 1.0) {
    const boxProgress = Math.min((progress - 1.0) / 0.8, 1);
    const easeBox = 1 - Math.pow(1 - boxProgress, 3);
    boxY = 100 - (100 * easeBox); 
    boxOpacity = easeBox;
  }

  return (
    <div ref={containerRef} style={{ height: '300vh', backgroundColor: '#0c0f12', position: 'relative' }}>
      
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>
        
        {/* --- PAGE 1: RINGKASAN BESAR --- */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '10px',
          opacity: page1Opacity, 
          pointerEvents: page1Opacity > 0 ? 'auto' : 'none',
          transform: `translateY(-${(1 - page1Opacity) * 30}px)` 
        }}>
          <div style={{ maxWidth: '900px', width: '100%' }}>
            <h1 style={{ fontFamily: 'Grandstander', fontSize: 'clamp(1.2rem, 3.2vw, 2.5rem)', textAlign: 'center', margin: '0 0 1vh 0', textShadow: '0 4px 20px rgba(0,0,0,0.5)', whiteSpace: 'nowrap' }}>
              Jutaan Orang <span style={{ color: COLOR_RASPBERRY, textShadow: textShadowRaspberry }}>Bergantung</span> pada Sawit
            </h1>
            
            <div style={{ textAlign: 'center', marginBottom: '6vh' }}>
              <span style={{ fontFamily: 'Grandstander', fontSize: 'clamp(4.5rem, 8vw, 6.5rem)', fontWeight: 900, color: COLOR_RASPBERRY, textShadow: textShadowRaspberry, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
                {mainCount.toFixed(1).replace('.', ',')} 
              </span>
              <span style={{ fontSize: '1.4rem', color: COLOR_RASPBERRY, textShadow: textShadowRaspberry, fontWeight: 'bold', marginLeft: '10px' }}>JUTA</span>
              <p style={{ margin: '8px 0 0 0', color: 'rgba(255,255,255,0.6)', fontSize: '1rem', letterSpacing: '0.05em' }}>
                Tenaga Kerja Terserap (2024)
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', flexWrap: 'wrap' }}>
              {/* KIRI: Tenaga Langsung (Diberikan animasi float & efek glowing) */}
              <div style={{ 
                display: 'flex', flexDirection: 'column', width: '260px', 
                animation: 'floatUpDown 4s ease-in-out infinite',
                borderRadius: '12px',
                boxShadow: '0 0 25px rgba(1, 249, 198, 0.3)' // Efek Glow Teal
              }}>
                <div style={{ 
                  background: 'rgba(74, 135, 133, 0.15)', 
                  border: '1px solid rgba(1, 249, 198, 0.4)', // Border lebih terang untuk glow
                  borderBottom: 'none',
                  padding: '25px 20px', borderRadius: '12px 12px 0 0', 
                  display: 'flex', justifyContent: 'center', gap: '0px'
                }}>
                  <PixelFaceAnimated pattern={PETANI_PATTERN} color={COLOR_PETANI} delayOffset={0} size="8px" />
                  <PixelFaceAnimated pattern={KARYAWAN_PATTERN} color={COLOR_KARYAWAN} delayOffset={150} size="8px" />
                </div>
                <div style={{ 
                  background: '#131C15', padding: '16px 20px', borderRadius: '0 0 12px 12px', textAlign: 'center', 
                  border: '1px solid rgba(1, 249, 198, 0.4)', // Border lebih terang untuk glow
                  borderTop: 'none' 
                }}>
                  <div style={{ fontFamily: 'Grandstander', fontWeight: 900, fontSize: '1.5rem', color: '#fff', lineHeight: 1.2 }}>9,7 Juta</div>
                  <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)', marginTop: '4px' }}>Tenaga Kerja Langsung</div>
                </div>
              </div>

              {/* KANAN: Tenaga Tidak Langsung (Diberikan animasi float & efek glowing) */}
              <div style={{ 
                display: 'flex', flexDirection: 'column', width: '260px', 
                animation: 'floatUpDown 4s ease-in-out infinite 2s',
                borderRadius: '12px',
                boxShadow: '0 0 25px rgba(253, 255, 0, 0.25)' // Efek Glow Emas/Kuning
              }}>
                <div style={{ 
                  background: 'rgba(245, 198, 138, 0.15)', 
                  border: '1px solid rgba(253, 255, 0, 0.4)', // Border lebih terang untuk glow
                  borderBottom: 'none',
                  padding: '25px 20px', borderRadius: '12px 12px 0 0', 
                  display: 'flex', justifyContent: 'center'
                }}>
                  <PixelFaceAnimated pattern={SOPIR_PATTERN} color={COLOR_PENDUKUNG} delayOffset={300} size="8px" />
                </div>
                <div style={{ 
                  background: '#1E140F', padding: '16px 20px', borderRadius: '0 0 12px 12px', textAlign: 'center', 
                  border: '1px solid rgba(253, 255, 0, 0.4)', // Border lebih terang untuk glow
                  borderTop: 'none' 
                }}>
                  <div style={{ fontFamily: 'Grandstander', fontWeight: 900, fontSize: '1.5rem', color: '#fff', lineHeight: 1.2 }}>6,8 Juta</div>
                  <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)', marginTop: '4px' }}>Tenaga Kerja Tidak Langsung</div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex flex-col gap-1">
                <p className="text-[10px] text-white/40">
                  Sumber: <a href="https://kemnaker.go.id/news/detail/menaker-jumlah-pekerja-di-industri-sawit-terus-meningkat" target="_blank" rel="noopener noreferrer" className="hover:text-yellow-400 underline transition-colors cursor-pointer relative z-50 pointer-events-auto">Menteri Ketenagakerjaan, Yassierli</a>
                </p>
              </div>

          </div>
        </div>

        {/* --- PAGE 2: GRID MASSAL (Memenuhi Seluruh Layar Penuh) --- */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignContent: 'center', justifyContent: 'center',
          pointerEvents: page1Opacity < 0.5 ? 'auto' : 'none',
        }}>
          {/* Latar Belakang Grid Piksel */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(22, 1fr)',
            gridTemplateRows: 'repeat(15, 1fr)',
            gap: '1vmin',
            width: '100%', 
            height: '100%',
            boxSizing: 'border-box',
            padding: '1.5vmin',
            transform: `scale(${gridScale})`,
            opacity: gridOpacity,
            transformOrigin: 'center center',
            willChange: 'transform, opacity', 
            backfaceVisibility: 'hidden',
          }}>
            {gridFaces.map((svgUri, i) => {
              // Menentukan kategori dari index kotak grid saat ini
              let category = 'pendukung';
              if (i < 104) category = 'petani';
              else if (i < 194) category = 'karyawan';

              // Logika Interaksi Visual Hover
              const isHovered = hoveredCategory === category;
              
              // Menentukan efek bersinar (glow) berdasarkan kategori yang disorot
              let glowEffect = 'none';
              if (isHovered) {
                if (category === 'petani') glowEffect = 'drop-shadow(0px 0px 8px rgba(1, 249, 198, 0.8))';
                else if (category === 'karyawan') glowEffect = 'drop-shadow(0px 0px 8px rgba(234, 255, 255, 0.8))';
                else if (category === 'pendukung') glowEffect = 'drop-shadow(0px 0px 8px rgba(253, 255, 0, 0.8))';
              }

              return (
                <div key={i} style={{ 
                  width: '100%', 
                  height: '100%',
                  backgroundImage: `url("${svgUri}")`,
                  backgroundSize: 'contain',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'center',
                  
                  opacity: hoveredCategory ? (isHovered ? 1 : 0.4) : 0.9,  
                  transform: isHovered ? 'scale(1.15)' : 'scale(1)',
                  filter: glowEffect,
                  transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)', 
                  zIndex: isHovered ? 10 : 1, 
                }} />
              );
            })}
          </div>

          {/* Kotak Keterangan Melayang */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: `translate(-50%, calc(-50% + ${boxY}vh))`,
            background: 'rgba(20, 24, 28, 0.95)', color: 'white', 
            padding: '25px 30px', 
            borderRadius: '12px',
            width: '85%', maxWidth: '420px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)',
            opacity: boxOpacity
          }}>
            <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', margin: '0 0 15px 0', fontFamily: 'Grandstander', fontSize: '1.2rem', fontWeight: 'bold', textAlign: 'center', color: COLOR_RASPBERRY }}>
              Distribusi Tenaga Kerja
            </h3>
            
            <div style={{ display: 'grid', gap: '8px', fontSize: '0.9rem', fontFamily: 'Poppins, sans-serif' }}>
              
              {/* INTERAKSI HOVER PETANI */}
              <div 
                className="legend-item"
                onMouseEnter={() => setHoveredCategory('petani')}
                onMouseLeave={() => setHoveredCategory(null)}
                style={{ 
                  display: 'flex', alignItems: 'center', gap: '15px', cursor: 'pointer',
                  opacity: hoveredCategory && hoveredCategory !== 'petani' ? 0.4 : 1 
                }}
              >
                <div style={{ width: 16, height: 16, borderRadius: '4px', background: COLOR_PETANI, flexShrink: 0, boxShadow: textShadowPetani }}></div> 
                <div><strong style={{ fontSize: '1.05rem', color: COLOR_PETANI }}>5,2 Juta</strong> <br/><span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem' }}>Petani Sawit Rakyat (Swadaya)</span></div>
              </div>

              {/* INTERAKSI HOVER KARYAWAN */}
              <div 
                className="legend-item"
                onMouseEnter={() => setHoveredCategory('karyawan')}
                onMouseLeave={() => setHoveredCategory(null)}
                style={{ 
                  display: 'flex', alignItems: 'center', gap: '15px', cursor: 'pointer',
                  opacity: hoveredCategory && hoveredCategory !== 'karyawan' ? 0.4 : 1 
                }}
              >
                <div style={{ width: 16, height: 16, borderRadius: '4px', background: COLOR_KARYAWAN, flexShrink: 0, boxShadow: '0 0 10px rgba(234, 255, 255, 0.4)' }}></div> 
                <div><strong style={{ fontSize: '1.05rem', color: COLOR_KARYAWAN }}>4,5 Juta</strong> <br/><span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem' }}>Karyawan Perusahaan Perkebunan Negara dan Swasta</span></div>
              </div>

              {/* INTERAKSI HOVER PENDUKUNG */}
              <div 
                className="legend-item"
                onMouseEnter={() => setHoveredCategory('pendukung')}
                onMouseLeave={() => setHoveredCategory(null)}
                style={{ 
                  display: 'flex', alignItems: 'center', gap: '15px', cursor: 'pointer',
                  opacity: hoveredCategory && hoveredCategory !== 'pendukung' ? 0.4 : 1 
                }}
              >
                <div style={{ width: 16, height: 16, borderRadius: '4px', background: COLOR_PENDUKUNG, flexShrink: 0, boxShadow: '0 0 10px rgba(253, 255, 0, 0.4)' }}></div> 
                <div><strong style={{ fontSize: '1.05rem', color: COLOR_PENDUKUNG }}>6,8 Juta</strong> <br/><span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem' }}>Tenaga Kerja Tak Langsung : Supplier Pupuk dan Alat Kantor; Pengangkutan Minyak Sawit Mentah</span></div>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}