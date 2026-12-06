import { motion, useReducedMotion } from 'motion/react'
import { revealVariants } from '../lib/revampMotion.js'

// Reveal ao entrar na tela (Motion `whileInView`, uma única vez).
// Com prefers-reduced-motion, vira uma div comum: o conteúdo aparece
// direto, sem animação e sem depender de JavaScript de movimento.
export default function Reveal({ children, className, delay = 0 }) {
  const reduceMotion = useReducedMotion()
  if (reduceMotion) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      variants={revealVariants(delay)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-10% 0px -10% 0px' }}
    >
      {children}
    </motion.div>
  )
}
