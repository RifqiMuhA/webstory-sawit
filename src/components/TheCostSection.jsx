import { useEffect, useRef, useState } from 'react';
import Map, { Source, Layer } from 'react-map-gl/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';

const TILESET_LOSS           = 'nfauleea.16bktauq';
const TILESET_TREECOVER      = 'nfauleea.3q7bz2mi';
const TILESET_OILPALM        = 'nfauleea.76w5anlm';
const TILESET_OILPALM_POINTS = 'nfauleea.6h5s00xp';
const YEAR_START = 2002;
const YEAR_END   = 2023;

// Mapping Berdasarkan Tabel: HISTO_N = Tahun (2000 + N)
const LOSS_DATA = [
  { year: 2002, loss: 47 },  // Dari HISTO_2 (46692)
  { year: 2003, loss: 24 },  // Dari HISTO_3 (23716)
  { year: 2004, loss: 77 },  // Dari HISTO_4 (77330)
  { year: 2005, loss: 80 },  // Dari HISTO_5 (80022)
  { year: 2006, loss: 79 },  // Dari HISTO_6 (79275)
  { year: 2007, loss: 78 },  // Dari HISTO_7 (78434)
  { year: 2008, loss: 83 },  // Dari HISTO_8 (82590)
  { year: 2009, loss: 106 }, // Dari HISTO_9 (106055)
  { year: 2010, loss: 80 },  // Dari HISTO_10 (80217)
  { year: 2011, loss: 81 },  // Dari HISTO_11 (80847)
  { year: 2012, loss: 133 }, // Dari HISTO_12 (132620)
  { year: 2013, loss: 56 },  // Dari HISTO_13 (56426)
  { year: 2014, loss: 99 },  // Dari HISTO_14 (98764)
  { year: 2015, loss: 67 },  // Dari HISTO_15 (66800)
  { year: 2016, loss: 107 }, // Dari HISTO_16 (107284)
  { year: 2017, loss: 78 },  // Dari HISTO_17 (78485)
  { year: 2018, loss: 68 },  // Dari HISTO_18 (68027)
  { year: 2019, loss: 61 },  // Dari HISTO_19 (60928)
  { year: 2020, loss: 60 },  // Dari HISTO_20 (60189)
  { year: 2021, loss: 58 },  // Dari HISTO_21 (58031)
  { year: 2022, loss: 58 },  // Dari HISTO_22 (58435)
  { year: 2023, loss: 87 },  // Dari HISTO_23 (86651)
];

const PLANTATION_DATA = [
  { 
    label: 'Minyak Sawit', 
    pct: 0.75,   // Dominasi 75% dari total area perkebunan
    mha: 7.9,    // Data Berita: 7.9 Juta ha
    color: '#C8F230', 
    darkColor: '#8aaa1a' 
  },
  { 
    label: 'Karet',        
    pct: 0.15,   // Sumatera punya luas karet sekitar 1.5 - 2 Mha
    mha: 1.6,    
    color: '#7ecfa0', 
    darkColor: '#4a9966' 
  },
  { 
    label: 'Kopi',         
    pct: 0.06,   
    mha: 0.6,    
    color: '#c4a882', 
    darkColor: '#8a6e4a' 
  },
  { 
    label: 'Lainnya',      
    pct: 0.04,   
    mha: 0.4,    
    color: '#8899aa', 
    darkColor: '#556677' 
  },
];

const WILDLIFE_HOTSPOTS = [
  { lat: 5.2,  lng: 95.6,  icon: '🐘', label: 'Gajah - Aceh', color: '#FFD700' },
  { lat: 1.6,  lng: 99.2,  icon: '🦧', label: 'Orangutan - Batang Toru', color: '#FF4500' },
  { lat: 0.5,  lng: 101.5, icon: '🐅', label: 'Harimau - Riau', color: '#FF8C00' },
  { lat: -1.2, lng: 102.5, icon: '🐘', label: 'Gajah - Jambi', color: '#FFD700' },
  { lat: -4.1, lng: 103.4, icon: '🐅', label: 'Harimau - Sumsel', color: '#FF8C00' },
  { lat: -5.1, lng: 105.4, icon: '🐘', label: 'Gajah - Way Kambas', color: '#FFD700' },
];

// ─── HOOK ────────────────────────────────────────────────────
function useScrollProgress(containerRef) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const scrollable = containerRef.current.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      setProgress(Math.min(Math.max(-rect.top / scrollable, 0), 1));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [containerRef]);
  return progress;
}

// ─── LINE CHART ───────────────────────────────────────────────
function LineChart({ progress }) {
  const W = 300, H = 150;
  const PAD = { top: 20, right: 15, bottom: 25, left: 35 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  // Skala diubah ke 150 agar fluktuasi data (max 133k) terlihat dinamis
  const maxLoss = 150; 

  const visibleCount = Math.max(1, Math.round(progress * LOSS_DATA.length));
  const visible = LOSS_DATA.slice(0, visibleCount);

  const toX = (year) => PAD.left + ((year - YEAR_START) / (YEAR_END - YEAR_START)) * innerW;
  const toY = (loss) => PAD.top + innerH - (loss / maxLoss) * innerH;

  const linePath = visible.map((d, i) => 
    `${i === 0 ? 'M' : 'L'} ${toX(d.year).toFixed(1)} ${toY(d.loss).toFixed(1)}`
  ).join(' ');

  const areaPath = visible.length > 1 
    ? `${linePath} L ${toX(visible.at(-1).year).toFixed(1)} ${(PAD.top + innerH).toFixed(1)} L ${toX(visible[0].year).toFixed(1)} ${(PAD.top + innerH).toFixed(1)} Z` 
    : '';

  const last = visible.at(-1);

  return (
    <div style={{ width: W, margin: '0 auto' }}>
      <div style={{ 
        fontFamily: "'Poppins', sans-serif", 
        fontSize: '8px', 
        letterSpacing: '2px', 
        color: 'rgba(255,255,255,0.3)', 
        marginBottom: '8px', 
        textTransform: 'uppercase',
        textAlign: 'left'
      }}>
        Kehilangan Tutupan Pohon · Sumatera (kha / thn)
      </div>
      
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff4466" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#ff4466" stopOpacity="0" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Grid Horisontal: Sekarang per 50 unit */}
        {[0, 50, 100, 150].map(v => (
          <g key={v}>
            <line 
              x1={PAD.left} y1={toY(v)} 
              x2={PAD.left + innerW} y2={toY(v)} 
              stroke="rgba(255,255,255,0.08)" 
              strokeWidth="0.5" 
              strokeDasharray="2,4" 
            />
            <text 
              x={PAD.left - 8} y={toY(v) + 3} 
              fill="rgba(255,255,255,0.3)" 
              fontSize="7" 
              textAnchor="end" 
              fontFamily="Poppins, sans-serif"
            >{v}</text>
          </g>
        ))}

        {/* Label Tahun: Diatur agar tidak tumpang tindih */}
        {[2002, 2008, 2014, 2020, 2023].map(y => (
          <text 
            key={y} 
            x={toX(y)} 
            y={PAD.top + innerH + 15} 
            fill="rgba(255,255,255,0.3)" 
            fontSize="7" 
            textAnchor="middle" 
            fontFamily="Poppins, sans-serif"
          >{y}</text>
        ))}

        {/* Area & Line */}
        {areaPath && <path d={areaPath} fill="url(#areaGrad)" />}
        {visible.length > 1 && (
          <path 
            d={linePath} 
            fill="none" 
            stroke="#ff4466" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            filter="url(#glow)" 
          />
        )}

        {/* Pointer & Tooltip */}
        {last && (
          <g>
            <circle 
              cx={toX(last.year)} 
              cy={toY(last.loss)} 
              r="3.5" 
              fill="#ff4466" 
            />
            {/* Tooltip logic: geser ke kiri jika sudah di akhir grafik agar tidak terpotong */}
            <g transform={`translate(${last.year > 2018 ? -50 : 0}, -28)`}>
              <rect 
                x={toX(last.year) - 2} 
                y={toY(last.loss)} 
                width={48} 
                height={18} 
                rx={4} 
                fill="rgba(20, 10, 15, 0.95)" 
                stroke="rgba(255, 68, 102, 0.4)" 
                strokeWidth="1" 
              />
              <text 
                x={toX(last.year) + 22} 
                y={toY(last.loss) + 12} 
                fill="#ff8099" 
                fontSize="9" 
                fontFamily="Poppins, sans-serif" 
                fontWeight="700" 
                textAnchor="middle"
              >
                {last.loss}k ha
              </text>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}

// ─── STAT ROW ─────────────────────────────────────────────────
function StatRow({ label, value, color, barProgress }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
        <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '9px', color: 'rgba(255,255,255,0.3)', letterSpacing: '1px' }}>{label}</span>
        <span style={{ fontFamily: "'Grandstander', cursive", fontSize: '13px', fontWeight: '700', color }}>{value}</span>
      </div>
      <div style={{ height: '1.5px', background: 'rgba(255,255,255,0.07)', borderRadius: '1px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${Math.min(barProgress * 100, 100)}%`, background: `linear-gradient(90deg, ${color}66, ${color})`, borderRadius: '1px', transition: 'width 0.12s ease', boxShadow: `0 0 6px ${color}55` }} />
      </div>
    </div>
  );
}

// ─── NARASI PANEL (Scene 1) ───────────────────────────────────
// ─── NARASI PANEL (Scene 1) ───────────────────────────────────
function NarasiPanel({ progress, visible }) {
  const isScrolling = progress > 0.04;
  
  // 1. Ambil data tahun aktif dari progress
  const currentYear = Math.round(YEAR_START + progress * (YEAR_END - YEAR_START));
  
  // 2. Cari data loss untuk tahun tersebut dari array LOSS_DATA
  const currentData = LOSS_DATA.find(d => d.year === currentYear) || LOSS_DATA[0];
  
  // 3. Hitung Kumulatif Loss (untuk narasi di bawah)
  // Ini menghitung total loss dari 2002 sampai tahun yang sedang tampil
  const currentIndex = LOSS_DATA.findIndex(d => d.year === currentYear);
  const cumulativeLoss = LOSS_DATA.slice(0, currentIndex + 1).reduce((acc, cur) => acc + cur.loss, 0);
  
  // Total kumulatif 2002-2023 adalah ~1,708 (berdasarkan tabel GEE)
  const TOTAL_KUMULATIF_2023 = 1708; 

  return (
    <div style={{
      position: 'absolute', top: 0, right: 0, bottom: 0,
      width: 'min(400px, 38vw)',
      display: 'flex', flexDirection: 'column', justifyContent: 'center',
      padding: '0 52px 0 0', zIndex: 20, pointerEvents: 'none',
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateX(0)' : 'translateX(-20px)',
      transition: 'opacity 0.7s ease, transform 0.7s ease',
    }}>
      {/* SECTION 1: BASELINE (UTUH) */}
      <div style={{
        position: 'absolute', top: '50%', width: '100%', paddingRight: '52px',
        transform: isScrolling ? 'translateY(calc(-50% - 16px))' : 'translateY(-50%)',
        opacity: isScrolling ? 0 : 1,
        transition: 'opacity 0.7s ease, transform 0.7s ease',
      }}>
        <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: '9px', letterSpacing: '3.5px', color: 'rgba(100,220,200,0.55)', marginBottom: '14px', textTransform: 'uppercase' }}>Baseline · 2002</div>
        <div style={{ fontFamily: "'Grandstander', cursive", fontSize: 'clamp(34px, 3.8vw, 50px)', fontWeight: '900', color: '#fff', lineHeight: 1.05, marginBottom: '14px' }}>
          Sumatera<br /><span style={{ color: '#64DCC8', textShadow: '0 0 28px rgba(100,220,200,0.35)' }}>Utuh</span>
        </div>
        <p style={{ fontFamily: "'Poppins', sans-serif", fontSize: 'clamp(11px, 1vw, 13px)', color: 'rgba(255,255,255,0.48)', lineHeight: 1.75, margin: '0 0 22px' }}>
          Rimba Sumatera membentang sebagai salah satu ekosistem tropis terkaya di dunia — rumah bagi jutaan spesies dan miliaran ton karbon tersimpan.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '36px' }}>
          {[
            { label: 'Total Daratan', value: '47.3 Juta ha' }, 
            { label: 'Tutupan Hutan Awal', value: '~60%' }, 
            { label: 'Luas Tutupan Hutan', value: '28.4 Juta ha' }
          ].map(({ label, value }) => (
            <div key={label} style={{ display: 'flex', gap: '12px', alignItems: 'baseline' }}>
              <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '9px', color: 'rgba(255,255,255,0.28)', letterSpacing: '1px', width: '110px', flexShrink: 0 }}>{label}</span>
              <span style={{ fontFamily: "'Grandstander', cursive", fontSize: '14px', fontWeight: '700', color: '#64DCC8' }}>{value}</span>
            </div>
          ))}
        </div>
        
        {/* Scroll Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', opacity: 0.4 }}>
          <div style={{ width: '18px', height: '30px', border: '1.5px solid rgba(255,255,255,0.35)', borderRadius: '9px', display: 'flex', justifyContent: 'center', paddingTop: '5px' }}>
            <div style={{ width: '2.5px', height: '5px', background: 'white', borderRadius: '2px', animation: 'scrollDot 1.5s ease-in-out infinite' }} />
          </div>
          <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '9px', color: 'rgba(255,255,255,0.45)', letterSpacing: '2.5px' }}>SCROLL UNTUK MELIHAT PERUBAHAN</span>
        </div>
      </div>

      {/* SECTION 2: ANIMATED LOSS (SCROLLING) */}
      <div style={{ 
        opacity: isScrolling ? 1 : 0, 
        transform: isScrolling ? 'translateY(0)' : 'translateY(18px)', 
        transition: 'opacity 0.7s ease, transform 0.7s ease', 
        display: 'flex', flexDirection: 'column', gap: '24px', paddingRight: '52px' 
      }}>
        <div>
          <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: '8px', letterSpacing: '3px', color: 'rgba(255,255,255,0.28)', marginBottom: '2px' }}>TAHUN BERJALAN</div>
          <div style={{ fontFamily: "'Grandstander', cursive", fontSize: 'clamp(48px, 5.5vw, 72px)', fontWeight: '900', color: '#ff4466', lineHeight: 1, textShadow: '0 0 40px rgba(255,60,90,0.4)' }}>
            {currentYear}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Nilai lossKha sekarang mengambil data riil tahunan, bukan linear progress */}
          <StatRow 
            label="Kehilangan Tutupan Pohon" 
            value={`${currentData.loss}k ha`} 
            color="#ff4466" 
            barProgress={currentData.loss / 150} 
          />
          <StatRow 
            label="Kumulatif Kehilangan" 
            value={`${(cumulativeLoss / 1000).toFixed(1)}jt ha`} 
            color="#ffaa44" 
            barProgress={cumulativeLoss / TOTAL_KUMULATIF_2023} 
          />
        </div>

        <LineChart progress={progress} />

        <div style={{ borderLeft: '1.5px solid rgba(255,68,102,0.25)', paddingLeft: '14px' }}>
          <p style={{ fontFamily: "'Poppins', sans-serif", fontSize: 'clamp(10px, 0.95vw, 12.5px)', color: 'rgba(255,255,255,0.45)', lineHeight: 1.8, margin: 0 }}>
            Kehilangan hutan berlangsung <span style={{ color: 'rgba(255,255,255,0.82)', fontWeight: 600 }}>tahun demi tahun</span>. Sejak 2002, Sumatera telah kehilangan <span style={{ color: '#ff4466', fontWeight: 600 }}>{(cumulativeLoss/1000).toFixed(1)} juta hektar</span> tutupan pohon. Angka ini terus bertambah seiring degradasi lahan yang tak terkendali.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── TREE STUMP CHART ─────────────────────────────────────────
function TreeStumpChart({ animProgress }) {
  const size = 200; const cx = size / 2, cy = size / 2;
  const outerR = 80, innerR = 30;
  const rings = [25, 19, 13, 8, 4];
  let cumAngle = -Math.PI / 2;
  const slices = PLANTATION_DATA.map((d) => {
    const clamped = d.pct * 2 * Math.PI * Math.min(animProgress, 1);
    const startAngle = cumAngle; cumAngle += d.pct * 2 * Math.PI;
    const endAngle = startAngle + clamped;
    const x1 = cx + outerR * Math.cos(startAngle), y1 = cy + outerR * Math.sin(startAngle);
    const x2 = cx + outerR * Math.cos(endAngle),   y2 = cy + outerR * Math.sin(endAngle);
    const ix1 = cx + innerR * Math.cos(startAngle), iy1 = cy + innerR * Math.sin(startAngle);
    const ix2 = cx + innerR * Math.cos(endAngle),   iy2 = cy + innerR * Math.sin(endAngle);
    const largeArc = clamped > Math.PI ? 1 : 0;
    const midAngle = startAngle + clamped / 2;
    const lx = cx + ((outerR + innerR) / 2) * Math.cos(midAngle);
    const ly = cy + ((outerR + innerR) / 2) * Math.sin(midAngle);
    return { ...d, path: `M ${ix1} ${iy1} L ${x1} ${y1} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2} ${y2} L ${ix2} ${iy2} A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix1} ${iy1} Z`, lx, ly, clamped };
  });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
      <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: '8px', letterSpacing: '2.5px', color: 'rgba(255,255,255,0.28)', textTransform: 'uppercase' }}>Komposisi Perkebunan · Sumatera</div>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <radialGradient id="woodGrad" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#3d2010" /><stop offset="100%" stopColor="#1a0c04" /></radialGradient>
          <filter id="stumpShadow"><feDropShadow dx="0" dy="3" stdDeviation="6" floodColor="rgba(0,0,0,0.8)" /></filter>
          {PLANTATION_DATA.map((d, i) => (<radialGradient key={i} id={`sg${i}`} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor={d.color} stopOpacity="0.95" /><stop offset="100%" stopColor={d.darkColor} stopOpacity="0.9" /></radialGradient>))}
        </defs>
        <circle cx={cx} cy={cy} r={outerR + 7} fill="#1a0c04" filter="url(#stumpShadow)" />
        <circle cx={cx} cy={cy} r={outerR + 5} fill="#2a1508" />
        <circle cx={cx} cy={cy} r={outerR + 2} fill="#3d2010" />
        <circle cx={cx} cy={cy} r={outerR} fill="url(#woodGrad)" />
        {rings.map((r, i) => (<circle key={i} cx={cx} cy={cy} r={innerR + r} fill="none" stroke={`rgba(80,40,15,${0.12 + i * 0.04})`} strokeWidth="1" />))}
        {slices.map((s, i) => (
          <g key={i}>
            <path d={s.path} fill={`url(#sg${i})`} opacity={animProgress > 0.05 ? 1 : 0} style={{ transition: 'opacity 0.3s ease' }} />
            <path d={s.path} fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth="0.7" />
            {s.clamped > 0.35 && animProgress > 0.2 && (<text x={s.lx} y={s.ly + 1} textAnchor="middle" dominantBaseline="middle" fontFamily="Grandstander, cursive" fontWeight="700" fontSize={i === 0 ? '10' : '7'} fill={i === 0 ? '#1a1a1a' : 'rgba(255,255,255,0.85)'}>{Math.round(s.pct * 100)}%</text>)}
          </g>
        ))}
        <circle cx={cx} cy={cy} r={innerR} fill="#0d0602" />
        <circle cx={cx} cy={cy} r={innerR - 4} fill="#1a0c04" />
        <circle cx={cx} cy={cy} r={innerR - 9} fill="#0d0602" />
        {[0, 30, 60, 90, 120, 150].map(deg => { const rad = (deg * Math.PI) / 180; return <line key={deg} x1={cx + (innerR - 6) * Math.cos(rad)} y1={cy + (innerR - 6) * Math.sin(rad)} x2={cx + (outerR - 2) * Math.cos(rad)} y2={cy + (outerR - 2) * Math.sin(rad)} stroke="rgba(0,0,0,0.07)" strokeWidth="0.5" />; })}
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', width: '100%' }}>
        {PLANTATION_DATA.map((d, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '9px', opacity: animProgress > i * 0.2 ? 1 : 0, transform: animProgress > i * 0.2 ? 'translateX(0)' : 'translateX(-8px)', transition: 'opacity 0.4s ease, transform 0.4s ease' }}>
            <div style={{ width: '9px', height: '9px', borderRadius: '2px', background: d.color, flexShrink: 0, boxShadow: i === 0 ? `0 0 7px ${d.color}88` : 'none' }} />
            <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '10px', color: i === 0 ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.45)', flex: 1 }}>{d.label}</span>
            <span style={{ fontFamily: "'Grandstander', cursive", fontSize: '11px', fontWeight: '700', color: d.color }}>{d.mha} Mha</span>
            <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '9px', color: 'rgba(255,255,255,0.28)', width: '28px', textAlign: 'right' }}>{Math.round(d.pct * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── DRIVER PANEL (Scene 2) ───────────────────────────────────
function DriverPanel({ sceneProgress, visible }) {
  return (
    <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: 'min(420px, 40vw)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 52px 0 0', zIndex: 20, pointerEvents: 'none', opacity: visible ? 1 : 0, transform: visible ? 'translateX(0)' : 'translateX(24px)', transition: 'opacity 0.8s ease, transform 0.8s ease' }}>
      <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: '8px', letterSpacing: '4px', color: 'rgba(200,242,48,0.5)', textTransform: 'uppercase', marginBottom: '12px' }}>Sang Pendorong</div>
      <div style={{ fontFamily: "'Grandstander', cursive", fontSize: 'clamp(26px, 2.8vw, 36px)', fontWeight: '900', color: '#fff', lineHeight: 1.1, marginBottom: '8px' }}>
        Di balik<br /><span style={{ color: '#C8F230', textShadow: '0 0 24px rgba(200,242,48,0.35)' }}>warna merah itu</span>
      </div>
      <p style={{ fontFamily: "'Poppins', sans-serif", fontSize: 'clamp(11px, 1vw, 13px)', color: 'rgba(255,255,255,0.45)', lineHeight: 1.75, margin: '0 0 28px' }}>
        Di Sumatera, jenis area perkebunan terbesar adalah <span style={{ color: '#C8F230', fontWeight: 600 }}>minyak sawit</span>, membentang <span style={{ color: 'rgba(255,255,255,0.85)', fontWeight: 600 }}>7.9 Mha</span> dan mencakup <span style={{ color: '#C8F230', fontWeight: 600 }}>21%</span> dari luas daratan. Ini adalah pendorong utama di balik transformasi lanskap hutan kita.
      </p>
      <TreeStumpChart animProgress={sceneProgress} />
    </div>
  );
}

// ─── CO2 PANEL (Scene 3) ──────────────────────────────────────
function HorizBarChart({ sceneProgress }) {
  const totalW = 280, midX = 140, barH = 26;
  const toW = (val) => (val / 0.045) * 140;
  const emisiGt  = 0.034 * Math.min(sceneProgress * 1.8, 1);
  const serapGt  = 0.026 * Math.min(sceneProgress * 1.8, 1);
  const netGt    = 0.0083 * Math.min(sceneProgress * 1.8, 1);
  const gridVals = [-0.045,-0.025,-0.005,0,0.005,0.025,0.045];
  return (
    <div style={{ width: totalW }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
          <span style={{ fontSize: '20px' }}>🌿</span>
          <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '7px', color: 'rgba(80,200,120,0.7)', letterSpacing: '1px' }}>CO₂ absorbed</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
          <span style={{ fontSize: '20px' }}>🪵</span>
          <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '7px', color: 'rgba(255,100,100,0.7)', letterSpacing: '1px' }}>CO₂ released</span>
        </div>
      </div>
      <svg width={totalW} height={108} viewBox={`0 0 ${totalW} 108`}>
        <defs>
          <filter id="barGlow"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        {gridVals.map((v, i) => {
          const x = midX + (v / 0.045) * 140;
          return (<g key={i}><line x1={x} y1={0} x2={x} y2={88} stroke="rgba(255,255,255,0.06)" strokeWidth="0.7" strokeDasharray="3,4"/><text x={x} y={100} textAnchor="middle" fill="rgba(255,255,255,0.2)" fontSize="6" fontFamily="Poppins, sans-serif">{v===0?'0':''}</text></g>);
        })}
        <line x1={midX} y1={0} x2={midX} y2={88} stroke="rgba(255,255,255,0.18)" strokeWidth="1"/>
        <rect x={midX - toW(serapGt)} y={6} width={toW(serapGt)} height={barH} fill="#2d6e3e" rx="2" filter="url(#barGlow)"/>
        <text x={midX - toW(serapGt) - 4} y={6 + barH/2 + 4} textAnchor="end" fill="rgba(255,255,255,0.5)" fontSize="8" fontFamily="Grandstander, cursive" fontWeight="700">PENGHILANGAN</text>
        <rect x={midX} y={6} width={toW(emisiGt)} height={barH} fill="#8b1a1a" rx="2" filter="url(#barGlow)"/>
        <text x={midX + toW(emisiGt) + 4} y={6 + barH/2 + 4} textAnchor="start" fill="rgba(255,255,255,0.5)" fontSize="8" fontFamily="Grandstander, cursive" fontWeight="700">EMISI</text>
        <rect x={midX} y={44} width={toW(netGt)} height={barH * 0.75} fill="#c45c7a" rx="2" opacity="0.85"/>
        <text x={midX + toW(netGt) + 4} y={44 + (barH*0.75)/2 + 4} textAnchor="start" fill="rgba(255,255,255,0.35)" fontSize="7" fontFamily="Poppins, sans-serif">NET EMISSIONS</text>
        <text x={midX} y={106} textAnchor="middle" fill="rgba(255,255,255,0.18)" fontSize="6.5" fontFamily="Poppins, sans-serif">GtCO₂e/year</text>
      </svg>
    </div>
  );
}

function CO2Panel({ sceneProgress, visible }) {
  // Animasi progress p (0 sampai 1)
  const p = Math.min(sceneProgress * 1.8, 1);
  
  // Data Agregat 10 Provinsi Sumatera (MtCO2e/tahun)
  const emisiSumatera = 438.9; 
  const serapSumatera = 210.9;
  const netSumatera   = 228.0;

  const emisiVal = Math.round(p * emisiSumatera);
  const serapVal = Math.round(p * serapSumatera);
  const netVal   = (p * netSumatera).toFixed(1);

  return (
    <div style={{ 
      position: 'absolute', top: 0, right: 0, bottom: 0, 
      width: 'min(400px, 38vw)', display: 'flex', flexDirection: 'column', 
      justifyContent: 'center', padding: '0 44px 0 0', zIndex: 20, 
      pointerEvents: 'none', opacity: visible ? 1 : 0, 
      transform: visible ? 'translateX(0)' : 'translateX(24px)', 
      transition: 'opacity 0.8s ease, transform 0.8s ease' 
    }}>
      <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: '8px', letterSpacing: '4px', color: 'rgba(255,80,80,0.55)', textTransform: 'uppercase', marginBottom: '10px' }}>
        Napas yang Menyesakkan
      </div>
      
      <div style={{ fontFamily: "'Grandstander', cursive", fontSize: 'clamp(22px, 2.4vw, 30px)', fontWeight: '900', color: '#fff', lineHeight: 1.1, marginBottom: '16px' }}>
        Apa yang dilepas<br />
        <span style={{ color: '#ff4444', textShadow: '0 0 20px rgba(255,60,60,0.4)' }}>
          jauh lebih besar
        </span> dari yang diserap
      </div>

      <p style={{ fontFamily: "'Poppins', sans-serif", fontSize: 'clamp(10px, 0.9vw, 12px)', color: 'rgba(255,255,255,0.45)', lineHeight: 1.8, margin: '0 0 18px' }}>
        Antara <strong style={{ color: 'rgba(255,255,255,0.8)' }}>2001</strong> dan <strong style={{ color: 'rgba(255,255,255,0.8)' }}>2024</strong>, hutan di Sumatera mengemisikan <span style={{ color: '#ff4444', fontWeight: 600 }}>{emisiVal} MtCO₂e/tahun</span>, dan menyerap <span style={{ color: '#44cc88', fontWeight: 600 }}>−{serapVal} MtCO₂e/tahun</span>. 
        <br/><br/>
        Ini merupakan <span style={{ color: '#ff8844', fontWeight: 600 }}>net carbon source</span> sebesar <span style={{ color: '#ff8844', fontWeight: 600 }}>{netVal} MtCO₂e/tahun</span>.
      </p>

      {/* Kirim data agregat ke chart agar bar-nya sinkron */}
      <HorizBarChart 
        sceneProgress={sceneProgress} 
        emisi={emisiVal} 
        serap={serapVal} 
        net={netVal} 
      />

      <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {[{ color: '#44cc88', arrow: '↘', label: 'Menyerap CO₂', sub: 'Carbon Sink' }, { color: '#ff4444', arrow: '↗', label: 'Melepas CO₂', sub: 'Carbon Source' }].map(item => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '16px', color: item.color, textShadow: `0 0 8px ${item.color}88` }}>{item.arrow}</span>
            <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '10px', color: 'rgba(255,255,255,0.5)' }}>
              <span style={{ color: item.color, fontWeight: 600 }}>{item.label}</span> · {item.sub}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Komponen Ikon Satwa yang "Timbul"
function WildlifeMarkers({ visible, mapRef }) {
  const [coords, setCoords] = useState([]);

  useEffect(() => {
    if (!visible) return;
    const map = mapRef.current?.getMap();
    
    const updatePositions = () => {
      const newCoords = WILDLIFE_HOTSPOTS.map(spot => {
        const pos = map.project([spot.lng, spot.lat]);
        return { ...spot, x: pos.x, y: pos.y };
      });
      setCoords(newCoords);
    };

    map.on('move', updatePositions);
    updatePositions();
    return () => map.off('move', updatePositions);
  }, [visible, mapRef]);

  if (!visible) return null;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 15 }}>
      {coords.map((spot, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: spot.x,
            top: spot.y,
            transform: 'translate(-50%, -50%)',
            fontSize: '28px',
            // Efek Timbul dan Menyala
            filter: `drop-shadow(0 0 10px rgba(255, 255, 255, 1)) drop-shadow(0 0 20px rgba(0,0,0,0.8))`,
            animation: 'heartbeat 2s ease-in-out infinite',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}
        >
          <span>{spot.icon}</span>
          <div style={{ 
            fontSize: '8px', 
            color: spot.color, 
            fontFamily: 'Poppins', 
            fontWeight: 600,
            background: 'rgba(0,0,0,0.7)',
            padding: '2px 6px',
            borderRadius: '4px',
            marginTop: '4px',
            whiteSpace: 'nowrap'
          }}>
            {spot.label}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── WILDLIFE PANEL (Scene 4) ─────────────────────────────────
function WildlifePanel({ visible, sceneProgress }) {
  const p = Math.min((sceneProgress || 0) * 2, 1);

  const hotspots = [
    { icon: '🐘', species: 'Gajah Sumatera', lokasi: 'Aceh · Jantho', status: 'Kritis', color: '#FFD700', konflik: '324 kasus/thn' },
    { icon: '🦧', species: 'Orangutan Tapanuli', lokasi: 'Tapanuli · Batang Toru', status: 'Kritis', color: '#FF4500', konflik: 'Populasi < 800' },
    { icon: '🐅', species: 'Harimau Sumatera', lokasi: 'Riau · Jambi · Sumsel', status: 'Terancam', color: '#FF8C00', konflik: '40–80 kasus/thn' },
  ];

  return (
    <div style={{
      position: 'absolute', top: 0, right: 0, bottom: 0,
      width: 'min(420px, 40vw)',
      display: 'flex', flexDirection: 'column', justifyContent: 'center',
      padding: '0 52px 0 0', zIndex: 20, pointerEvents: 'none',
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateX(0)' : 'translateX(24px)',
      transition: 'opacity 0.8s ease, transform 0.8s ease',
    }}>
      {/* Label */}
      <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: '8px', letterSpacing: '4px', color: 'rgba(255,215,0,0.5)', textTransform: 'uppercase', marginBottom: '12px' }}>
        Keanekaragaman yang Terancam
      </div>

      {/* Headline */}
      <div style={{ fontFamily: "'Grandstander', cursive", fontSize: 'clamp(24px, 2.6vw, 34px)', fontWeight: '900', color: '#fff', lineHeight: 1.1, marginBottom: '10px' }}>
        Rumah yang<br />
        <span style={{ color: '#FFD700', textShadow: '0 0 24px rgba(255,215,0,0.4)' }}>kian menyempit</span>
      </div>

      {/* Sub */}
      <p style={{ fontFamily: "'Poppins', sans-serif", fontSize: 'clamp(10px, 0.9vw, 12px)', color: 'rgba(255,255,255,0.42)', lineHeight: 1.8, margin: '0 0 22px' }}>
        Fragmentasi hutan memutus jalur jelajah satwa. Konflik manusia–satwa meningkat drastis di{' '}
        <span style={{ color: 'rgba(255,255,255,0.82)', fontWeight: 600 }}>Aceh, Riau, dan Lampung</span>.
        Spesies seperti Orangutan Tapanuli kini di ambang kepunahan akibat hilangnya benteng terakhir mereka.
      </p>

      {/* Hotspot cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {hotspots.map((h, i) => {
          const cardOpacity = p > i * 0.28 ? 1 : 0;
          const cardShift   = p > i * 0.28 ? '0px' : '12px';
          return (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              background: 'rgba(255,255,255,0.04)',
              border: `1px solid ${h.color}22`,
              borderLeft: `2.5px solid ${h.color}88`,
              borderRadius: '8px',
              padding: '10px 14px',
              opacity: cardOpacity,
              transform: `translateX(${cardShift})`,
              transition: `opacity 0.5s ease ${i * 0.12}s, transform 0.5s ease ${i * 0.12}s`,
            }}>
              <span style={{
                fontSize: '26px',
                filter: `drop-shadow(0 0 8px #ffffffff)`,
                animation: 'heartbeat 2.2s ease-in-out infinite',
                animationDelay: `${i * 0.4}s`,
                flexShrink: 0,
              }}>{h.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Grandstander', cursive", fontSize: '12px', fontWeight: '700', color: h.color, marginBottom: '2px' }}>
                  {h.species}
                </div>
                <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: '9px', color: 'rgba(255,255,255,0.38)', letterSpacing: '0.5px' }}>
                  {h.lokasi}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: '8px', color: h.color, letterSpacing: '1px', fontWeight: 600 }}>
                  {h.status}
                </div>
                <div style={{ fontFamily: "'Poppins', sans-serif", fontSize: '8px', color: 'rgba(255,255,255,0.25)', marginTop: '2px' }}>
                  {h.konflik}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Penutup */}
      <div style={{
        marginTop: '18px',
        borderLeft: '1.5px solid rgba(255,215,0,0.2)',
        paddingLeft: '14px',
        opacity: p > 0.7 ? 1 : 0,
        transform: p > 0.7 ? 'translateY(0)' : 'translateY(10px)',
        transition: 'opacity 0.6s ease, transform 0.6s ease',
      }}>
        <p style={{ fontFamily: "'Poppins', sans-serif", fontSize: 'clamp(10px, 0.9vw, 11.5px)', color: 'rgba(255,255,255,0.38)', lineHeight: 1.8, margin: 0 }}>
          Ketika hutan menghilang, bukan hanya pohon yang hilang —
          seluruh ekosistem, jalur migrasi, dan generasi satwa ikut musnah bersamanya.
        </p>
      </div>
    </div>
  );
}

// ─── MAPBOX MAP ───────────────────────────────────────────────
function MapboxMap({ scrollProgress, isScene2, scene2Progress, isScene3, scene3Progress, externalMapRef }) {
  const mapRef = externalMapRef || useRef(null);

  const onMapLoad = () => {
  const map = mapRef.current?.getMap();
  if (!map) return;

  const sz = 64;

  const addPalmIcon = () => {
    const a3 = document.createElement('canvas');
    a3.width = sz; a3.height = sz;
    const ctx3 = a3.getContext('2d');
    ctx3.font = '48px serif';
    ctx3.textAlign = 'center'; ctx3.textBaseline = 'middle';
    ctx3.fillText('🌴', sz / 2, sz / 2);
    const d3 = ctx3.getImageData(0, 0, sz, sz);
    if (map.hasImage('palm-icon')) map.removeImage('palm-icon');
    map.addImage('palm-icon', { width: sz, height: sz, data: d3.data });
    map.triggerRepaint();
  };

  addPalmIcon();

  map.on('styleimagemissing', (e) => {
    if (e.id === 'palm-icon') addPalmIcon();
  });
};

  const lossThreshold = scrollProgress > 0.02 ? Math.round(scrollProgress * 23) : 0;
  const treecoverOpacity = scrollProgress > 0.05 ? Math.max(0.55, 1 - scrollProgress * 0.35) : 1;
  const lossOpacity = scrollProgress > 0.05 ? Math.min(0.95, (scrollProgress - 0.05) * 2.8) : 0;
  const oilPalmOpacity = isScene2 ? Math.min(1, scene2Progress * 2) : isScene3 ? Math.max(0, 0.92 - scene3Progress * 8) : 0;

  const treecoverPaint = {
    'raster-opacity': treecoverOpacity,
    'raster-color-mix': [255, 0, 0, 0],
    'raster-color-range': [0, 100],
    'raster-color': ['interpolate', ['linear'], ['raster-value'], 0, 'rgba(0,0,0,0)', 5, 'rgba(20,60,50,0.2)', 25, 'rgba(35,120,90,0.55)', 55, 'rgba(50,180,140,0.8)', 100, 'rgba(70,210,170,1.0)'],
    'raster-resampling': 'nearest',
  };

  const lossStops = [0.5, 'rgba(0,0,0,0)'];
  if (lossThreshold >= 1)  lossStops.push(1,  'rgba(255,210,215,0.65)');
  if (lossThreshold >= 4)  lossStops.push(4,  'rgba(255,170,185,0.75)');
  if (lossThreshold >= 8)  lossStops.push(8,  'rgba(255,120,145,0.82)');
  if (lossThreshold >= 12) lossStops.push(12, 'rgba(255,80,110,0.88)');
  if (lossThreshold >= 16) lossStops.push(16, 'rgba(220,45,75,0.92)');
  if (lossThreshold >= 20) lossStops.push(20, 'rgba(180,20,45,0.95)');
  if (lossThreshold >= 22) lossStops.push(22, 'rgba(140,10,30,0.97)');

  const lossPaint = {
    'raster-opacity': lossOpacity,
    'raster-color-mix': [255, 0, 0, 0],
    'raster-color-range': [0, 23],
    'raster-color': ['step', ['raster-value'], 'rgba(0,0,0,0)', ...lossStops],
    'raster-resampling': 'nearest',
  };

  return (
    <Map
      ref={mapRef}
      onLoad={onMapLoad}
      mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
      initialViewState={{
        longitude: 105,
        latitude: -0.9,
        zoom: 5.3,
        pitch: 28,
        bearing: -1,
      }}
      style={{ width: "100%", height: "100%" }}
      mapStyle="mapbox://styles/mapbox/satellite-v9"
      projection="globe"
      fog={{
        color: "rgba(1,6,8,0.98)",
        "high-color": "rgba(1,6,8,1)",
        "horizon-blend": 0.12,
        "space-color": "#010608",
        "star-intensity": 0.75,
        range: [0.5, 12],
      }}
      scrollZoom={false}
      dragPan={false}
      dragRotate={false}
      doubleClickZoom={false}
      touchZoomRotate={false}
      keyboard={false}
    >
      <Source
        id="treecover-src"
        type="raster"
        url={`mapbox://${TILESET_TREECOVER}`}
        tileSize={256}
      >
        <Layer id="treecover-layer" type="raster" paint={treecoverPaint} />
      </Source>
      <Source
        id="loss-src"
        type="raster"
        url={`mapbox://${TILESET_LOSS}`}
        tileSize={256}
      >
        <Layer id="loss-layer" type="raster" paint={lossPaint} />
      </Source>
      <Source
        id="oilpalm-src"
        type="raster"
        url={`mapbox://${TILESET_OILPALM}`}
        tileSize={256}
      >
        <Layer
          id="oilpalm-layer"
          type="raster"
          paint={{
            "raster-opacity": oilPalmOpacity,
            "raster-color-mix": [255, 0, 0, 0],
            "raster-color-range": [0, 255],
            "raster-color": [
              "interpolate",
              ["linear"],
              ["raster-value"],
              0,
              "rgba(0,0,0,0)",
              100,
              "rgba(0,0,0,0)",
              128,
              "rgba(200,242,48,0.3)",
              180,
              "rgba(200,242,48,0.7)",
              220,
              "rgba(220,255,80,0.88)",
              255,
              "rgba(240,255,120,1.0)",
            ],
            "raster-resampling": "nearest",
          }}
        />
      </Source>
      <Source
        id="oilpalm-points-src"
        type="vector"
        url={`mapbox://${TILESET_OILPALM_POINTS}`}
      >
        <Layer
          id="oilpalm-icons"
          type="symbol"
          source-layer="oilpalm_points-6lztwb"
          layout={{
            "icon-image": "palm-icon",
            "icon-size": [
              "interpolate",
              ["linear"],
              ["zoom"],
              5,
              0.18,
              7,
              0.3,
              9,
              0.48,
            ],
            "icon-allow-overlap": false,
            "icon-anchor": "bottom",
          }}
          paint={{ "icon-opacity": oilPalmOpacity }}
        />
      </Source>
    </Map>
  );
}

// ─── SCROLL TIMELINE ──────────────────────────────────────────
function ScrollTimeline({ progress, isScene2, isScene3, visible = true }) {
  const currentYear = Math.round(YEAR_START + progress * (YEAR_END - YEAR_START));
  return (
    <div style={{ position: 'absolute', left: '40px', bottom: '48px', zIndex: 20, display: 'flex', alignItems: 'center', gap: '10px', pointerEvents: visible ? 'auto' : 'none', opacity: visible ? 1 : 0, transition: 'opacity 0.5s ease' }}>
      
      <div style={{ width: '1.5px', height: '80px', background: 'rgba(255,255,255,0.1)', borderRadius: '1px', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: `${progress * 100}%`, background: 'linear-gradient(180deg, #64DCC8, #ff4466)', borderRadius: '1px', transition: 'height 0.1s ease' }} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <span style={{ fontFamily: "'Grandstander', cursive", fontSize: '18px', fontWeight: '900', color: progress > 0.04 ? '#ff4466' : '#64DCC8', transition: 'color 0.5s ease', textShadow: progress > 0.04 ? '0 0 16px rgba(255,68,102,0.5)' : '0 0 16px rgba(100,220,200,0.4)' }}>{currentYear}</span>
        <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '7px', letterSpacing: '2px', color: 'rgba(255,255,255,0.22)' }}>1 SCROLL = 1 TAHUN</span>
      </div>
   
    </div>
  );
}

// ─── GREENHOUSE DOME ──────────────────────────────────────────
function CO2BubbleOverlay({ visible, mapRef, progress }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const bubblesRef = useRef([]);
  const frameRef = useRef(0);

  // Koordinat area loss Sumatera (approx bounding boxes zona deforestasi tinggi)
  // Dalam lon/lat — akan dikonversi ke pixel via Mapbox project()
  const lossZones = [
    // Riau — paling parah
    [101.5, -0.2], [102.1, -0.8], [101.8, -1.4], [102.8, -0.5], [103.2, -1.0],
    [100.9, 0.3],  [101.2, 0.8],  [102.5, -2.0], [103.0, -1.8], [101.0, -1.0],
    [100.5, 0.3],  [101.5, 0.8],  [102.5, -2.0], [103.5, -1.8], [101.7, -1.0],
    // Sumatera Selatan
    [104.5, -2.5], [105.0, -3.2], [103.8, -2.8], [104.2, -3.8], [103.5, -3.5],
    [104.5, -2.4], [105.0, -3.1], [103.8, -2.5], [104.2, -3.5], [103.5, -3.7],
    // Jambi
    [103.0, -2.2], [102.5, -2.8], [103.8, -1.5], [102.2, -1.8], [103.5, -2.5],
    [103.1, -2.2], [102.6, -2.8], [103.7, -1.5], [102.1, -1.8], [103.6, -2.5],
    // Kalimantan Barat (border)
    [109.5, 0.2],  [109.8, -0.3], [110.2, 0.5],
    // Sumatera Utara
    [99.5, 2.5],   [99.8, 3.0],   [98.8, 2.8],   [100.2, 2.2],
    // Aceh selatan
    [97.5, 3.8],   [97.8, 4.2],   [98.2, 3.5],
    [97.6, 3.8],   [97.9, 4.2],   [98.3, 3.5],
    // Lampung
    [105.2, -4.5], [105.5, -5.0], [104.8, -4.8],
    [103.2, -4.5], [103.5, -5.0], [104.8, -4.8],
    [105.2, -4.5], [103.5, -2.0], [104.8, -3.8],
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Init bubbles dari lossZones
    const initBubbles = () => {
      bubblesRef.current = lossZones.map((coord, i) => ({
        lon: coord[0] + (Math.random() - 0.5) * 0.3,
        lat: coord[1] + (Math.random() - 0.5) * 0.3,
        r: 3 + Math.random() * 5,
        vy: -(0.4 + Math.random() * 0.6),
        vx: (Math.random() - 0.5) * 0.15,
        life: Math.random(),
        maxLife: 0.8 + Math.random() * 0.4,
        offsetY: 0,
        offsetX: 0,
        delay: Math.random() * 3,
        active: false,
      }));
    };
    initBubbles();

    const animate = (timestamp) => {
      const map = mapRef.current?.getMap();
      const ctx = canvas.getContext('2d');
      if (!ctx) { animRef.current = requestAnimationFrame(animate); return; }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!visible || !map) {
        animRef.current = requestAnimationFrame(animate);
        return;
      }

      const intensity = Math.min(progress * 2.5, 1);
      frameRef.current += 0.016;

      bubblesRef.current.forEach((b, i) => {
        // Aktivasi bertahap berdasarkan delay
        if (frameRef.current < b.delay) return;

        // Konversi lon/lat → pixel
        const px = map.project([b.lon, b.lat]);
        if (!px) return;

        const baseX = px.x + b.offsetX;
        const baseY = px.y + b.offsetY;

        // Update posisi
        b.life += 0.008;
        b.offsetY += b.vy;
        b.offsetX += b.vx;

        // Reset kalau sudah habis
        if (b.life > b.maxLife) {
          b.life = 0;
          b.offsetY = 0;
          b.offsetX = 0;
          b.r = 3 + Math.random() * 5;
          b.vy = -(0.4 + Math.random() * 0.6);
          b.vx = (Math.random() - 0.5) * 0.15;
          b.delay = frameRef.current + Math.random() * 2;
          return;
        }

        const lifeRatio = b.life / b.maxLife;
        const fadeIn  = Math.min(lifeRatio * 5, 1);
        const fadeOut = lifeRatio > 0.6 ? 1 - (lifeRatio - 0.6) / 0.4 : 1;
        const alpha   = fadeIn * fadeOut * intensity * 0.85;

        if (alpha <= 0.01) return;

        // Grow sedikit saat naik
        const currentR = b.r * (1 + lifeRatio * 0.4);

        // Draw bubble
        ctx.beginPath();
        ctx.arc(baseX, baseY, currentR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Inner glow
        const grad = ctx.createRadialGradient(baseX, baseY, 0, baseX, baseY, currentR);
        grad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.25})`);
        grad.addColorStop(0.6, `rgba(255, 255, 255, ${alpha * 0.1})`);
        grad.addColorStop(1,   `rgba(255, 255, 255, 0)`);
        ctx.beginPath();
        ctx.arc(baseX, baseY, currentR, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Label CO₂ di beberapa bubble besar
        if (b.r > 6 && lifeRatio > 0.15 && lifeRatio < 0.75) {
          ctx.font = `bold ${Math.round(currentR * 0.8)}px Poppins, sans-serif`;
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('CO₂', baseX, baseY);
        }
      });

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [visible, progress, mapRef]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute', inset: 0,
        width: '100%', height: '100%',
        zIndex: 8, pointerEvents: 'none',
        opacity: visible ? 1 : 0,
        transition: 'opacity 1s ease',
      }}
    />
  );
}


// ─── MAIN ─────────────────────────────────────────────────────
export default function TheCostSection() {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const scrollProgress = useScrollProgress(containerRef);

  // Pecah progress menjadi 4 bagian (0.25 masing-masing)
  const isScene1 = scrollProgress < 0.25;
  const isScene2 = scrollProgress >= 0.25 && scrollProgress < 0.50;
  const isScene3 = scrollProgress >= 0.50 && scrollProgress < 0.75;
  const isScene4 = scrollProgress >= 0.75; // Scene Satwa

  // Progress individu untuk animasi internal tiap scene (0 sampai 1)
  const scene1Progress = Math.min(1, scrollProgress / 0.25);
  const scene2Progress = isScene2 ? (scrollProgress - 0.25) / 0.25 : (scrollProgress >= 0.5 ? 1 : 0);
  const scene3Progress = isScene3 ? (scrollProgress - 0.50) / 0.25 : (scrollProgress >= 0.75 ? 1 : 0);
  const scene4Progress = isScene4 ? (scrollProgress - 0.75) / 0.25 : 0;

  const titleLabel = isScene4 ? "BENTENG TERAKHIR" : (isScene3 ? "SANG PENDORONG" : (isScene2 ? "NAPAS YANG SESAK" : "KONDISI AWAL"));
  const titleColor = isScene4 ? "#FFD700" : (isScene3 ? "#C8F230" : (isScene2 ? "#ff4444" : "#64DCC8"));

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Grandstander:wght@700;900&family=Poppins:wght@300;400;600&display=swap');
        .cost-outer { position: relative; height: 1800vh; background: #010608; }
        .cost-sticky { position: sticky; top: 0; height: 100vh; width: 100%; overflow: hidden; }
        @keyframes scrollDot { 0%,100%{transform:translateY(0);opacity:1}50%{transform:translateY(7px);opacity:0.25} }
        @keyframes arrowPulse { 0%,100%{opacity:0.5;transform:scale(0.9)}50%{opacity:1;transform:scale(1.15)} }
        @keyframes heartbeat { 0%,100%{transform:scale(1)}30%{transform:scale(1.18)}60%{transform:scale(0.95)} }
        .mapboxgl-canvas { outline: none !important; }
        .mapboxgl-ctrl-bottom-left,.mapboxgl-ctrl-bottom-right { display: none !important; }
      `}</style>

      <div ref={containerRef} className="cost-outer">
        <div className="cost-sticky">

          <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
            <MapboxMap 
              scrollProgress={scene1Progress} 
              isScene2={isScene2} scene2Progress={scene2Progress} 
              isScene3={isScene3} scene3Progress={scene3Progress} 
              externalMapRef={mapRef} 
            />
            <WildlifeMarkers visible={isScene4} mapRef={mapRef} />
          </div>

          <div style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none', background: 'radial-gradient(ellipse 82% 82% at 42% 52%, transparent 55%, rgba(1,6,8,0.88) 100%)' }} />
          <div style={{ position: 'absolute', inset: 0, zIndex: 6, pointerEvents: 'none', background: 'linear-gradient(90deg, transparent 38%, rgba(1,6,8,0.72) 62%, rgba(1,6,8,0.97) 100%)' }} />

          <NarasiPanel progress={scene1Progress} visible={!isScene2 && !isScene3 && !isScene4} />
          <DriverPanel sceneProgress={scene2Progress} visible={isScene2} />
          <CO2Panel sceneProgress={scene3Progress} visible={isScene3} />
          {<WildlifePanel visible={isScene4} sceneProgress={scene4Progress} />}

          {/* Greenhouse dome overlay */}
          <CO2BubbleOverlay visible={isScene3} mapRef={mapRef} progress={scene3Progress} />
          <ScrollTimeline progress={scene1Progress} isScene2={isScene2} isScene3={isScene3} visible={!isScene2 && !isScene3 && !isScene4} />

        </div>
        {/* TAMBAHAN: TIRAI GRADASI PENYAMBUNG ANTAR SECTION */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '25vh', /* Ketinggian gradasi, bisa dibesarkan jika kurang halus */
          background: 'linear-gradient(to bottom, transparent 0%, #010c04 100%)',
          zIndex: 30, /* Pastikan berada di atas background angkasa */
          pointerEvents: 'none'
        }} />
      </div>
    </>
  );
}