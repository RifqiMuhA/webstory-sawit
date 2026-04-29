import { useEffect, useRef, useState } from 'react';
// IMPORT FILE GAMBAR DARI FOLDER SRC
import HeroImage from '../assets/tangan2.png';
import BgSpace from '../assets/bg.png';
import JudulImage from '../assets/judul.png';

const STARS = Array.from({ length: 200 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 2.5 + 0.5,
  opacity: Math.random() * 0.8 + 0.2,
  dur: (Math.random() * 3 + 2).toFixed(1),
  delay: (Math.random() * 3).toFixed(1),
}));

const HeroSection = () => {
  const sectionRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const styleEl = document.createElement('style');
    styleEl.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;700;900&family=Poppins:wght@300;400;600&display=swap');
  0%, 100% { transform: rotate(-1deg) scale(1); }
  50% { transform: rotate(1deg) scale(1.02); }
}

@keyframes greenFog {
  0% { transform: translateX(0px) scale(1); opacity: 0.4; }
  50% { transform: translateX(-40px) scale(1.1); opacity: 0.6; }
  100% { transform: translateX(0px) scale(1); opacity: 0.4; }
}

@keyframes whiteFog {
  0% { transform: translateX(0px) scale(1); opacity: 0.2; }
  50% { transform: translateX(40px) scale(1.15); opacity: 0.35; }
  100% { transform: translateX(0px) scale(1); opacity: 0.2; }
}
      @keyframes twinkle {
        0%, 100% { opacity: 0.2; transform: scale(1); }
        50% { opacity: 1; transform: scale(1.3); }
      }
      @keyframes subtleFloat {
        0%, 100% { transform: translate(-50%, 0%); }
        50% { transform: translate(-50%, -2%); }
      }
      @keyframes heroGlow {
        0%, 100% { text-shadow: 0 0 40px rgba(200,216,90,0.4), 0 0 80px rgba(200,216,90,0.15); }
        50% { text-shadow: 0 0 60px rgba(200,216,90,0.6), 0 0 120px rgba(200,216,90,0.25); }
      }
      
      @keyframes bgMove {
  0% {
    transform: scale(1) translate(0px, 0px);
  }
  50% {
    transform: scale(1.1) translate(-20px, -10px);
  }
  100% {
    transform: scale(1) translate(0px, 0px);
  }
}

@keyframes starMove {
  0% {
    transform: translateY(0px);
  }
  100% {
    transform: translateY(-50px);
  }
}

@keyframes bgZoom {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.08);
  }
  100% {
    transform: scale(1);
  }
}
    `;
    document.head.appendChild(styleEl);
    return () => document.head.removeChild(styleEl);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const sectionHeight = section.offsetHeight - window.innerHeight;
      const progress = Math.max(0, Math.min(1, -rect.top / sectionHeight));
      setScrollProgress(progress);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const p = scrollProgress;

  // Transformasi Judul: Mengecil dan Menghilang ke Atas
  const titleScale = p < 0.2 ? 1 : Math.max(0.4, 1 - (p - 0.2) * 1.5);
  const titleY = p < 0.2 ? 0 : -(p - 0.2) * 500;
  const titleOpacity = Math.max(0, 1 - p * 2.5);

  // Kabut Natural: Menggunakan Linear Gradient yang melebar (Curtain Effect)
  // fogMovement akan terus bertambah seiring scroll, tidak berhenti di tengah.
  const fogMovement = p * 150; 
  const fogOpacity = Math.max(0, 1 - p * 1.5);

  // Gambar Pohon Utama
  const imageOpacity = p < 0.05 ? 0 : Math.min(1, (p - 0.05) * 5);
  const imageScale = 0.85 + (p * 0.3); // Terus membesar sedikit demi sedikit

  // Teks Samping (Parallax)
  const leftTextX = -100 + (p * 100);
  const rightTextX = 100 - (p * 100);
  const sideTextOpacity = p > 0.35 ? Math.min(1, (p - 0.35) * 5) : 0;

  return (
    <section ref={sectionRef} style={{ height: '500vh', background: '#000', position: 'relative' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>
        
        {/* Background utama */}
<div style={{ 
  position: 'absolute',
  inset: 0,
  backgroundImage: `url(${BgSpace})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  filter: 'brightness(0.6)',
  animation: 'bgZoom 30s ease-in-out infinite'
}} />

{/* Awan Hijau */}
<div style={{
  position: 'absolute',
  inset: 0,
  background: 'radial-gradient(circle at 30% 50%, rgba(120,255,120,0.25), transparent 60%)',
  filter: 'blur(80px)',
  animation: 'greenFog 20s ease-in-out infinite',
  zIndex: 0
}} />

{/* Awan Putih */}
<div style={{
  position: 'absolute',
  inset: 0,
  background: 'radial-gradient(circle at 70% 60%, rgba(255,255,255,0.15), transparent 60%)',
  filter: 'blur(100px)',
  animation: 'whiteFog 25s ease-in-out infinite',
  zIndex: 0
}} />

{/* Overlay gelap */}
<div style={{
  position: 'absolute',
  inset: 0,
  background: 'rgba(0,0,0,0.25)',
  zIndex: 1
}} />

        {STARS.map(s => (
          <div key={s.id} style={{
            position: 'absolute', left: `${s.x}%`, top: `${s.y}%`, width: `${s.size}px`, height: `${s.size}px`,
            background: 'white', borderRadius: '50%', opacity: s.opacity, animation: `twinkle ${s.dur}s infinite, starMove 60s linear infinite`
          }} />
        ))}

        {/* GAMBAR POHON/TANGAN (MENGGUNAKAN IMPORT) */}
        {/* GAMBAR POHON/TANGAN (MENGGUNAKAN IMPORT) */}
        <div style={{
          position: 'absolute', 
          bottom: 0, /* Paksa nempel di dasar layar */
          left: '50%', 
          width: 'min(800px, 95vw)', 
          zIndex: 5, 
          opacity: imageOpacity,
          transform: `translateX(-50%)`, /* Hanya geser ke tengah, tidak ada sumbu Y */
          // Catatan: Saya menghapus animation 'subtleFloat' agar posisinya benar-benar solid dan tidak terangkat sama sekali
        }}>
          <img 
            src={HeroImage} 
            alt="Salah Sawit Illustration"
            style={{
              width: '100%', 
              height: 'auto', 
              transform: `scale(${imageScale})`,
              transformOrigin: 'bottom center', /* KUNCI UTAMA: Memaksa gambar mengecil/membesar dari titik pusat BAWAH, bukan tengah */
              filter: `drop-shadow(0 0 50px rgba(200,216,90,${0.4 * imageOpacity}))`,
              transition: 'transform 0.1s linear'
            }}
          />
        </div>

        {/* KABUT HITAM NATURAL (Efek Tirai Membuka) */}
        {/* Awan Hijau */}
<div style={{
  position: 'absolute',
  inset: 0,
  background: 'radial-gradient(circle at 30% 50%, rgba(120,255,120,0.25), transparent 60%)',
  filter: 'blur(80px)',
  animation: 'greenFog 20s ease-in-out infinite',
  zIndex: 0
}} />

{/* Awan Putih */}
<div style={{
  position: 'absolute',
  inset: 0,
  background: 'radial-gradient(circle at 70% 60%, rgba(255,255,255,0.15), transparent 60%)',
  filter: 'blur(100px)',
  animation: 'whiteFog 25s ease-in-out infinite',
  zIndex: 0
}} />
        {/* Sisi Kiri */}
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0, width: '60%',
          background: 'linear-gradient(90deg, #000 20%, transparent 100%)',
          transform: `translateX(-${fogMovement}%)`,
          opacity: fogOpacity, zIndex: 10, pointerEvents: 'none', filter: 'blur(10px)'
        }} />
        {/* Sisi Kanan */}
        <div style={{
          position: 'absolute', right: 0, top: 0, bottom: 0, width: '60%',
          background: 'linear-gradient(-90deg, #000 20%, transparent 100%)',
          transform: `translateX(${fogMovement}%)`,
          opacity: fogOpacity, zIndex: 10, pointerEvents: 'none', filter: 'blur(10px)'
        }} />

        {/* KONTEN TEKS */}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20 }}>
          
          {/* Teks Samping Kiri */}
          <div style={{ 
            position: 'absolute', left: '10%', opacity: sideTextOpacity, 
            transform: `translateX(${leftTextX}px)`, textAlign: 'right', maxWidth: '500px'
          }}>
            <p style={{ color: '#C8D85A', fontFamily: 'Poppins', fontSize: '1.2rem', letterSpacing: '3px', textTransform: 'uppercase' }}>Antara</p>
            <h3 style={{ color: '#fff', fontFamily: 'Grandstander', fontSize: 'clamp(2rem, 4vw, 5rem)', fontWeight: 700, margin: 0, lineHeight: 1.1 }}>PENYELAMAT<br/>EKONOMI</h3>
          </div>

          {/* JUDUL UTAMA */}
          <div style={{ 
            textAlign: 'center', transform: `translateY(${titleY}px) scale(${titleScale})`,
            opacity: titleOpacity, transition: '0.1s linear'
          }}>
            <div style={{
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center'
}}>
  <img 
    src={JudulImage}
    alt="Salah Sawit"
    style={{
      width: 'clamp(300px, 60vw, 900px)',
      height: 'auto',
      filter: 'drop-shadow(0 0 40px rgba(255,200,100,0.5))',
      animation: 'textWiggle 4s ease-in-out infinite'
    }}
  />
</div>
          </div>

          {/* Teks Samping Kanan */}
          <div style={{ 
            position: 'absolute', right: '14%', opacity: sideTextOpacity, 
            transform: `translateX(${rightTextX}px)`, textAlign: 'left', maxWidth: '500px'
          }}>
            <p style={{ color: 'rgba(232,165,106,0.8)', fontFamily: 'Poppins', fontSize: '1.2rem', letterSpacing: '3px', textTransform: 'uppercase' }}>Atau</p>
            <h3 style={{ color: '#E8A56A', fontFamily: 'Grandstander', fontSize: 'clamp(2rem, 4vw, 5rem)', fontWeight: 700, margin: 0, lineHeight: 1.1 }}>ANCAMAN<br/>EKOLOGI</h3>
          </div>

        </div>

        {/* Scroll Indicator */}
        <div style={{ 
          position: 'absolute', bottom: '5%', left: '50%', transform: 'translateX(-50%)',
          opacity: 1 - p * 15, transition: '0.3s', color: '#fff', textAlign: 'center'
        }}>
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
    </section>
  );
};

export default HeroSection;