'use client'

import { motion } from 'framer-motion'
import { useInView } from 'framer-motion'
import { useRef } from 'react'
import { Particles } from './particles'
import { MessageSquare, User } from 'lucide-react'

export function DemoSection() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  const chatMessages = [
    {
      type: 'user',
      message: 'Can you explain the concept of gradient descent in machine learning?',
    },
    {
      type: 'assistant',
      message:
        'Gradient descent is an optimization algorithm used to minimize the cost function in machine learning models. It works by iteratively adjusting the parameters in the direction of steepest descent...',
      citation: 'Lecture 3: Optimization Algorithms, Page 12',
    },
    {
      type: 'user',
      message: 'What are the different types of gradient descent?',
    },
    {
      type: 'assistant',
      message:
        'There are three main types: Batch Gradient Descent, Stochastic Gradient Descent (SGD), and Mini-batch Gradient Descent. Each has different trade-offs between speed and accuracy...',
      citation: 'Lecture 3: Optimization Algorithms, Page 15-17',
    },
  ]

  return (
    <section className="relative py-24 sm:py-32 bg-gradient-to-b from-background via-blue-950/5 to-background overflow-hidden">
      {/* Dark background with particles */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 via-blue-950/50 to-slate-900/50 dark:from-slate-950/80 dark:via-blue-950/80 dark:to-slate-950/80" />
      <Particles color="multi" />

      <div ref={ref} className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 text-white">
            See It in
            <span className="block italic bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Action
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-slate-300">
            Watch how students interact with their AI-powered course assistant
          </p>
        </motion.div>

        {/* Chat Interface Mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          <div className="relative bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl overflow-hidden">
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">AI Course Assistant</h3>
                <p className="text-xs text-white/70">Machine Learning Course • Always available</p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs text-white/70">Online</span>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="p-6 space-y-6 max-h-[500px] overflow-y-auto">
              {chatMessages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: msg.type === 'user' ? 20 : -20 }}
                  animate={
                    isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: msg.type === 'user' ? 20 : -20 }
                  }
                  transition={{ duration: 0.5, delay: 0.4 + index * 0.2 }}
                  className={`flex gap-3 ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.type === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] ${
                      msg.type === 'user'
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600'
                        : 'bg-slate-800/80 border border-slate-700/50'
                    } rounded-2xl p-4 shadow-lg`}
                  >
                    <p className="text-sm text-white leading-relaxed">{msg.message}</p>
                    {msg.type === 'assistant' && msg.citation && (
                      <div className="mt-3 pt-3 border-t border-slate-700/50">
                        <p className="text-xs text-blue-400 flex items-center gap-1">
                          <span className="font-medium">Source:</span>
                          <span className="hover:underline cursor-pointer">{msg.citation}</span>
                        </p>
                      </div>
                    )}
                  </div>
                  {msg.type === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-white" />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Chat Input */}
            <div className="p-4 bg-slate-800/50 border-t border-slate-700/50">
              <div className="flex items-center gap-3 bg-slate-900/50 rounded-xl px-4 py-3 border border-slate-700/50">
                <input
                  type="text"
                  placeholder="Ask a question about the course..."
                  className="flex-1 bg-transparent text-white placeholder:text-slate-500 outline-none text-sm"
                  disabled
                />
                <button className="bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 rounded-lg text-white text-sm font-medium hover:from-blue-700 hover:to-purple-700 transition-all">
                  Send
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
