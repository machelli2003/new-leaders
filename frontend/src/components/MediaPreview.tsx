import { Img } from '@/components/Img'
import { cn } from '@/lib/utils'

type PreviewMedia = {
  id: string
  url: string
  media_type?: 'image' | 'video'
  variants?: { sm?: string; md?: string; lg?: string }
  alt?: string
  alt_text?: string
  title?: string
  width?: number
  height?: number
} | null | undefined

export function MediaPreview({
  media,
  className,
  sizes,
  eager,
  controls = false,
}: {
  media: PreviewMedia
  className?: string
  sizes?: string
  eager?: boolean
  controls?: boolean
}) {
  if (media?.media_type === 'video') {
    return (
      <video
        src={media.url}
        controls={controls}
        muted={!controls}
        playsInline
        preload="metadata"
        aria-label={media.alt_text ?? media.title ?? 'Video'}
        className={cn('object-cover', className)}
      />
    )
  }
  return <Img media={media} className={className} sizes={sizes} eager={eager} />
}
