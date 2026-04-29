import React, { useState, useEffect, useRef, useMemo } from 'react';
import Map, { Marker, Source, Layer } from 'react-map-gl/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';
import sawit3D from "../assets/sawit-3d.png";

// 👇 INI ADALAH DATA NEGARA GLOBAL
const DATA_NEGARA = [
  { id: 1, nama: 'Brazil', pct: '0.82%', coords: [-51.92, -14.23], phase: 1 },
  { id: 2, nama: 'Nigeria', pct: '2%', coords: [8.67, 9.08], phase: 2 },
  { id: 3, nama: 'Thailand', pct: '4%', coords: [100.99, 15.87], phase: 2 },
  { id: 4, nama: 'Malaysia', pct: '25%', coords: [101.97, 4.21], phase: 3 },
  { id: 5, nama: 'INDONESIA', pct: '58%', coords: [118.0, -2.0], phase: 4 }
];

export default function CombinedMapStory() {
  // 👇 INI REFERENSI UNTUK KONTROL PETA & SCROLL
  const mapRef = useRef(); 
  const sectionRef = useRef();

  // 👇 INI STATE (KONDISI) SAAT INI
  const [scrollProgress, setScrollProgress] = useState(0);
  const [counter, setCounter] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const sectionHeight = section.offsetHeight - window.innerHeight;

      const progress = Math.max(
        0,
        Math.min(1, -rect.top / sectionHeight)
      );

      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  

  // ================= CAMERA LOGIC =================
  useEffect(() => {
    if (!mapRef.current) return;

    const p = scrollProgress;

    const lerp = (a, b, t) => a + (b - a) * t;

let center, zoom, pitch;

if (p < 0.4) {
  // GLOBAL → ASIA
  const t = p / 0.4;
  center = [
    lerp(-40, 100, t),
    lerp(0, 10, t)
  ];
  zoom = lerp(2.2, 3, t);
  pitch = lerp(20, 30, t);
}
else if (p < 0.7) {
  // ASIA → INDONESIA
  const t = (p - 0.4) / 0.3;
  center = [
    lerp(100, 118, t),
    lerp(10, -2, t)
  ];
  zoom = lerp(3, 4.5, t);
  pitch = lerp(30, 40, t);
}
else {
  // INDONESIA → RIAU (ZOOM DRAMATIS)
  const t = (p - 0.7) / 0.3;
  center = [
    lerp(118, 101.44, t),
    lerp(-2, 0.5, t)
  ];
  zoom = lerp(4.5, 6.5, t);
  pitch = lerp(40, 50, t);
}

    mapRef.current.easeTo({
      center,
      zoom,
      pitch,
      duration: 500,
      easing: (t) => t * t * (3 - 2 * t)
    });
  }, [scrollProgress]);

  // ================= COUNTER LOGIC =================
  useEffect(() => {
    if (scrollProgress > 0.6 && scrollProgress < 0.8) {
      let i = 0;
      const interval = setInterval(() => {
        i++;
        if (i >= 58) {
          i = 58;
          clearInterval(interval);
        }
        setCounter(i);
      }, 25);
      return () => clearInterval(interval);
    }
  }, [scrollProgress]);

  // ================= LINES LOGIC =================
  const linesGeoJSON = useMemo(() => ({
    type: 'FeatureCollection',
    features: DATA_NEGARA
      .filter(n => n.nama !== 'INDONESIA')
      .map(n => ({
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: [n.coords, [118, -2]]
        }
      }))
  }), []);

  // ================= LOAD IMAGE KE MAPBOX =================
  const onMapLoad = (evt) => {
    const map = evt.target;
    map.loadImage(sawit3D, (error, image) => {
      if (error) {
        console.warn("Gagal memuat gambar sawit:", error);
        return;
      }
      if (!map.hasImage('sawit-icon')) {
        map.addImage('sawit-icon', image);
      }
    });
  };

  return (
    <section ref={sectionRef} className="h-[300vh]">

      {/* ================= MAP BOX UTAMA ================= */}
      <div className="sticky top-0 h-screen">

        <Map
          ref={mapRef}
          onLoad={onMapLoad}
          initialViewState={{ longitude: 0, latitude: 0, zoom: 1.8 }}
          mapStyle={import.meta.env.VITE_MAPBOX_STYLE}
          mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
          projection="globe" 
          style={{ width: '100%', height: '100%' }}
          fog={{
            range: [0.5, 10],
            color: "#05070D",
            "high-color": "#0b1f3a",
            "space-color": "#01040a",
            "star-intensity": 1
          }}
        >

          {/* GARIS EMAS */}
          <Source id="lines" type="geojson" data={linesGeoJSON}>
            <Layer
              type="line"
              paint={{
                'line-color': '#FFD700',
                'line-width': 1.5,
                'line-opacity': scrollProgress < 0.8 ? 0.5 : 0, 
                'line-blur': 1.5
              }}
            />
          </Source>

          {/* PIN/TITIK NEGARA (Marker) */}
          {DATA_NEGARA.map(n => (
            scrollProgress > (n.phase*0.2) && scrollProgress < 0.8 && n.nama !== 'INDONESIA' && (
              <Marker key={n.id} longitude={n.coords[0]} latitude={n.coords[1]}>
                <div className="text-xs text-[#C8D85A] drop-shadow-[0_0_10px_#C8D85A]">
                  {n.nama}: {n.pct}
                </div>
              </Marker>
            )
          ))}

          {/* ================= TILESET SAWIT RIAU (DATA ASLI) ================= */}
          <Source id="sawit-riau-data" type="vector" url="mapbox://nfauleea.bh8vydhd">
          <Layer
            id="sawit-riau-layer"
            type="symbol" 
            source-layer="oilpalm_riau_2023-86bt4f"
            layout={{
              'icon-image': 'sawit-icon', 
              'icon-size': 0.08, // 🔥 lebih besar
              'icon-allow-overlap': false, // 🔥 wajib
              'icon-padding': 0, // 🔥 biar rapat
            }}
            paint={{
              'icon-opacity': scrollProgress > 0.8 ? 0.7 : 0, // 🔥 70%
              'icon-opacity-transition': { duration: 1500 } 
            }}
          />
        </Source>

        </Map>

        {/* ================= DRUM + LABEL (SEBELAH KIRI BAWAH) ================= */}
        <div className={`absolute left-10 bottom-10 flex flex-col items-start gap-4 
          ${scrollProgress < 0.8 ? 'opacity-100' : 'opacity-0'} transition-all duration-700`}>

          <div className="flex gap-6 items-end">
            <div className="flex flex-col items-center">
              <div className="w-6 h-10 bg-white/10 rounded" />
              <p className="text-[10px] text-white/60 mt-2 text-center">
                Thailand<br />4%
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-8 h-16 bg-white/20 rounded" />
              <p className="text-[10px] text-white/70 mt-2 text-center">
                Malaysia<br />25%
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-10 h-24 bg-gradient-to-t from-[#C8D85A] to-transparent rounded shadow-[0_0_25px_#C8D85A]" />
              <p className="text-[11px] text-[#C8D85A] font-bold mt-2 text-center drop-shadow-[0_0_6px_#C8D85A]">
                Indonesia<br />58%
              </p>
            </div>
          </div>

          <p className="text-[10px] text-white/40 tracking-widest uppercase mt-2">
            Market Share (% Global Production)
          </p>
        </div>

        {/* ================= 58% & KOTAK NARASI (DIGABUNG DI KANAN) ================= */}
        {/* 👇 Dibungkus dalam container berukuran fix (w-[420px]) agar "58%" lebarnya presisi seukuran kotak narasi. */}
        <div className={`absolute right-10 bottom-20 w-[420px] max-w-full transition-all duration-700 z-20 ${scrollProgress < 0.8 ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          
          {/* 👇 ANGKA 58% (NANGKRING TEPAT DI ATAS KOTAK) */}
          {/* "bottom-full" membuat elemen ini didorong tepat ke atap batas atas dari div pembungkusnya. */}
          {/* "mb-[-10px]" membuat teks 58% menempel rapat dengan atap kotak narasi tanpa terpotong. */}
          <div className={`absolute bottom-full left-0 w-full mb-[-1px] flex justify-center transition-all duration-[800ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${scrollProgress > 0.6 && scrollProgress < 0.8 
  ? 'opacity-100 scale-100 translate-y-0' 
  : 'opacity-0 scale-75 translate-y-10'}`}>
            <h1 className="text-[11rem] font-black text-[#FFFC00] font-black drop-shadow-[0_0_15px_#FFD700] mb-1] leading-none tracking-tighter whitespace-nowrap">
              {counter}%
            </h1>
          </div>

          {/* 👇 KOTAK NARASI MAROON */}
          <div className="bg-[#8B1E3F] p-8 rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] w-full relative z-10 pointer-events-auto">
            <p className="text-white text-[19px] text-center font-medium leading-relaxed">
            {scrollProgress < 0.25 && "Dari Amerika Latin hingga Afrika..."}
            {scrollProgress >= 0.25 && scrollProgress < 0.5 && "Asia Tenggara mendominasi..."}
            {scrollProgress >= 0.5 && scrollProgress < 0.65 && "Malaysia memimpin..."}
            {scrollProgress >= 0.65 && scrollProgress < 0.8 && "Indonesia mendominasi dunia."}
            </p>
          </div>

        </div>

        {/* ================= RIAU (KIRI BAWAH) ================= */}
        <div className={`absolute bottom-20 left-10 ${scrollProgress > 0.8 ? 'opacity-100 scale-100' : 'opacity-0 scale-75 translate-y-10'} transition-all duration-700`}>
          <div className="bg-black/70 p-8 rounded-2xl border border-yellow-400 shadow-[0_0_40px_rgba(255,215,0,0.5)] flex flex-col items-center">
            <p className="text-white/80 text-xs tracking-[0.3em] uppercase mb-2 font-semibold">
              Episentrum Sawit
            </p>
            <h2 className="text-yellow-400 text-5xl font-black drop-shadow-[0_0_15px_#FFD700] mb-1">
              RIAU
            </h2>
            <div className="bg-yellow-400/20 px-3 py-1 rounded-md border border-yellow-400/50 mt-2">
              <p className="text-yellow-200 font-bold tracking-widest text-sm">
                LUAS: 3.401,61 RIBU HA
              </p>
            </div>
          </div>
        </div>

        {/* ================= TABEL TOP 5 (KANAN ATAS) ================= */}
        <div className={`absolute top-16 right-10 w-[260px] transition-all duration-700 
          ${scrollProgress > 0.8 ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10 pointer-events-none'}`}>

          <div className="relative">
            <div className="absolute -inset-1 bg-[#C8D85A]/30 blur-xl rounded-2xl animate-pulse"></div>

            <div className="relative bg-black/60 backdrop-blur-xl rounded-2xl p-5 border border-white/10 shadow-2xl">
              
              <p className="text-xs tracking-widest text-white/50 uppercase mb-4">
                Top 5 Luas Lahan Sawit (Ribu Hektar)
              </p>

              {[
                { prov: 'RIAU', val: '3.401,61', highlight: true },
                { prov: 'SUMUT', val: '1.396,25' },
                { prov: 'SUMSEL', val: '1.194,62' },
                { prov: 'JAMBI', val: '733,10' },
                { prov: 'ACEH', val: '487,08' },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center mb-3 last:mb-0">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      item.highlight 
                        ? 'bg-yellow-400 shadow-[0_0_10px_#FFD700]'
                        : 'bg-orange-500/70'
                    }`} />
                    <span className={`${item.highlight ? 'text-yellow-300 font-bold' : 'text-white/80'} text-sm`}>
                      {item.prov}
                    </span>
                  </div>
                  <span className={`${item.highlight 
                    ? 'text-yellow-300 drop-shadow-[0_0_6px_#FFD700]' 
                    : 'text-orange-400'} text-sm font-semibold`}>
                    {item.val}
                  </span>
                </div>
              ))}

              <div className="mt-4 pt-3 border-t border-white/10 flex flex-col gap-1">
                <p className="text-[10px] text-white/40">
                  Sumber: <a href="https://www.bps.go.id/id/statistics-table/2/MTMxIzI=/luas-tanaman-perkebunan-menurut-provinsi.html" target="_blank" rel="noopener noreferrer" className="hover:text-yellow-400 underline transition-colors cursor-pointer relative z-50 pointer-events-auto">Badan Pusat Statistik (BPS)</a>
                </p>
              </div>

            </div>
          </div>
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
              
      <div className="h-[200vh]" />

    </section>
  );
}