const rows = [
  {
    reverse: false,
    pad: '',
    items: [
      { text: 'curl -X POST', bright: true },
      { text: 'Vite', bright: false },
      { text: 'Ruby', bright: true },
      { text: 'PostgreSQL', bright: false },
    ],
  },
  {
    reverse: true,
    pad: 'pl-11',
    items: [
      { text: 'Vue', bright: false },
      { text: 'Jackson', bright: false },
      { text: 'RabbitMQ', bright: false },
      { text: 'npm', bright: false },
    ],
  },
  {
    reverse: false,
    pad: 'pl-5',
    items: [
      { text: 'WebSocket', bright: true },
      { text: 'FastAPI', bright: false },
      { text: 'Hibernate', bright: true },
      { text: 'Dubbo', bright: false },
    ],
  },
  {
    reverse: true,
    pad: 'pl-[100px]',
    items: [
      { text: 'JVM', bright: false },
      { text: 'Pytest', bright: false },
      { text: 'Azure', bright: false },
      { text: 'await', bright: false },
    ],
  },
  {
    reverse: false,
    pad: 'pl-3',
    items: [
      { text: 'Tomcat', bright: true },
      { text: 'C#', bright: false },
      { text: 'TCP', bright: true },
      { text: 'Grafana', bright: false },
    ],
  },
  {
    reverse: true,
    pad: 'px-16',
    items: [
      { text: 'Lombok', bright: false },
      { text: 'Git', bright: false },
      { text: 'printf("%s")', bright: false },
      { text: 'Jest', bright: false },
    ],
  },
  {
    reverse: false,
    pad: '',
    items: [
      { text: 'refactor', bright: true },
      { text: 'Go', bright: false },
      { text: 'Bash', bright: true },
      { text: 'Netty', bright: false },
    ],
  },
  {
    reverse: true,
    pad: 'pl-[100px]',
    items: [
      { text: 'Express', bright: false },
      { text: 'GC', bright: false },
      { text: 'DDD', bright: false },
      { text: 'npm i', bright: false },
    ],
  },
] as const

export function HeroMarquee() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-[220px] overflow-clip opacity-60 md:h-[257px]"
    >
      <div
        className="flex h-[220px] w-full flex-col justify-between text-[13px] leading-4 tracking-[0.06em] md:h-[257px]"
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, #000 30%, #000 100%), radial-gradient(ellipse 34% 64% at 50% 54%, #000 14%, transparent 100%)',
          maskRepeat: 'no-repeat',
          maskSize: '100% 100%',
          maskComposite: 'intersect',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, #000 30%, #000 100%), radial-gradient(ellipse 34% 64% at 50% 54%, #000 14%, transparent 100%)',
          WebkitMaskRepeat: 'no-repeat',
          WebkitMaskSize: '100% 100%',
          WebkitMaskComposite: 'source-in',
        }}
      >
        {rows.map((row) => (
          <div key={row.items.map((item) => item.text).join('-')} className="overflow-clip">
            <div
              className={`flex w-max items-center gap-[136px] pr-16 ${row.pad} ${
                row.reverse ? 'hero-track-reverse' : 'hero-track'
              }`}
            >
              {[0, 1].map((copy) =>
                row.items.map((item) => (
                  <p
                    key={`${copy}-${item.text}`}
                    className={
                      item.bright ? 'text-[#22d3eef2]' : 'text-[#0891b2cc]'
                    }
                  >
                    {item.text}
                  </p>
                )),
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
