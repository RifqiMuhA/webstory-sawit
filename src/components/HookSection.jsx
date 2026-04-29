import { useEffect, useRef, useState } from 'react';
import PrabowoImage from '../assets/prabs.jpeg';
import WowoAudio    from '../assets/wowo3.mp3';

const QUOTE_LINES = [
  '"Dunia membutuhkan kelapa sawit kita.',
  'Komoditas ini sudah jadi sesuatu yang',
  'strategis. Kebun-kebun itu harus dijaga,',
  'bahkan diperluas.',
  'Tidak perlu takut dengan deforestasi—',
  'kelapa sawit juga pohon."',
];

const HIGHLIGHT = ['strategis', 'diperluas', 'tidak perlu takut', 'kelapa sawit juga pohon'];

function applyHighlight(line) {
  let out = line;
  HIGHLIGHT.forEach(w => {
    out = out.replace(
      new RegExp(`(${w})`, 'gi'),
      // UBAH: Warna highlight diubah menjadi biru cerah
      `<mark style="background:none;color:#5AC8D8;font-weight:600;font-style:italic;letter-spacing:0.01em;">$1</mark>`
    );
  });
  return out;
}

// Stable star positions
const STARS = Array.from({ length: 70 }, (_, i) => ({
  left:    ((i * 137.508) % 100).toFixed(2),
  top:     ((i * 97.32)   % 100).toFixed(2),
  size:    (((i * 31) % 14) / 10 + 0.4).toFixed(1),
  opacity: (((i * 53) % 38) / 100 + 0.05).toFixed(2),
  dur:     (((i * 17) % 26) / 10 + 2.5).toFixed(1),
  delay:   (((i * 13) % 28) / 10).toFixed(1),
}));

const WAVEFORM = Array.from({ length: 36 }, (_, i) => ({
  h: Math.max(3, 3 + Math.sin(i * 0.75) * 7 + Math.cos(i * 1.4) * 4),
}));

// ── Hook: useFadeUp ────────────────────────────────────────────────────────────
function useFadeUp(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

// ── FadeUp wrapper ─────────────────────────────────────────────────────────────
const FadeUp = ({ children, delay = 0, duration = 0.75, distance = 32, style = {}, as: Tag = 'div' }) => {
  const [ref, inView] = useFadeUp(0.12);
  return (
    <Tag
      ref={ref}
      style={{
        opacity:    inView ? 1 : 0,
        transform:  inView ? 'translateY(0px)' : `translateY(${distance}px)`,
        transition: `opacity ${duration}s cubic-bezier(0.22,1,0.36,1) ${delay}s, transform ${duration}s cubic-bezier(0.22,1,0.36,1) ${delay}s`,
        ...style,
      }}
    >
      {children}
    </Tag>
  );
};

// ── AudioPlayer ───────────────────────────────────────────────────────────────
const AudioPlayer = ({ visible }) => {
  const audioRef   = useRef(null);
  const [playing,  setPlaying]  = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime  = () => setProgress((audio.currentTime / audio.duration) * 100 || 0);
    const onEnded = () => { setPlaying(false); setProgress(0); };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnded);
    return () => { audio.removeEventListener('timeupdate', onTime); audio.removeEventListener('ended', onEnded); };
  }, []);

  const toggle = () => {
    if (!audioRef.current) return;
    playing ? audioRef.current.pause() : audioRef.current.play();
    setPlaying(v => !v);
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      marginTop: '22px',
      opacity:    visible ? 1 : 0,
      transform:  visible ? 'translateY(0)' : 'translateY(12px)',
      transition: 'opacity 0.7s ease 0.2s, transform 0.7s ease 0.2s',
    }}>
      <audio ref={audioRef} src={WowoAudio} preload="auto" />

      <button onClick={toggle} style={{
        width: '38px', height: '38px', borderRadius: '50%', flexShrink: 0,
        // UBAH: Border dan background diubah ke RGB biru (90,200,216)
        border: '1.5px solid rgba(90,200,216,0.45)',
        background: playing ? 'rgba(90,200,216,0.15)' : 'rgba(90,200,216,0.06)',
        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 0.25s',
      }}>
        {playing
          /* UBAH: Warna ikon SVG diubah ke biru */
          ? <svg width="11" height="13" viewBox="0 0 11 13"><rect x="0.5" y="0.5" width="3" height="12" rx="1" fill="#5AC8D8"/><rect x="7" y="0.5" width="3" height="12" rx="1" fill="#5AC8D8"/></svg>
          : <svg width="11" height="13" viewBox="0 0 11 13"><polygon points="1.5,0.5 10.5,6.5 1.5,12.5" fill="#5AC8D8"/></svg>
        }
      </button>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '2px', height: '22px' }}>
        {WAVEFORM.map((bar, i) => {
          const active = (i / WAVEFORM.length) * 100 < progress;
          return (
            <div key={i} style={{
              width: '2.5px',
              height: `${bar.h}px`,
              borderRadius: '2px',
              // UBAH: Warna baris audio aktif diubah ke biru
              background: active ? '#5AC8D8' : 'rgba(255,255,255,0.13)',
              transition: 'background 0.1s',
              transform: playing && active ? `scaleY(${1 + Math.sin(Date.now() / 200 + i) * 0.3})` : 'scaleY(1)',
              transformOrigin: 'center',
            }} />
          );
        })}
      </div>

    </div>
  );
};

// ── HookSection ───────────────────────────────────────────────────────────────
const HookSection = () => {
  const sectionRef  = useRef(null);
  const [visible,       setVisible]      = useState(false);
  const [typedLines,    setTypedLines]   = useState([]);
  const [currentLine,   setCurrentLine]  = useState(0);
  const [currentChar,   setCurrentChar]  = useState(0);
  const [showAttrib,    setShowAttrib]   = useState(false);
  const [showNarrative, setShowNarrative] = useState(false);

const fadeUp = (delay = 0) => ({
  opacity: visible ? 1 : 0,
  transform: visible ? 'translateY(0px)' : 'translateY(40px)',
  transition: `all 0.8s cubic-bezier(0.22,1,0.36,1) ${delay}s`
});

  // Photo fade-up ref
  const [photoRef, photoInView] = useFadeUp(0.1);

  // ── CSS ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    const el = document.createElement('style');
    el.textContent = `
      @keyframes hookStarTwinkle {
        0%, 100% { opacity: 0.08; }
        50%       { opacity: 0.55; }
      }
      @keyframes cursorBlink {
        0%, 100% { opacity: 1; }
        50%       { opacity: 0; }
      }
      @keyframes narrativeGlow {
        /* UBAH: Efek glow background diganti ke RGB biru cerah */
        0%, 100% { box-shadow: 0 4px 24px rgba(0,0,0,0.6), 0 0 18px rgba(90,200,216,0.10); }
        50%       { box-shadow: 0 4px 32px rgba(0,0,0,0.6), 0 0 28px rgba(90,200,216,0.20); }
      }
    `;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  // ── Intersection observer (triggers typewriter) ───────────────────────────
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { 
        if (e.isIntersecting) { 
          setVisible(true); 
          // obs.disconnect(); // Dihapus agar sensor tetap menyala
        } else {
          // TAMBAHAN: Reset semua state saat keluar dari layar
          setVisible(false);
          setTypedLines([]);
          setCurrentLine(0);
          setCurrentChar(0);
          setShowAttrib(false);
          setShowNarrative(false);
        }
      },
      { threshold: 0.15 }
    );
    if (sectionRef.current) obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, []);

  // ── Typewriter ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!visible) return;
    if (currentLine >= QUOTE_LINES.length) {
      const t1 = setTimeout(() => setShowAttrib(true), 350);
      const t2 = setTimeout(() => setShowNarrative(true), 800);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
    const line = QUOTE_LINES[currentLine];
    if (currentChar < line.length) {
      const t = setTimeout(() => {
        setTypedLines(prev => {
          const up = [...prev];
          up[currentLine] = (up[currentLine] || '') + line[currentChar];
          return up;
        });
        setCurrentChar(c => c + 1);
      }, 5);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => { setCurrentLine(l => l + 1); setCurrentChar(0); }, 160);
      return () => clearTimeout(t);
    }
  }, [visible, currentLine, currentChar]);

  const quoteComplete = currentLine >= QUOTE_LINES.length;

  return (
   <section
  ref={sectionRef}
  style={{
    minHeight: '100vh',
    position: 'relative',
    overflow: 'hidden',
    /* UBAH: Warna background base menjadi biru sangat gelap (biru malam) */
    backgroundColor: '#01040c',
    background: `
      /* UBAH: Gradien radial diubah ke nuansa biru dan cyan */
      radial-gradient(circle at 20% 50%, rgba(30,45,90,0.2) 0%, transparent 50%),
      radial-gradient(circle at 80% 30%, rgba(20,80,160,0.1) 0%, transparent 50%),
      radial-gradient(circle at 50% 90%, rgba(10,30,80,0.2) 0%, transparent 60%),
      #01040c
    `,
    color: '#fff',
    display: 'flex',
  }}
>

      {/* Stars */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none' }}>
        {STARS.map((s, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: `${s.left}%`, top: `${s.top}%`,
            width: `${s.size}px`, height: `${s.size}px`,
            borderRadius: '50%', background: 'white',
            opacity: s.opacity,
            animation: `hookStarTwinkle ${s.dur}s ${s.delay}s ease-in-out infinite`,
          }} />
        ))}
      </div>


      {/* ═══ LAYOUT ═══ */}
      <div style={{ display: 'flex', width: '100%', zIndex: 10, gap: 0, background: 'transparent' }}>

        {/* ─── LEFT: Quote ─── */}
        <div style={{
          flex: 1,
          padding: 'clamp(60px,9vh,110px) clamp(32px,5vw,80px)',
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
        }}>

          {/* Label — fade up, delay 0s */}
          <FadeUp delay={0} duration={0.7} distance={24}>
            <div  style={{
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  marginBottom: '24px',
  ...fadeUp(0.2)
}}>
              {/* UBAH: Garis pemisah kecil diubah menjadi biru */}
              <div style={{ width: '28px', height: '1px', background: '#5AC8D8' }} />
              <span style={{
                fontSize: '0.68rem', letterSpacing: '3px',
                // UBAH: Warna label diubah menjadi biru
                color: '#5AC8D8', textTransform: 'uppercase',
                fontFamily: 'Poppins, sans-serif',
              }}>Pernyataan Pembuka</span>
            </div>
          </FadeUp>

          {/* Typewriter quote — fade up, delay 0.2s */}
          <FadeUp delay={0.2} duration={0.9} distance={28}>
            <div style={{ minHeight: '260px' }}>
              {QUOTE_LINES.map((_, i) => (
  <h2
    key={i}
    style={{
      fontFamily: 'serif',
      fontSize: '1.8rem',
      margin: '5px 0',
      lineHeight: 1.4,
      ...fadeUp(0.4 + i * 0.15) // 🔥 stagger per baris
    }}
  >
                  {typedLines[i]
                    ? <span dangerouslySetInnerHTML={{ __html: applyHighlight(typedLines[i]) }} />
                    : null
                  }
                  {i === currentLine && !quoteComplete && (
                    <span style={{
                      display: 'inline-block', width: '2px', height: '1em',
                      // UBAH: Warna kursor tik berkedip diubah ke biru
                      background: '#5AC8D8', marginLeft: '2px', verticalAlign: 'middle',
                      animation: 'cursorBlink 0.7s infinite',
                    }} />
                  )}
                </h2>
              ))}
            </div>
          </FadeUp>

          {/* Attribution — Muncul dari awal bersamaan dengan animasi masuk */}
          <div style={{
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0)' : 'translateY(20px)',
            transition: 'opacity 0.75s cubic-bezier(0.22,1,0.36,1) 0.4s, transform 0.75s cubic-bezier(0.22,1,0.36,1) 0.4s', 
            marginTop: '28px',
          }}>
            {/* UBAH: Garis pembatas di bawah diubah ke biru transparan */}
            <div style={{ width: '36px', height: '1.5px', background: 'rgba(90,200,216,0.4)', marginBottom: '12px' }} />
            <p style={{
              fontFamily: 'Poppins, sans-serif',
              fontStyle: 'italic', color: 'rgba(255,255,255,0.45)', margin: 0,
              fontSize: 'clamp(0.78rem, 1.2vw, 0.9rem)',
              fontWeight: 700,
            }}>Prabowo Subianto</p>
            <p style={{
              fontFamily: 'Poppins, sans-serif',
              fontSize: '0.7rem', color: 'rgba(255,255,255,0.28)', marginTop: '3px', fontWeight: 700,
            }}>Musrenbangnas · Jakarta · 30.12.2024</p>
            
            <AudioPlayer visible={visible} />
          </div>

          
        </div>

        {/* ─── RIGHT: Portrait — fade up on scroll ─── */}
        <div
          ref={photoRef}
          style={{
            width: '47%', position: 'relative', overflow: 'hidden', flexShrink: 0,
            opacity:    photoInView ? 1 : 0,
            transform:  photoInView ? 'translateY(0px)' : 'translateY(40px)',
            transition: 'opacity 1.2s cubic-bezier(0.22,1,0.36,1) 0.15s, transform 1.2s cubic-bezier(0.22,1,0.36,1) 0.15s',
          }}
        >



          <img
  src={PrabowoImage}
  alt="Prabowo Subianto"
  style={{
    width: '95%',
    height: '95%',
    objectFit: 'cover',
    objectPosition: 'center top',
    margin: '0 auto',
    display: 'block',
    filter: 'grayscale(25%) brightness(0.82) contrast(1.08) saturate(0.9)',
    WebkitMaskImage: 'linear-gradient(to right, transparent, black 40%, black 85%, transparent)',
    maskImage: 'linear-gradient(to right, transparent, black 40%, black 85%, transparent)',

    // 🔥 FADE DI FOTO (kiri-kanan + atas-bawah)
    WebkitMaskImage: `
  linear-gradient(to right, transparent, black 15%, black 75%, transparent),
  linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)
`,
    WebkitMaskComposite: 'destination-in',
    maskImage: `
      linear-gradient(to right, transparent, black 40%, black 70%, transparent),
      linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)
    `,
    maskComposite: 'intersect',
  }}
/>

          {/* Editorial label — fade up */}
          <div style={{
            position: 'absolute', bottom: '36px', right: '32px',
            textAlign: 'right', zIndex: 3,
            opacity: showAttrib ? 1 : 0,
            transform: showAttrib ? 'translateY(0)' : 'translateY(16px)',
            transition: 'opacity 0.8s cubic-bezier(0.22,1,0.36,1) 0.3s, transform 0.8s cubic-bezier(0.22,1,0.36,1) 0.3s',
          }}>
            
          </div>

          {/* Corner frame decoration */}
<div style={{ 
  position: 'absolute', 
  top: '20px', 
  right: '20px', 
  width: '40px', 
  height: '40px', 
  zIndex: 3,
  // UBAH: Sudut frame hiasan diubah ke biru transparan
  borderTop: '1.5px solid rgba(90,200,216,0.3)', 
  borderRight: 'none',
  borderLeft: 'none', 
  borderBottom: 'none' 
}} />
        </div>

      </div>
      <div style={{
  position: 'absolute', top: 0, left: 0, right: 0, height: '25%', zIndex: 1, pointerEvents: 'none',
  // UBAH: Gradien hitam diubah sedikit ke arah biru gelap
  background: 'linear-gradient(to bottom, rgba(1,4,12,0.8) 0%, transparent 100%)',
}} />
    </section>
  );
};

export default HookSection;