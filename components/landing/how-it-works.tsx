'use client'

import { motion } from 'framer-motion'
import { useInView } from 'framer-motion'
import { useRef } from 'react'
import { Upload, Brain, MessageSquare, BarChart3 } from 'lucide-react'

const steps = [
  {
    number: '01',
    icon: Upload,
    title: 'Upload Your Content',
    description:
      'Simply drag and drop your course materials - PDFs, videos, documents, slides. Our system supports all major formats.',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    number: '02',
    icon: Brain,
    title: 'AI Processes Everything',
    description:
      'Advanced AI analyzes your content, creates embeddings, and builds a comprehensive knowledge base using RAG technology.',
    color: 'from-purple-500 to-pink-500',
  },
  {
    number: '03',
    icon: MessageSquare,
    title: 'Students Ask Questions',
    description:
      'Your AI tutor answers student questions instantly, providing accurate responses with citations from your course materials.',
    color: 'from-orange-500 to-red-500',
  },
  {
    number: '04',
    icon: BarChart3,
    title: 'Track & Improve',
    description:
      'Monitor analytics to understand student needs, identify knowledge gaps, and continuously improve your course content.',
    color: 'from-green-500 to-emerald-500',
  },
]

function StepCard({ step, index }: { step: typeof steps[0]; index: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const Icon = step.icon

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
      animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
      transition={{ duration: 0.6, delay: index * 0.2 }}
      className="relative"
    >
      {/* Connector Line (hidden on mobile) */}
      {index < steps.length - 1 && (
        <div className="hidden lg:block absolute top-20 left-1/2 w-full h-0.5">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: 0.8, delay: index * 0.2 + 0.3 }}
            className={`h-full bg-gradient-to-r ${step.color} opacity-30`}
            style={{ transformOrigin: 'left' }}
          />
        </div>
      )}

      <div className="relative">
        {/* Step Number */}
        <motion.div
          initial={{ scale: 0 }}
          animate={isInView ? { scale: 1 } : { scale: 0 }}
          transition={{ duration: 0.5, delay: index * 0.2 }}
          className="absolute -top-4 -left-4 z-10"
        >
          <div className="relative">
            <div
              className={`absolute inset-0 bg-gradient-to-r ${step.color} rounded-full blur-xl opacity-50`}
            />
            <div className="relative w-12 h-12 rounded-full bg-background border-2 border-border flex items-center justify-center">
              <span className={`text-sm font-bold bg-gradient-to-r ${step.color} bg-clip-text text-transparent`}>
                {step.number}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Card Content */}
        <div className="p-8 rounded-2xl border border-border bg-card hover:border-foreground/20 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5">
          {/* Icon */}
          <div className="mb-6">
            <div className="relative w-fit">
              <div
                className={`absolute inset-0 bg-gradient-to-r ${step.color} rounded-xl blur-xl opacity-20`}
              />
              <div className={`relative bg-gradient-to-r ${step.color} p-4 rounded-xl`}>
                <Icon className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          {/* Content */}
          <h3 className="text-2xl font-bold mb-3">{step.title}</h3>
          <p className="text-muted-foreground leading-relaxed">{step.description}</p>
        </div>
      </div>
    </motion.div>
  )
}

export function HowItWorks() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="how-it-works" className="relative py-24 sm:py-32 bg-gradient-to-b from-muted/20 to-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6">
            How It
            <span className="block italic bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Works
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground">
            From upload to insights in four simple steps. Get your AI tutor up and running in
            minutes.
          </p>
        </motion.div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {steps.map((step, index) => (
            <StepCard key={index} step={step} index={index} />
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-16 text-center"
        >
          <p className="text-lg text-muted-foreground mb-4">
            Ready to transform your courses?
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20">
              No coding required
            </span>
            <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              5-minute setup
            </span>
            <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
              Free to start
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
