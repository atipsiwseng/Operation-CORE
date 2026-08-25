"use client"

import * as React from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Cell,
  Pie,
  PieChart,
  Label,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { monthlyData, supplierCosts } from "@/lib/data"
import { formatTHB } from "@/lib/utils"

const barConfig = {
  revenue: { label: "ยอดขาย", color: "var(--chart-1)" },
  cost: { label: "ต้นทุน", color: "var(--chart-2)" },
  profit: { label: "กำไรสุทธิ", color: "var(--chart-3)" },
} satisfies ChartConfig

const donutColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

export function DashboardCharts() {
  const barData = monthlyData.map((m) => ({
    ...m,
    profit: m.revenue - m.cost,
  }))

  const donutData = supplierCosts.map((s, i) => ({
    ...s,
    fill: donutColors[i % donutColors.length],
  }))

  const totalCost = React.useMemo(
    () => donutData.reduce((acc, cur) => acc + cur.amount, 0),
    [donutData]
  )

  const donutConfig = React.useMemo(() => {
    const cfg: ChartConfig = { amount: { label: "ต้นทุน" } }
    donutData.forEach((d, i) => {
      cfg[d.supplier] = { label: d.supplier, color: donutColors[i] }
    })
    return cfg
  }, [donutData])

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
      {/* Bar chart */}
      <Card className="lg:col-span-3">
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>ยอดขาย · ต้นทุน · กำไรสุทธิ รายเดือน</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              เปรียบเทียบผลประกอบการ 8 เดือนล่าสุด (บาท)
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <ChartContainer config={barConfig} className="h-[300px] w-full">
            <BarChart data={barData} margin={{ left: 4, right: 4, top: 8 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={44}
                tickFormatter={(v) => formatTHB(v, { compact: true })}
              />
              <ChartTooltip
                cursor={{ fill: "var(--muted)", opacity: 0.4 }}
                content={
                  <ChartTooltipContent
                    formatter={(value, name) => (
                      <div className="flex w-full items-center justify-between gap-4">
                        <span className="text-muted-foreground">
                          {barConfig[name as keyof typeof barConfig]?.label}
                        </span>
                        <span className="font-mono font-medium tabular-nums">
                          {formatTHB(Number(value))}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
              <Bar dataKey="cost" fill="var(--color-cost)" radius={4} />
              <Bar dataKey="profit" fill="var(--color-profit)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Donut chart */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>สัดส่วนต้นทุนแยกตามร้านค้า</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Cost by Suppliers · เดือนปัจจุบัน
          </p>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={donutConfig}
            className="mx-auto aspect-square max-h-[240px]"
          >
            <PieChart>
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    nameKey="supplier"
                    formatter={(value, name) => (
                      <div className="flex w-full items-center justify-between gap-4">
                        <span className="max-w-[10rem] truncate text-muted-foreground">
                          {name}
                        </span>
                        <span className="font-mono font-medium tabular-nums">
                          {formatTHB(Number(value))}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <Pie
                data={donutData}
                dataKey="amount"
                nameKey="supplier"
                innerRadius={62}
                outerRadius={92}
                strokeWidth={4}
                paddingAngle={2}
              >
                {donutData.map((entry) => (
                  <Cell key={entry.supplier} fill={entry.fill} />
                ))}
                <Label
                  content={({ viewBox }) => {
                    if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                      return (
                        <text
                          x={viewBox.cx}
                          y={viewBox.cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                        >
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy || 0) - 6}
                            className="fill-foreground text-lg font-bold"
                          >
                            {formatTHB(totalCost, { compact: true })}
                          </tspan>
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy || 0) + 14}
                            className="fill-muted-foreground text-xs"
                          >
                            ต้นทุนรวม
                          </tspan>
                        </text>
                      )
                    }
                    return null
                  }}
                />
              </Pie>
            </PieChart>
          </ChartContainer>

          <ul className="mt-4 space-y-2">
            {donutData.map((d) => (
              <li
                key={d.supplier}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="flex items-center gap-2 truncate">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: d.fill }}
                  />
                  <span className="truncate text-muted-foreground">
                    {d.supplier}
                  </span>
                </span>
                <span className="shrink-0 font-medium tabular-nums">
                  {((d.amount / totalCost) * 100).toFixed(0)}%
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
