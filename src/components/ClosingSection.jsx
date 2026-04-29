import { useEffect, useRef, useState } from 'react';
import HutanImage from '../assets/hutan2.png';

const ClosingSection = () => {
  const sectionRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const styleEl = document.createElement('style');
    styleEl.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&family=Inter:wght@300;400;700&family=Poppins:wght@300;400;600&display=swap');

      @keyframes punchlineFade {
        from { opacity: 0; transform: translateY(14px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes closingGlow {
        0%, 100% { text-shadow: 0 2px 24px rgba(0,0,0,0.12); }
        50%       { text-shadow: 0 4px 44px rgba(0,0,0,0.22); }
      }
    `;
    document.head.appendChild(styleEl);
    return () => document.head.removeChild(styleEl);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect   = el.getBoundingClientRect();
      const height = el.offsetHeight;
      const p = Math.max(0, Math.min(1, -rect.top / (height - window.innerHeight)));
      setScrollProgress(p);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (scrollProgress > 0.08  && phase < 1) setPhase(1);
    if (scrollProgress > 0.28  && phase < 2) setPhase(2);
    if (scrollProgress > 0.52  && phase < 3) setPhase(3);
    if (scrollProgress > 0.72  && phase < 4) setPhase(4);
  }, [scrollProgress, phase]);

  const p = scrollProgress;

  // 1. Ubah background dasar jadi hitam pekat
  const bgColor = '#000000';

  const hutanOpacity = p < 0.08 ? 0 : Math.min(0.95, (p - 0.08) * 4.5);
  const mistY = p < 0.05 ? 100 : Math.max(0, 100 - (p - 0.05) * 250);

  const text1Opacity =
    p < 0.22 ? 0 :
    p < 0.32 ? (p - 0.22) * 10 :
    p < 0.58 ? 1 :
    p < 0.68 ? Math.max(0, 1 - (p - 0.58) * 10) : 0;

  const text1Y = text1Opacity < 1 && p < 0.4 ? `${(1 - text1Opacity) * 16}px` : '0px';

  const text2Opacity =
    p < 0.33 ? 0 :
    p < 0.43 ? (p - 0.33) * 10 :
    p < 0.62 ? 1 :
    p < 0.72 ? Math.max(0, 1 - (p - 0.62) * 10) : 0;

  const text2Y = text2Opacity < 1 && p < 0.5 ? `${(1 - text2Opacity) * 16}px` : '0px';

  const punchlineOpacity = p < 0.72 ? 0 : Math.min(1, (p - 0.72) * 6);

  return (
    <section
      ref={sectionRef}
      style={{ height: '500vh', position: 'relative' }}
    >
      <div style={{
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflow: 'hidden',
        background: bgColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>

        {/* 2. Gambarnya simpan paling bawah (alignItems: flex-end) */}
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'flex-end', // Rapat ke bawah
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 0,
        }}>
          <img
            src={HutanImage}
            alt=""
            style={{
              width: '100%', // Dilebarkan sedikit agar lebih immersive
              maxWidth: '1200px',
              height: '80%', // Tinggi disesuaikan agar tidak menabrak teks terlalu dini
              objectFit: 'cover',
              opacity: hutanOpacity,
              filter: 'blur(0.5px) brightness(0.55)', // Sedikit lebih gelap agar menyatu dengan hitam
              transition: 'opacity 1s ease, filter 0.8s ease',
              // Masking disesuaikan: bawah 100% hitam, atas memudar
              maskImage: 'linear-gradient(to top, black 20%, transparent 95%)',
              WebkitMaskImage: 'linear-gradient(to top, black 20%, transparent 95%)',
            }}
          />
        </div>

        {/* Mist Rising */}
        <div style={{
          position: 'absolute',
          left: 0, right: 0, bottom: 0,
          height: '40%',
          background: `linear-gradient(to top, ${bgColor} 10%, transparent 100%)`,
          transform: `translateY(${mistY}%)`,
          transition: 'transform 0.15s linear',
          pointerEvents: 'none',
          zIndex: 1,
        }} />

        {/* Text Stack */}
        <div style={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          padding: '0 clamp(24px, 8vw, 120px)',
          maxWidth: '820px',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.4em',
          marginTop: '-10vh', // Dinaikkan sedikit agar tidak menutupi gambar bawah
        }}>
          <p style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 'clamp(1rem, 2vw, 1.6rem)',
            fontWeight: 300,
            color: 'rgba(255,255,255,0.85)',
            lineHeight: 1.7,
            opacity: text1Opacity,
            transform: `translateY(${text1Y})`,
            transition: 'transform 0.35s ease',
            textShadow: '0 2px 15px rgba(0,0,0,0.9)',
          }}>
            Sawit bisa memberi manfaat ekonomi besar, tetapi hanya jika dikelola dengan berkelanjutan.
          </p>

          <p style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 'clamp(1.15rem, 2.4vw, 1.9rem)',
            fontWeight: 700,
            color: 'rgba(255,255,255,0.97)',
            lineHeight: 1.45,
            opacity: text2Opacity,
            transform: `translateY(${text2Y})`,
            transition: 'transform 0.35s ease',
            textShadow: '0 2px 20px rgba(0,0,0,0.9)',
          }}>
            Sebab, besar manfaatnya, besar pula tanggung jawabnya.
          </p>
        </div>

        {/* Punchline */}
        {punchlineOpacity > 0 && (
          <div style={{
            position: 'absolute',
            inset: 0,
            zIndex: 3,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            background: `rgba(0,0,0,${punchlineOpacity * 0.4})`, // Gelapkan sedikit saat punchline muncul
          }}>
            <p style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: 'clamp(2.4rem, 6vw, 4.5rem)',
              fontWeight: 400,
              fontStyle: 'italic',
              color: 'rgba(255,255,255,0.97)',
              textAlign: 'center',
              opacity: punchlineOpacity,
              animation: 'punchlineFade 1.2s cubic-bezier(0.22,1,0.36,1) forwards',
              textShadow: '0 2px 30px rgba(0,0,0,0.8)',
            }}>
              Jadi… Apa sawit salah?
            </p>
            <div style={{
              marginTop: '1.2em',
              height: '2px',
              width: `${punchlineOpacity * 60}px`,
              background: 'rgba(255,255,255,0.5)',
              borderRadius: '2px',
              transition: 'width 0.6s ease',
            }} />
          </div>
        )}

        {/* Bottom Credit */}
        <div style={{
          position: 'absolute',
          bottom: '28px',
          left: '50%',
          transform: 'translateX(-50%)',
          textAlign: 'center',
          zIndex: 4,
          opacity: punchlineOpacity > 0.7 ? (punchlineOpacity - 0.7) * 3.33 : 0,
        }}>
          <p style={{
            fontFamily: 'Poppins, sans-serif',
            fontSize: '0.62rem',
            color: 'rgba(255,255,255,0.4)',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            margin: 0,
          }}>
            "SALAH SAWIT?" — Webstory Kelompok 5
          </p>
        </div>
      </div>
    </section>
  );
};

export default ClosingSection;