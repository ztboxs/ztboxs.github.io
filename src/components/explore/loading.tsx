import { useProgress } from "@react-three/drei"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useState } from "react"

import { Cover } from "./cover"

// Lies over the island until its models are there. `waiting` holds it back
// while the scene itself hasn't started loading yet.
export function Loading({
  waiting = false,
  className,
}: {
  waiting?: boolean
  className?: string
}) {
  const { active, progress } = useProgress()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (waiting || active || progress !== 100) return
    const timer = setTimeout(() => setReady(true), 400)
    return () => clearTimeout(timer)
  }, [waiting, active, progress])
  return (
    <AnimatePresence>
      {!ready && (
        <motion.div
          className="absolute inset-0"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Cover progress={waiting ? 0 : progress} className={className} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
