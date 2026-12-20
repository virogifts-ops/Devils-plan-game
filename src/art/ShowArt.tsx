import type { ReactNode } from 'react';
import { avatarShapes, handShapes, type Shape } from './show';

function Shapes({ shapes }: { shapes: Shape[] }) {
  return <>{shapes.map((shape, i) => {
    const Tag = shape.tag as 'polygon';
    return <Tag key={i} {...(shape.attrs as object)}>{shape.text}</Tag>;
  })}</>;
}

export function Avatar({ variant = 0, skin, className = '', title }: { variant?: number; skin?: number; className?: string; title?: string }) {
  return <svg className={`show-avatar ${className}`} viewBox="0 0 100 122" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
    <Shapes shapes={avatarShapes(variant, skin ?? variant)} />
  </svg>;
}

export function Hand({ side, className = '' }: { side: 'L' | 'R'; className?: string }) {
  return <svg className={`show-hand ${className}`} viewBox="0 0 70 102" aria-hidden="true"><g transform="rotate(10 35 60)"><Shapes shapes={handShapes(side)} /></g></svg>;
}

/** White playing card with gothic numerals. `faceDown` shows the dark patterned back. */
export function PlayingCard({ children, faceDown = false, size = 'md', className = '' }: { children?: ReactNode; faceDown?: boolean; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return <div className={`show-card show-card-${size} ${faceDown ? 'face-down' : ''} ${className}`}><span>{faceDown ? '?' : children}</span></div>;
}
