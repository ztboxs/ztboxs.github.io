import { useProgress } from "@react-three/drei"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useState } from "react"

// A door that opens as far as the island has loaded.
export function Loading() {
  const { active, progress } = useProgress()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!active && progress === 100) {
      const timer = setTimeout(() => setReady(true), 400)
      return () => clearTimeout(timer)
    }
  }, [active, progress])
  return (
    <AnimatePresence>
      {!ready && (
        <motion.div
          data-tone="room"
          className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-7 bg-ground"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div
            data-tone="harbor"
            className="flex h-44 w-24 justify-start overflow-hidden bg-[#14282b]"
          >
            <div
              className="h-full bg-(image:--view) transition-[width] duration-500 ease-door"
              style={{ width: `${Math.max(3, progress)}%` }}
            />
          </div>
          <p className="text-soft">城堡正在走过来，{Math.round(progress)}%</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
