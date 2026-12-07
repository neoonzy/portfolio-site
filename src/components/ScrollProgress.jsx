import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'

// Barra fina de progresso de leitura, fixa no topo. É decorativa
// (aria-hidden) e não existe com prefers-reduced-motion.
export default function ScrollProgress() {
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 })
  if (reduceMotion) return null
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />
}
