import type { SimResult } from "@/lib/simulation"
import { cn } from "@/lib/utils"

function gradeTone(score: number) {
  if (score >= 68) return "text-good"
  if (score >= 40) return "text-warn"
  return "text-bad"
}

const insightTone = {
  good: "border-good/40 text-good",
  warn: "border-warn/40 text-warn",
  bad: "border-bad/40 text-bad",
} as const

export function ScorePanel({ result }: { result: SimResult }) {
  const tone = gradeTone(result.score)
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-5">
        <div
          className={cn(
            "flex size-20 shrink-0 items-center justify-center rounded-xl border-2 bg-background/40 font-mono text-4xl font-bold",
            tone,
          )}
          aria-label={`National grade ${result.grade}`}
        >
          {result.grade}
        </div>
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">National Index</p>
          <p className={cn("font-mono text-3xl font-bold tabular-nums", tone)}>{result.score}</p>
          <p className="text-pretty text-sm text-muted-foreground">{result.verdict}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <BudgetStat label="GDP" value={`$${result.gdp}B`} />
        <BudgetStat label="Revenue" value={`$${result.revenue}B`} />
        <BudgetStat
          label="Balance"
          value={`${result.balance < 0 ? "-" : "+"}$${Math.abs(result.balance)}B`}
          tone={result.balance < 0 ? "text-bad" : "text-good"}
        />
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Situation Report</p>
        <ul className="flex flex-col gap-2">
          {result.insights.map((insight, i) => (
            <li
              key={i}
              className={cn(
                "text-pretty rounded-md border border-l-2 bg-background/30 px-3 py-2 text-sm",
                insightTone[insight.tone],
              )}
            >
              <span className="text-foreground/90">{insight.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function BudgetStat({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-md border border-border bg-background/30 px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("font-mono text-base font-semibold tabular-nums text-foreground", tone)}>{value}</p>
    </div>
  )
}
