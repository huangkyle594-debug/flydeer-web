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
      className="group relative flex size-8 shrink-0 items-center justify-center overflow-clip rounded-2xl border border-[#234048] bg-[#13242c] transition-colors duration-120 hover:border-[#22d3ee73] hover:bg-[#17303a]"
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
