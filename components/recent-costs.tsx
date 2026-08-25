"use client"

import { ArrowRight } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { recentCosts, type CostEntry } from "@/lib/data"
import { formatTHB } from "@/lib/utils"

const statusMap: Record<
  CostEntry["status"],
  { label: string; variant: "default" | "warning" | "destructive" }
> = {
  paid: { label: "ชำระแล้ว", variant: "default" },
  pending: { label: "รอชำระ", variant: "warning" },
  overdue: { label: "เกินกำหนด", variant: "destructive" },
}

export function RecentCosts() {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle>รายการต้นทุนล่าสุด</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            บันทึกการจัดซื้อและค่าใช้จ่ายจากร้านค้า
          </p>
        </div>
        <Button variant="ghost" size="sm" className="gap-1 text-primary">
          ดูทั้งหมด
          <ArrowRight className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="text-left">เลขที่ / ร้านค้า</TableHead>
              <TableHead className="text-left">หมวดหมู่</TableHead>
              <TableHead className="text-left">วันที่</TableHead>
              <TableHead>สถานะ</TableHead>
              <TableHead>จำนวนเงิน</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentCosts.map((cost) => {
              const status = statusMap[cost.status]
              return (
                <TableRow key={cost.id}>
                  <TableCell className="text-left">
                    <span className="block font-medium">{cost.supplier}</span>
                    <span className="block text-xs text-muted-foreground">
                      {cost.id} · {cost.description}
                    </span>
                  </TableCell>
                  <TableCell className="text-left">
                    <Badge variant="secondary">{cost.category}</Badge>
                  </TableCell>
                  <TableCell className="text-left text-muted-foreground">
                    {cost.date}
                  </TableCell>
                  <TableCell>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </TableCell>
                  <TableCell className="font-medium tabular-nums">
                    {formatTHB(cost.amount)}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
