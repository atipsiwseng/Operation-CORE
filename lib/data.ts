export type MonthlyRecord = {
  month: string
  revenue: number
  cost: number
}

export type SupplierCost = {
  supplier: string
  amount: number
}

export type CostEntry = {
  id: string
  date: string
  supplier: string
  category: string
  description: string
  amount: number
  status: "paid" | "pending" | "overdue"
}

/* ยอดขาย vs ต้นทุน รายเดือน (ปีงบประมาณ 2569) */
export const monthlyData: MonthlyRecord[] = [
  { month: "ม.ค.", revenue: 820000, cost: 540000 },
  { month: "ก.พ.", revenue: 760000, cost: 500000 },
  { month: "มี.ค.", revenue: 910000, cost: 610000 },
  { month: "เม.ย.", revenue: 880000, cost: 590000 },
  { month: "พ.ค.", revenue: 1020000, cost: 660000 },
  { month: "มิ.ย.", revenue: 970000, cost: 640000 },
  { month: "ก.ค.", revenue: 1120000, cost: 720000 },
  { month: "ส.ค.", revenue: 1245000, cost: 812000 },
]

/* สัดส่วนต้นทุนแยกตามร้านค้า / ซัพพลายเออร์ (เดือนปัจจุบัน) */
export const supplierCosts: SupplierCost[] = [
  { supplier: "บจก. สยามฟู้ดส์ ซัพพลาย", amount: 268000 },
  { supplier: "หจก. รุ่งเรืองพาณิชย์", amount: 194000 },
  { supplier: "บจก. ไทยแพ็คเกจจิ้ง", amount: 142000 },
  { supplier: "ร้านวัสดุ เจริญทรัพย์", amount: 118000 },
  { supplier: "อื่น ๆ", amount: 90000 },
]

/* รายการต้นทุนล่าสุด */
export const recentCosts: CostEntry[] = [
  {
    id: "PO-2569-0812",
    date: "22 ส.ค. 2569",
    supplier: "บจก. สยามฟู้ดส์ ซัพพลาย",
    category: "วัตถุดิบ",
    description: "วัตถุดิบอาหารสด ล็อตที่ 8",
    amount: 84500,
    status: "paid",
  },
  {
    id: "PO-2569-0809",
    date: "20 ส.ค. 2569",
    supplier: "หจก. รุ่งเรืองพาณิชย์",
    category: "สินค้าสำเร็จรูป",
    description: "เครื่องดื่มและของแห้ง",
    amount: 62300,
    status: "paid",
  },
  {
    id: "PO-2569-0805",
    date: "18 ส.ค. 2569",
    supplier: "บจก. ไทยแพ็คเกจจิ้ง",
    category: "บรรจุภัณฑ์",
    description: "กล่องและถุงบรรจุภัณฑ์",
    amount: 38900,
    status: "pending",
  },
  {
    id: "PO-2569-0801",
    date: "15 ส.ค. 2569",
    supplier: "ร้านวัสดุ เจริญทรัพย์",
    category: "อุปกรณ์",
    description: "อุปกรณ์ครัวและของใช้",
    amount: 27600,
    status: "paid",
  },
  {
    id: "PO-2569-0798",
    date: "12 ส.ค. 2569",
    supplier: "บจก. โลจิสติกส์ ด่วนไว",
    category: "ค่าขนส่ง",
    description: "ค่าจัดส่งสินค้าประจำเดือน",
    amount: 19400,
    status: "overdue",
  },
  {
    id: "PO-2569-0795",
    date: "8 ส.ค. 2569",
    supplier: "หจก. รุ่งเรืองพาณิชย์",
    category: "สินค้าสำเร็จรูป",
    description: "สินค้าเติมสต๊อกกลางเดือน",
    amount: 45100,
    status: "paid",
  },
]

export const periods = [
  "สิงหาคม 2569",
  "กรกฎาคม 2569",
  "มิถุนายน 2569",
  "พฤษภาคม 2569",
  "ไตรมาส 2/2569",
  "ทั้งปี 2569",
]

/* ภาษีเงินได้นิติบุคคล SME ไทย (อัตราขั้นบันได)
   0 - 300,000            : ยกเว้น
   300,001 - 3,000,000    : 15%
   3,000,001 ขึ้นไป        : 20%
*/
export function calculateSMECorporateTax(netProfit: number) {
  if (netProfit <= 0) return 0
  let tax = 0
  const brackets = [
    { upTo: 300000, rate: 0 },
    { upTo: 3000000, rate: 0.15 },
    { upTo: Infinity, rate: 0.2 },
  ]
  let lower = 0
  for (const b of brackets) {
    if (netProfit > lower) {
      const taxable = Math.min(netProfit, b.upTo) - lower
      tax += taxable * b.rate
      lower = b.upTo
    } else break
  }
  return Math.round(tax)
}

export function getDashboardTotals() {
  const current = monthlyData[monthlyData.length - 1]
  const totalRevenue = current.revenue
  const totalCost = current.cost
  const netProfit = totalRevenue - totalCost
  const estimatedTax = calculateSMECorporateTax(netProfit * 12) / 12
  return {
    totalRevenue,
    totalCost,
    netProfit,
    estimatedTax: Math.round(estimatedTax),
  }
}
