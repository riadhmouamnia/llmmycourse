'use client'

import { motion } from 'framer-motion'
import { useInView } from 'framer-motion'
import { useRef } from 'react'
import { GraduationCap, Users, Building2, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

const useCases = [
  {
    icon: GraduationCap,
    title: 'Online Course Creators',
    description: 'Scale your support effortlessly',
    details:
      'Provide instant, accurate answers to student questions without being available 24/7. Your AI assistant handles common queries while you focus on creating great content.',
    benefits: ['Reduce support time by 80%', '24/7 student support', 'Improved student satisfaction'],
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Users,
    title: 'University Professors',
    description: 'Augment office hours with AI',
    details:
      'Give students immediate help between office hours. The AI tutor references your lectures, readings, and materials to provide contextual, accurate assistance.',
    benefits: ['Extend office hours coverage', 'Track common questions', 'Free up time for research'],
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    icon: Building2,
    title: 'Corporate Trainers',
    description: 'Consistent training assistance',
    details:
      'Ensure every employee gets the same high-quality training support. Scale your training programs without scaling your team.',
    benefits: ['Standardized training', 'On-demand assistance', 'Track knowledge gaps'],
    gradient: 'from-orange-500 to-red-500',
  },
]

function UseCaseCard({ useCase, index }: { useCase: typeof useCases[0]; index: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const Icon = useCase.icon

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{ duration: 0.6, delay: index * 0.2 }}
      className="group relative"
    >
      <div className="relative h-full p-8 rounded-2xl border border-border bg-card hover:border-foreground/20 transition-all duration-500 hover:shadow-2xl overflow-hidden">
        {/* Gradient background on hover */}
        <div
          className={`absolute inset-0 bg-gradient-to-br ${useCase.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}
        />

        {/* Content */}
        <div className="relative z-10">
          {/* Icon */}
          <div className="mb-6">
            <div className="relative w-fit">
              <div
                className={`absolute inset-0 bg-gradient-to-r ${useCase.gradient} rounded-xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity`}
              />
              <div
                className={`relative bg-gradient-to-r ${useCase.gradient} p-4 rounded-xl`}
              >
                <Icon className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          {/* Title and Description */}
          <h3 className="text-2xl font-bold mb-2">{useCase.title}</h3>
          <p className="text-sm text-muted-foreground mb-4 font-medium">{useCase.description}</p>
          <p className="text-muted-foreground leading-relaxed mb-6">{useCase.details}</p>

          {/* Benefits List */}
          <ul className="space-y-2 mb-6">
            {useCase.benefits.map((benefit, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <div
                  className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${useCase.gradient} mt-1.5 flex-shrink-0`}
                />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          {/* CTA */}
          <Button
            variant="ghost"
            size="sm"
            className="group/btn hover:bg-transparent p-0 h-auto font-medium"
          >
            <span
              className={`bg-gradient-to-r ${useCase.gradient} bg-clip-text text-transparent`}
            >
              Learn more
            </span>
            <ArrowRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-1 transition-transform" />
          </Button>
        </div>

        {/* Decorative gradient border */}
        <div
          className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${useCase.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10`}
          style={{ padding: '1px', margin: '-1px' }}
        >
          <div className="w-full h-full rounded-2xl bg-card" />
        </div>
      </div>
    </motion.div>
  )
}

export function UseCases() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section className="relative py-24 sm:py-32 bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6">
            Built for
            <span className="block italic bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Every Educator
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground">
            Whether you're teaching online courses, at a university, or training corporate teams,
            LLM My Course adapts to your needs.
          </p>
        </motion.div>

        {/* Use Cases Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {useCases.map((useCase, index) => (
            <UseCaseCard key={index} useCase={useCase} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}
