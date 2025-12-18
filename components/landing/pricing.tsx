'use client'

import { motion } from 'framer-motion'
import { useInView } from 'framer-motion'
import { useRef } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Check, Sparkles, Zap } from 'lucide-react'

const plans = [
  {
    name: 'Free',
    description: 'Perfect for individual creators getting started',
    price: '$0',
    period: 'forever',
    features: [
      '1 course',
      'Up to 50 documents',
      '100 questions per month',
      'Basic analytics',
      'Email support',
      'Citation tracking',
    ],
    cta: 'Start Free',
    href: '/signup',
    popular: false,
    gradient: 'from-slate-500 to-slate-600',
  },
  {
    name: 'Pro',
    description: 'For educators who want unlimited possibilities',
    price: '$29',
    period: 'per month',
    features: [
      'Unlimited courses',
      'Unlimited documents',
      'Unlimited questions',
      'Advanced analytics',
      'Priority support',
      'Custom branding',
      'API access',
      'Team collaboration',
      'Widget embedding',
      'Export data',
    ],
    cta: 'Start Free Trial',
    href: '/signup',
    popular: true,
    gradient: 'from-blue-600 to-purple-600',
  },
]

function PricingCard({ plan, index }: { plan: typeof plans[0]; index: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{ duration: 0.6, delay: index * 0.2 }}
      className={`relative ${plan.popular ? 'md:scale-105' : ''}`}
    >
      {/* Popular Badge */}
      {plan.popular && (
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-10">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium shadow-lg">
            <Sparkles className="w-4 h-4" />
            Most Popular
          </div>
        </div>
      )}

      <div
        className={`relative h-full p-8 rounded-2xl border ${
          plan.popular
            ? 'border-blue-500/50 bg-gradient-to-b from-blue-500/5 to-purple-500/5'
            : 'border-border bg-card'
        } hover:shadow-2xl transition-all duration-300`}
      >
        {/* Gradient glow for popular plan */}
        {plan.popular && (
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl opacity-10 blur-xl -z-10" />
        )}

        {/* Plan Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-2xl font-bold">{plan.name}</h3>
            {plan.name === 'Pro' && <Zap className="w-5 h-5 text-yellow-500" />}
          </div>
          <p className="text-sm text-muted-foreground">{plan.description}</p>
        </div>

        {/* Pricing */}
        <div className="mb-8">
          <div className="flex items-end gap-2 mb-1">
            <span className="text-5xl font-bold">{plan.price}</span>
            <span className="text-muted-foreground mb-2">/{plan.period}</span>
          </div>
        </div>

        {/* CTA Button */}
        <Link href={plan.href} className="block mb-8">
          <Button
            size="lg"
            className={`w-full ${
              plan.popular
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/25'
                : 'bg-secondary hover:bg-secondary/80'
            }`}
          >
            {plan.cta}
          </Button>
        </Link>

        {/* Features List */}
        <div className="space-y-4">
          <p className="text-sm font-semibold mb-4">Everything included:</p>
          <ul className="space-y-3">
            {plan.features.map((feature, i) => (
              <li key={i} className="flex items-start gap-3">
                <div
                  className={`rounded-full p-0.5 mt-0.5 ${
                    plan.popular ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-muted'
                  }`}
                >
                  <Check className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  )
}

export function Pricing() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="pricing" className="relative py-24 sm:py-32 bg-background overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-full blur-3xl" />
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
              Simple Pricing
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6">
            Choose Your
            <span className="block italic bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Perfect Plan
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground">
            Start free, upgrade when you're ready. No credit card required.
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <PricingCard key={index} plan={plan} index={index} />
          ))}
        </div>

        {/* Enterprise CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 text-center"
        >
          <p className="text-muted-foreground mb-4">
            Need a custom solution for your organization?
          </p>
          <Button variant="outline" size="lg">
            Contact Sales
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
