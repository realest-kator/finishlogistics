'use client'

import { motion, useReducedMotion } from 'motion/react'
import { ReactNode } from 'react'

interface RevealProps {
  children: ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'left' | 'none'
}

export default function Reveal({
  children,
  className,
  delay = 0,
  direction = 'up',
}: RevealProps) {
  const shouldReduce = useReducedMotion()

  const hidden = shouldReduce
    ? { opacity: 0 }
    : {
        opacity: 0,
        y: direction === 'up' ? 24 : 0,
        x: direction === 'left' ? 24 : 0,
      }

  const visible = { opacity: 1, y: 0, x: 0 }

  return (
    <motion.div
      className={className}
      initial={hidden}
      whileInView={visible}
      viewport={{ once: true, margin: '-80px' }}
      transition={{
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94],
        delay,
      }}
    >
      {children}
    </motion.div>
  )
}
