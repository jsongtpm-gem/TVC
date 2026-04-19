'use client'

import Image from 'next/image'
import { useState } from 'react'

interface LogoProps {
  /** Height in pixels. Width scales proportionally. */
  height?: number
  /** Fallback wordmark variant when no image is available */
  variant?: 'light' | 'dark'
  className?: string
}

export default function Logo({ height = 48, variant = 'dark', className = '' }: LogoProps) {
  const [src, setSrc] = useState('/logo.svg')
  const [imgError, setImgError] = useState(false)

  if (!imgError) {
    return (
      <Image
        src={src}
        alt="Toronto Vintners Club"
        height={height}
        width={height * 3}   // approximate aspect ratio; Next.js will constrain to actual
        style={{ height, width: 'auto', objectFit: 'contain' }}
        className={className}
        onError={() => {
          if (src === '/logo.svg') setSrc('/logo.png')
          else setImgError(true)
        }}
        priority
        unoptimized
      />
    )
  }

  // Fallback wordmark
  return (
    <span
      className={`font-semibold tracking-tight leading-tight ${
        variant === 'light' ? 'text-ivory-100' : 'text-burgundy-800'
      } ${className}`}
      style={{ fontFamily: 'var(--font-playfair)', fontSize: height * 0.42 }}
    >
      Toronto <span className="font-normal italic">Vintners</span>
    </span>
  )
}
