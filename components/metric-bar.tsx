interface MetricBarProps {
  label: string
  value: number
  invert?: boolean // when true, high values are bad (e.g. pollution)
}

function toneFor(value: number, invert: boolean) {
  const effective = invert ? 100 - value : value
  if (effective >= 60) return { text: "text-good", bg: "bg-good" }
  if (effective >= 35) return { text: "text-warn", bg: "bg-warn" }
  return { text: "text-bad", bg: "bg-bad" }
}

export function MetricBar({ label, value, invert = false }: MetricBarProps) {
  const tone = toneFor(value, invert)
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm text-foreground">{label}</span>
        <span className={`font-mono text-sm font-semibold tabular-nums ${tone.text}`}>{value}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${tone.bg}`}
          style={{ width: `${Math.max(2, value)}%` }}
        />
      </div>
    </div>
  )
}
