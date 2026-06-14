import { motion, useInView, useMotionValue, animate } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

// Fade + rise reveal on scroll
export function Reveal({ children, delay = 0, as = 'div', className, ...rest }) {
  const M = motion[as] || motion.div
  return (
    <M
      className={className}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] }}
      {...rest}
    >
      {children}
    </M>
  )
}

const toFa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])

// Count-up with Persian digits, fires when scrolled into view
export function Counter({ to, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const mv = useMotionValue(0)
  const [val, setVal] = useState('۰')

  useEffect(() => {
    if (!inView) return
    const controls = animate(mv, to, {
      duration: 1.6,
      ease: 'easeOut',
      onUpdate: (v) => setVal(toFa(Math.round(v))),
    })
    return () => controls.stop()
  }, [inView, to, mv])

  return (
    <b ref={ref}>
      {val}
      {suffix}
    </b>
  )
}

export { motion }
