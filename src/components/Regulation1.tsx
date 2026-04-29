"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import ReactLenis from "lenis/react"
import { useRef } from "react"
import gambar1 from "../assets/berita1.png"
import gambar2 from "../assets/berita17.png"
import gambar3 from "../assets/berita12.png"
import gambar4 from "../assets/berita11.png"
import gambar5 from "../assets/berita10.png"

const projects = [
  {
    title: "Project 1",
    src: gambar1,
  },
  {
    title: "Project 2",
    src: gambar5,
  },
  {
    title: "Project 3",
    src: gambar3,
  },
  {
    title: "Project 4",
    src: gambar4,
  },
  {
    title: "Project 5",
    src: gambar2,
  },
]

const StickyCard_001 = ({
  i,
  title,
  src,
  progress,
  range,
  targetScale,
}: {
  i: number
  title: string
  src: string
  progress: any
  range: [number, number]
  targetScale: number
}) => {
  const container = useRef<HTMLDivElement>(null)

  const scale = useTransform(progress, range, [1, targetScale])

  return (
    <div ref={container} className="sticky top-0 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <motion.div
        style={{
          scale,
          top: `calc(-5vh + ${i * 15 + 300}px)`,
        }}
        className="rounded-2xl sm:rounded-3xl lg:rounded-4xl relative -top-1/4 flex origin-top flex-col overflow-hidden
                   h-[200px] w-[280px] 
                   sm:h-[240px] sm:w-[360px] 
                   md:h-[280px] md:w-[420px] 
                   lg:h-[300px] lg:w-[500px]"
      >
        <img src={src || "/placeholder.svg"} alt={title} className="h-full w-full object-cover" />
      </motion.div>
    </div>
  )
}

const ImagesScrollingAnimation = () => {
  const container = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end end"],
  })

  return (
    <ReactLenis root>
      <main
        ref={container}
        className="relative flex w-full flex-col items-center justify-center 
                                     pb-[50vh] pt-[5vh] 
                                     sm:pb-[60vh] sm:pt-[8vh] 
                                     lg:pb-[70vh] lg:pt-[10vh]"
      >
        {/* TAMBAHAN BARU: Judul di Atas Kartu (Revisi) */}
        <div className="pointer-events-none sticky top-10 z-50 mb-10 text-center mix-blend-difference">
        {/* Tambahkan space-y-1 atau space-y-2 untuk sedikit jarak vertikal antar baris */}
        <h1 className="font-serif text-2xl font-light text-white sm:text-3xl md:text-4xl lg:text-6xl space-y-1">
            
            {/* Baris Pertama: Bungkus dengan span block */}
            <span className="block">
            "REGULASI" <span className="opacity-70">yang </span><span className="italic">tidak</span>
            </span>
            
            {/* Baris Kedua: Bungkus dengan span block */}
            <span className="block">
            {/* Menjaga styling asli untuk "sepenuhnya" */}
            <span className="relative inline-block font-bold text-red-500 line-through">sepenuhnya</span>{" "}
            <span>
                DIPATUHI
            </span>
            </span>

        </h1>
        </div>

        {projects.map((project, i) => {
          const targetScale = Math.max(0.6, 1 - (projects.length - i - 1) * 0.08)
          return (
            <StickyCard_001
              key={`p_${i}`}
              i={i}
              {...project}
              progress={scrollYProgress}
              range={[i * 0.2, 1]}
              targetScale={targetScale}
            />
          )
        })}
      </main>
    </ReactLenis>
  )
}

export { ImagesScrollingAnimation, StickyCard_001 }