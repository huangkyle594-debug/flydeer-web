interface SocialIconProps {
  label: string
  href: string
  src: string
  hoverSrc: string
  external?: boolean
}

export function SocialIcon({
  label,
  href,
  src,
  hoverSrc,
  external = false,
}: SocialIconProps) {
  return (
    <a
      href={href}
      aria-label={label}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className="group relative flex size-8 shrink-0 items-center justify-center overflow-clip rounded-2xl border border-input bg-secondary transition-colors duration-150 hover:border-primary/45 hover:bg-nav-hover"
    >
      <img
        alt=""
        src={src}
        width={18}
        height={18}
        className="absolute inset-0 m-auto size-[18px] object-contain group-hover:opacity-0"
      />
      <img
        alt=""
        src={hoverSrc}
        width={18}
        height={18}
        className="absolute inset-0 m-auto size-[18px] object-contain opacity-0 group-hover:opacity-100"
      />
    </a>
  )
}
