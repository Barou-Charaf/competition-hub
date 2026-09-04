import { motion, useReducedMotion, type Transition } from "motion/react"
import type { ReactNode } from "react"

interface AnimatedContentProps {
  children: ReactNode
  className?: string
  delay?: number
  distance?: number
  direction?: "up" | "down" | "left" | "right"
  once?: boolean
}

export function AnimatedContent({ children, className, delay = 0, distance = 24,
  direction = "up", once = true }: AnimatedContentProps) {
  const reduceMotion = useReducedMotion()
  const offset = {
    up: { y: distance }, down: { y: -distance }, left: { x: distance }, right: { x: -distance },
  }[direction]
  const transition: Transition = { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }
  return (
    <motion.div className={className} initial={reduceMotion ? false : { opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }} viewport={{ once, amount: 0.2 }} transition={transition}>
      {children}
    </motion.div>
  )
}
