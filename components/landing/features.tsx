'use client'

import { motion } from 'framer-motion'
import { useInView } from 'framer-motion'
import { useRef } from 'react'
import {
  Brain,
  FileText,
  Link as LinkIcon,
  BarChart3,
  Code,
  Sparkles,
  Upload,
  MessageSquare,
  Bot,
  FileStack,
} from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'RAG-Powered Responses',
    description:
      'Our advanced Retrieval Augmented Generation system ensures AI answers are grounded in your actual course content, eliminating hallucinations and providing accurate, reliable information.',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: FileStack,
    title: 'Multi-Format Support',
    description:
      'Upload PDFs, videos, documents, slides, and more. Our intelligent processing extracts knowledge from any format and makes it instantly searchable and accessible to your AI tutor.',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    icon: LinkIcon,
    title: 'Citation Tracking',
    description:
      'Every AI response includes direct citations to source material. Students can verify answers and dive deeper into specific sections of your course content with one click.',
    gradient: 'from-orange-500 to-red-500',
  },
  {
    icon: BarChart3,
    title: 'Course Analytics',
    description:
      'Understand what students are asking with detailed analytics. Identify knowledge gaps, trending topics, and areas where students need more clarification.',
    gradient: 'from-green-500 to-emerald-500',
  },
  {
    icon: Code,
    title: 'Easy Integration',
    description:
      'Embed your AI tutor anywhere with our simple widget. Works with LMS platforms, websites, or as a standalone chat interface. Setup takes less than 5 minutes.',
    gradient: 'from-indigo-500 to-blue-500',
  },
  {
    icon: Sparkles,
    title: 'Continuous Learning',
    description:
      'Your AI tutor improves over time. Add new materials, update content, and watch as the assistant automatically incorporates the latest information into its knowledge base.',
    gradient: 'from-pink-500 to-rose-500',
  },
]

const floatingIcons = [
  { Icon: Upload, position: 'top-10 left-10', delay: 0 },
  { Icon: MessageSquare, position: 'top-20 right-20', delay: 0.2 },
  { Icon: Bot, position: 'bottom-20 left-20', delay: 0.4 },
  { Icon: FileText, position: 'bottom-10 right-10', delay: 0.6 },
]

function FeatureCard({ feature, index }: { feature: typeof features[0]; index: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const Icon = feature.icon

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group relative"
    >
      <div className="relative h-full p-8 rounded-2xl border border-border bg-card hover:border-foreground/20 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5">
        {/* Icon with gradient background */}
        <div className="relative mb-6">
          <div
            className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} rounded-xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity`}
          />
          <div
            className={`relative bg-gradient-to-r ${feature.gradient} p-3 rounded-xl w-fit`}
          >
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>

        {/* Content */}
        <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
        <p className="text-muted-foreground leading-relaxed">{feature.description}</p>

        {/* Hover effect gradient border */}
        <div
          className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none`}
        />
      </div>
    </motion.div>
  )
}

export function Features() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="features" className="relative py-24 sm:py-32 overflow-hidden bg-background">
      {/* Floating Icons Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {floatingIcons.map(({ Icon, position, delay }, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.05, scale: 1 }}
            transition={{ duration: 1, delay }}
            className={`absolute ${position}`}
          >
            <motion.div
              animate={{
                y: [0, -20, 0],
                rotate: [0, 10, -10, 0],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <Icon className="w-24 h-24 text-foreground" />
            </motion.div>
          </motion.div>
        ))}
      </div>

      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Powerful Features
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6">
            Everything You Need to
            <span className="block italic bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Transform Learning
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground">
            Built with the latest AI technology to provide accurate, helpful, and contextual
            responses based on your course materials.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {features.map((feature, index) => (
            <FeatureCard key={index} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}
