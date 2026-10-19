import type { CSSProperties } from 'react'
import { imgUrl } from '../content/load'
import type { Img } from '../content/types'

type Props = {
  img: Img
  caption?: string
  tilt?: number
  tape?: 'teal' | 'pink' | 'grid'
  className?: string
  style?: CSSProperties
  eager?: boolean
  alt?: string
}

/** A photo taped into the notebook. Captions are handwritten (Nanum Pen Script). */
export function Polaroid({ img, caption, tilt = 0, tape = 'teal', className = '', style, eager, alt = '' }: Props) {
  return (
    <figure className={`polaroid ${className}`} style={{ rotate: `${tilt}deg`, margin: 0, ...style }}>
      <span className={`tape ${tape === 'teal' ? '' : tape}`} style={{ top: -12, left: '50%', translate: '-50% 0', rotate: `${-tilt * 1.4 - 3}deg` }} aria-hidden="true" />
      <img
        src={imgUrl(img.src)}
        width={img.w}
        height={img.h}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
      />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
