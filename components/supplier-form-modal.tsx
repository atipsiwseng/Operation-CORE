"use client"

import * as React from "react"
import { Plus, Trash2, Store } from "lucide-react"

import { Dialog, DialogHeader, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  type SupplierGroup,
  type PurchaseItem,
  itemTotal,
} from "@/lib/data"

type ItemDraft = {
  id: string
  name: string
  unitPrice: string
  quantity: string
}

const baht = (n: number) =>
  new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n)

function newDraftItem(): ItemDraft {
  return {
    id: `draft-${Math.random().toString(36).slice(2, 9)}`,
    name: "",
    unitPrice: "",
    quantity: "",
  }
}

export function SupplierFormModal({
  open,
  onClose,
  onSubmit,
  initial,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (group: SupplierGroup) => void
  initial?: SupplierGroup | null
}) {
  const [supplier, setSupplier] = React.useState("")
  const [date, setDate] = React.useState("")
  const [note, setNote] = React.useState("")
  const [items, setItems] = React.useState<ItemDraft[]>([newDraftItem()])

  const isEdit = Boolean(initial)

  // Sync state whenever the modal opens or the target group changes.
  React.useEffect(() => {
    if (!open) return
    if (initial) {
      setSupplier(initial.supplier)
      setDate(initial.date)
      setNote(initial.note)
      setItems(
        initial.items.length
          ? initial.items.map((it) => ({
              id: it.id,
              name: it.name,
              unitPrice: String(it.unitPrice),
              quantity: String(it.quantity),
            }))
          : [newDraftItem()]
      )
    } else {
      setSupplier("")
      setDate(new Date().toISOString().slice(0, 10))
      setNote("")
      setItems([newDraftItem()])
    }
  }, [open, initial])

  function updateItem(id: string, patch: Partial<ItemDraft>) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
    )
  }

  function addRow() {
    setItems((prev) => [...prev, newDraftItem()])
  }

  function removeRow(id: string) {
    setItems((prev) =>
      prev.length > 1 ? prev.filter((it) => it.id !== id) : prev
    )
  }

  const parsedItems: PurchaseItem[] = items
    .map((it) => ({
      id: it.id,
      name: it.name.trim(),
      unitPrice: Number(it.unitPrice) || 0,
      quantity: Number(it.quantity) || 0,
    }))
    .filter((it) => it.name !== "")

  const grandTotal = parsedItems.reduce((s, it) => s + itemTotal(it), 0)
  const canSubmit = supplier.trim() !== "" && date !== "" && parsedItems.length > 0

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    onSubmit({
      id: initial?.id ?? `SG-${Date.now().toString().slice(-4)}`,
      supplier: supplier.trim(),
      date,
      note: note.trim(),
      items: parsedItems,
    })
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} disableBackdropClose className="max-w-2xl">
      <form onSubmit={handleSubmit}>
        <DialogHeader
          title={isEdit ? "แก้ไขร้านค้า" : "เพิ่มร้านค้าใหม่"}
          description={
            isEdit
              ? "ปรับปรุงข้อมูลร้านค้าและรายการสินค้าที่ซื้อ"
              : "บันทึกร้านค้าพร้อมรายการสินค้าที่ซื้อในครั้งเดียว"
          }
          onClose={onClose}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="supplier">ชื่อร้านค้า / ซัพพลายเออร์</Label>
            <Input
              id="supplier"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              placeholder="เช่น แม็คโคร, ตลาดสดไท"
              autoFocus
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="date">วันที่ซื้อ</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="note">บันทึกย่อ</Label>
            <Input
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="เช่น ของสดประจำสัปดาห์"
            />
          </div>
        </div>

        {/* Dynamic item repeater */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <Label className="text-sm">รายการสินค้า</Label>
            <span className="text-xs text-muted-foreground">
              {parsedItems.length} รายการ
            </span>
          </div>

          <div className="space-y-2">
            {/* Column labels (desktop) */}
            <div className="hidden grid-cols-[1fr_7rem_5rem_7rem_2rem] gap-2 px-1 text-xs text-muted-foreground sm:grid">
              <span>ชื่อสินค้า / วัตถุดิบ</span>
              <span className="text-right">ราคา/หน่วย</span>
              <span className="text-right">จำนวน</span>
              <span className="text-right">รวม</span>
              <span />
            </div>

            {items.map((it) => {
              const lineTotal =
                (Number(it.unitPrice) || 0) * (Number(it.quantity) || 0)
              return (
                <div
                  key={it.id}
                  className="grid grid-cols-2 gap-2 rounded-lg border border-border bg-secondary/40 p-2 sm:grid-cols-[1fr_7rem_5rem_7rem_2rem] sm:items-center sm:border-transparent sm:bg-transparent sm:p-0"
                >
                  <Input
                    className="col-span-2 sm:col-span-1"
                    value={it.name}
                    onChange={(e) => updateItem(it.id, { name: e.target.value })}
                    placeholder="ชื่อสินค้า"
                  />
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    className="text-right"
                    value={it.unitPrice}
                    onChange={(e) =>
                      updateItem(it.id, { unitPrice: e.target.value })
                    }
                    placeholder="ราคา"
                  />
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    className="text-right"
                    value={it.quantity}
                    onChange={(e) =>
                      updateItem(it.id, { quantity: e.target.value })
                    }
                    placeholder="จำนวน"
                  />
                  <div className="flex h-10 items-center justify-end rounded-md px-1 text-sm font-medium tabular-nums sm:bg-secondary/60">
                    {baht(lineTotal)}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRow(it.id)}
                    disabled={items.length === 1}
                    className="flex h-9 w-9 items-center justify-center justify-self-end rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted-foreground"
                    aria-label="ลบแถวสินค้า"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )
            })}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addRow}
            className="mt-3 border-dashed"
          >
            <Plus className="h-4 w-4" />
            เพิ่มแถวสินค้า
          </Button>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-lg bg-primary/5 px-4 py-3">
          <span className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Store className="h-4 w-4 text-primary" />
            ยอดต้นทุนรวมของร้านนี้
          </span>
          <span className="text-lg font-bold tabular-nums text-primary">
            ฿{baht(grandTotal)}
          </span>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            ยกเลิก
          </Button>
          <Button type="submit" disabled={!canSubmit}>
            {isEdit ? "บันทึกการแก้ไข" : "บันทึกร้านค้า"}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}
