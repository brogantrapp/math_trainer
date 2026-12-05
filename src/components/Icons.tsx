import type { CSSProperties, ReactNode } from 'react'

export type IconName = 'sun' | 'moon' | 'sound' | 'mute' | 'close' | 'delete'

type IconProps = {
  name: IconName
  size?: number
  className?: string
  style?: CSSProperties
}

const shapes: Record<IconName, ReactNode> = {
  sun: <><circle cx="12" cy="12" r="3.8" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5m0-14.2-1.5 1.5M6.4 17.6l-1.5 1.5" /></>,
  moon: <path d="M20.3 14.1A8.5 8.5 0 0 1 9.9 3.7a8.5 8.5 0 1 0 10.4 10.4Z" />,
  sound: <><path d="M4 9h4.5L14 4.5v15L8.5 15H4V9Z" /><path d="M17 8.3a5.4 5.4 0 0 1 0 7.4m2.6-10a9.1 9.1 0 0 1 0 12.6" /></>,
  mute: <><path d="M3 9h4.5L13 4.5v15L7.5 15H3V9Z" /><path d="m16.7 9 5.4 6m0-6-5.4 6" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  delete: <><path d="m9.1 5.3-6.7 6.8 6.7 6.6h10.7a1.5 1.5 0 0 0 1.5-1.5V6.8a1.5 1.5 0 0 0-1.5-1.5H9.1Z" /><path d="m11.4 9 5.9 5.9M17.3 9l-5.9 5.9" /></>,
}

export function Icon({ name, size = 18, className = '', style }: IconProps) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>{shapes[name]}</svg>
}

export function BrandMark({ size = 32, className = '' }: { size?: number; className?: string }) {
  return <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 36 36" fill="currentColor">
    {[0, 45, 90, 135].map(angle => <rect key={angle} x="14.1" y="1.5" width="7.8" height="33" rx=".8" transform={`rotate(${angle} 18 18)`} />)}
  </svg>
}
