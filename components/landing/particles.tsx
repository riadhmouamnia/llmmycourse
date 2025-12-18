'use client'

import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  size: number
  speedX: number
  speedY: number
  opacity: number
  color: string
}

export function Particles({ color = 'blue' }: { color?: 'blue' | 'purple' | 'multi' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    const particles: Particle[] = []
    const particleCount = 50

    const colors = {
      blue: ['rgba(59, 130, 246, ', 'rgba(96, 165, 250, '],
      purple: ['rgba(168, 85, 247, ', 'rgba(192, 132, 252, '],
      multi: [
        'rgba(59, 130, 246, ',
        'rgba(168, 85, 247, ',
        'rgba(236, 72, 153, ',
        'rgba(251, 146, 60, ',
      ],
    }

    const colorArray = colors[color]

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 3 + 1,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: Math.random() * -1 - 0.5,
        opacity: Math.random() * 0.5 + 0.2,
        color: colorArray[Math.floor(Math.random() * colorArray.length)],
      })
    }

    let animationFrameId: number

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      particles.forEach((particle) => {
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        ctx.fillStyle = particle.color + particle.opacity + ')'
        ctx.fill()

        particle.x += particle.speedX
        particle.y += particle.speedY

        if (particle.y < -10) {
          particle.y = canvas.height + 10
          particle.x = Math.random() * canvas.width
        }
        if (particle.x < -10) {
          particle.x = canvas.width + 10
        }
        if (particle.x > canvas.width + 10) {
          particle.x = -10
        }
      })

      animationFrameId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationFrameId)
    }
  }, [color])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  )
}
