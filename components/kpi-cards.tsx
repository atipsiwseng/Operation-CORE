"use client"

import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Receipt,
  PiggyBank,
  Landmark,
  ArrowUpRight,
  ArrowDownRight,
  type LucideIcon,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { cn, formatTHB } from "@/lib/utils"
import { getDashboardTotals } from "@/lib/data"

type Kpi = {
  key: string
  label: string
  value: number
  delta: number
  icon: LucideIcon
  tone: "primary" | "slate" | "profit" | "tax"
}

export function KpiCards() {
  const { totalRevenue, totalCost, netProfit, estimatedTax } =
    getDashboardTotals()

  const kpis: Kpi[] = [
    {
      key: "revenue",
      label: "ยอดขายรวม",
      value: totalRevenue,
      delta: 11.2,
      icon: Wallet,
      tone: "primary",
    },
    {
      key: "cost",
      label: "ต้นทุนรวมทั้งหมด",
      value: totalCost,
      delta: 12.8,
      icon: Receipt,
      tone: "slate",
    },
    {
      key: "profit",
      label: "กำไรสุทธิก่อนภาษี",
      value: netProfit,
      delta: 8.4,
      icon: PiggyBank,
      tone: "profit",
    },
    {
      key: "tax",
      label: "ภาษีบริษัทโดยประมาณ",
      value: estimatedTax,
      delta: 8.4,
      icon: Landmark,
      tone: "tax",
    },
  ]

  const toneStyles: Record<Kpi["tone"], string> = {
    primary: "bg-primary/10 text-primary",
    slate: "bg-slate-200/70 text-slate-700",
    profit: "bg-emerald-100 text-emerald-700",
    tax: "bg-amber-100 text-amber-700",
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi) => {
        const Icon = kpi.icon
        // cost delta up is bad; revenue/profit up is good
        const positive =
          kpi.key === "cost" || kpi.key === "tax"
            ? kpi.delta < 0
            : kpi.delta > 0
        return (
          <Card key={kpi.key} className="p-5">
            <div className="flex items-start justify-between">
              <div
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-xl",
                  toneStyles[kpi.tone]
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span
                className={cn(
                  "flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium",
                  positive
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-rose-50 text-rose-600"
                )}
              >
                {kpi.delta > 0 ? (
                  <ArrowUpRight className="h-3.5 w-3.5" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5" />
                )}
                {Math.abs(kpi.delta)}%
              </span>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">{kpi.label}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
              {formatTHB(kpi.value)}
            </p>
            <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
              {positive ? (
                <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5 text-rose-500" />
              )}
              เทียบกับงวดก่อนหน้า
            </p>
          </Card>
        )
      })}
    </div>
  )
}
