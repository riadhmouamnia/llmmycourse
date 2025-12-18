'use client'

import { motion } from 'framer-motion'
import { useInView } from 'framer-motion'
import { useRef } from 'react'
import { TypingText } from './typing-text'
import { Upload, MessageSquare, Brain, FileText, BarChart3, Zap } from 'lucide-react'

const icons = [
  { Icon: Upload, position: 'top-1/4 left-[10%]', color: 'text-blue-500', delay: 0 },
  { Icon: MessageSquare, position: 'top-1/3 right-[15%]', color: 'text-purple-500', delay: 0.2 },
  { Icon: Brain, position: 'top-1/2 left-[15%]', color: 'text-pink-500', delay: 0.4 },
  { Icon: FileText, position: 'bottom-1/3 right-[10%]', color: 'text-orange-500', delay: 0.6 },
  { Icon: BarChart3, position: 'bottom-1/4 left-[20%]', color: 'text-green-500', delay: 0.8 },
  { Icon: Zap, position: 'top-1/2 right-[20%]', color: 'text-yellow-500', delay: 1 },
]

export function TaglineSection() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  return (
    <section className="relative py-24 sm:py-32 bg-background overflow-hidden">
      {/* Floating Icon Bubbles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {icons.map(({ Icon, position, color, delay }, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0, rotate: -180 }}
            animate={
              isInView
                ? { opacity: 0.1, scale: 1, rotate: 0 }
                : { opacity: 0, scale: 0, rotate: -180 }
            }
            transition={{ duration: 1, delay }}
            className={`absolute ${position} hidden lg:block`}
          >
            <motion.div
              animate={{
                y: [0, -30, 0],
                rotate: [0, 10, -10, 0],
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className={`${color}`}
            >
              <div className="relative">
                <div className="absolute inset-0 blur-xl opacity-50" />
                <Icon className="relative w-16 h-16" />
              </div>
            </motion.div>
          </motion.div>
        ))}
      </div>

      <div ref={ref} className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="max-w-5xl mx-auto text-center"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
            {isInView && (
              <TypingText
                text="LLM My Course is your AI-powered teaching assistant, transforming static course materials into interactive learning experiences."
                speed={30}
                showCursor={true}
              />
            )}
          </h2>
        </motion.div>

        {/* Feature Pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6, delay: 1 }}
          className="flex flex-wrap items-center justify-center gap-4 mt-16 max-w-4xl mx-auto"
        >
          {[
            'Instant Answers',
            'Citation Backed',
            'Multi-Format',
            '24/7 Available',
            'Easy Setup',
            'Scalable',
          ].map((pill, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.4, delay: 1.2 + index * 0.1 }}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 hover:border-blue-500/40 transition-all hover:scale-105 cursor-default"
            >
              <span className="text-sm font-medium">{pill}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
