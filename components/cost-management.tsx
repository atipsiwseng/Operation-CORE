"use client"

import * as React from "react"
import {
  Search,
  Plus,
  ChevronDown,
  Pencil,
  Trash2,
  Store,
  CalendarDays,
  Package,
  AlertTriangle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogHeader, DialogFooter } from "@/components/ui/dialog"
import { SupplierFormModal } from "@/components/supplier-form-modal"
import {
  supplierGroups as initialGroups,
  groupTotal,
  itemTotal,
  type SupplierGroup,
  type PurchaseItem,
} from "@/lib/data"
import { cn } from "@/lib/utils"

const baht = (n: number) =>
  new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n)

function formatThaiDate(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const months = [
    "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
    "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
  ]
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear() + 543}`
}

export function CostManagement() {
  const [groups, setGroups] = React.useState<SupplierGroup[]>(initialGroups)
  const [query, setQuery] = React.useState("")
  const [dateFrom, setDateFrom] = React.useState("")
  const [dateTo, setDateTo] = React.useState("")
  const [expanded, setExpanded] = React.useState<Set<string>>(
    () => new Set([initialGroups[0]?.id])
  )

  const [formOpen, setFormOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<SupplierGroup | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<SupplierGroup | null>(null)
  const [itemTarget, setItemTarget] = React.useState<SupplierGroup | null>(null)

  const filtered = groups.filter((g) => {
    const q = query.trim().toLowerCase()
    const matchesQuery =
      q === "" ||
      g.supplier.toLowerCase().includes(q) ||
      g.note.toLowerCase().includes(q) ||
      g.items.some((it) => it.name.toLowerCase().includes(q))
    const matchesFrom = !dateFrom || g.date >= dateFrom
    const matchesTo = !dateTo || g.date <= dateTo
    return matchesQuery && matchesFrom && matchesTo
  })

  const grandTotal = filtered.reduce((s, g) => s + groupTotal(g), 0)

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function upsertGroup(group: SupplierGroup) {
    setGroups((prev) => {
      const exists = prev.some((g) => g.id === group.id)
      if (exists) return prev.map((g) => (g.id === group.id ? group : g))
      return [group, ...prev]
    })
    setExpanded((prev) => new Set(prev).add(group.id))
  }

  function addItemToGroup(groupId: string, item: PurchaseItem) {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId ? { ...g, items: [...g.items, item] } : g
      )
    )
  }

  function confirmDelete() {
    if (!deleteTarget) return
    setGroups((prev) => prev.filter((g) => g.id !== deleteTarget.id))
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1.5 sm:max-w-xs sm:flex-1">
            <Label htmlFor="search" className="text-xs text-muted-foreground">
              ค้นหา
            </Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาร้านค้า / สินค้า"
                className="pl-9"
              />
            </div>
          </div>
          <div className="flex items-end gap-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="from" className="text-xs text-muted-foreground">
                ตั้งแต่วันที่
              </Label>
              <Input
                id="from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-[10rem]"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="to" className="text-xs text-muted-foreground">
                ถึงวันที่
              </Label>
              <Input
                id="to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-[10rem]"
              />
            </div>
          </div>
        </div>

        <Button
          onClick={() => {
            setEditing(null)
            setFormOpen(true)
          }}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" />
          เพิ่มร้านค้าใหม่
        </Button>
      </div>

      {/* Summary strip */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-border bg-card px-4 py-3 text-sm">
        <span className="flex items-center gap-2 text-muted-foreground">
          <Store className="h-4 w-4 text-primary" />
          ร้านค้าทั้งหมด
          <span className="font-semibold text-foreground">{filtered.length}</span>
        </span>
        <span className="flex items-center gap-2 text-muted-foreground">
          <Package className="h-4 w-4 text-primary" />
          รายการสินค้า
          <span className="font-semibold text-foreground">
            {filtered.reduce((s, g) => s + g.items.length, 0)}
          </span>
        </span>
        <span className="ml-auto flex items-center gap-2 text-muted-foreground">
          ต้นทุนรวม
          <span className="text-base font-bold tabular-nums text-primary">
            ฿{baht(grandTotal)}
          </span>
        </span>
      </div>

      {/* Accordion table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {/* Column header (desktop) */}
        <div className="hidden grid-cols-[2.5rem_9rem_1fr_9rem_6.5rem] items-center gap-3 border-b border-border bg-secondary/50 px-4 py-3 text-xs font-medium text-muted-foreground lg:grid">
          <span />
          <span>วันที่ซื้อ</span>
          <span>ชื่อร้านค้า / บันทึกย่อ</span>
          <span className="text-right">ยอดต้นทุนรวม</span>
          <span className="text-right">จัดการ</span>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <Store className="h-8 w-8 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              ไม่พบร้านค้าที่ตรงกับเงื่อนไข
            </p>
          </div>
        ) : (
          filtered.map((group) => {
            const isOpen = expanded.has(group.id)
            return (
              <div
                key={group.id}
                className="border-b border-border last:border-0"
              >
                {/* Master row */}
                <div
                  className={cn(
                    "grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/40 lg:grid-cols-[2.5rem_9rem_1fr_9rem_6.5rem]",
                    isOpen && "bg-secondary/30"
                  )}
                >
                  <button
                    onClick={() => toggle(group.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    aria-label={isOpen ? "ยุบรายการ" : "ขยายรายการ"}
                    aria-expanded={isOpen}
                  >
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>

                  <div className="hidden items-center gap-2 text-sm text-muted-foreground lg:flex">
                    <CalendarDays className="h-4 w-4" />
                    {formatThaiDate(group.date)}
                  </div>

                  <button
                    onClick={() => toggle(group.id)}
                    className="min-w-0 text-left"
                  >
                    <p className="truncate font-medium text-foreground">
                      {group.supplier}
                    </p>
                    <p className="truncate text-xs text-muted-foreground lg:hidden">
                      {formatThaiDate(group.date)}
                      {group.note ? ` · ${group.note}` : ""}
                    </p>
                    {group.note ? (
                      <p className="hidden truncate text-xs text-muted-foreground lg:block">
                        {group.note}
                      </p>
                    ) : null}
                  </button>

                  <div className="hidden text-right text-sm font-semibold tabular-nums lg:block">
                    ฿{baht(groupTotal(group))}
                  </div>

                  <div className="flex items-center justify-end gap-1">
                    <span className="mr-1 text-sm font-semibold tabular-nums lg:hidden">
                      ฿{baht(groupTotal(group))}
                    </span>
                    <button
                      onClick={() => {
                        setEditing(group)
                        setFormOpen(true)
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                      aria-label="แก้ไขร้านค้า"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(group)}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      aria-label="ลบร้านค้า"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Nested items */}
                {isOpen ? (
                  <div className="bg-secondary/20 px-3 pb-4 pt-1 lg:px-14">
                    <div className="overflow-hidden rounded-lg border border-border bg-card">
                      <div className="hidden grid-cols-[1fr_8rem_6rem_9rem] gap-3 border-b border-border bg-secondary/40 px-4 py-2.5 text-xs font-medium text-muted-foreground sm:grid">
                        <span>ชื่อสินค้า / วัตถุดิบ</span>
                        <span className="text-right">ราคาต่อหน่วย</span>
                        <span className="text-right">จำนวน</span>
                        <span className="text-right">ราคารวม</span>
                      </div>
                      {group.items.map((it) => (
                        <div
                          key={it.id}
                          className="grid grid-cols-2 gap-x-3 gap-y-1 border-b border-border px-4 py-2.5 text-sm last:border-0 sm:grid-cols-[1fr_8rem_6rem_9rem]"
                        >
                          <span className="col-span-2 font-medium text-foreground sm:col-span-1">
                            {it.name}
                          </span>
                          <span className="text-muted-foreground sm:text-right sm:text-foreground">
                            <span className="text-muted-foreground sm:hidden">ราคา/หน่วย: </span>
                            ฿{baht(it.unitPrice)}
                          </span>
                          <span className="text-right text-muted-foreground sm:text-foreground">
                            <span className="text-muted-foreground sm:hidden">จำนวน: </span>
                            {it.quantity}
                          </span>
                          <span className="col-span-2 text-right font-semibold tabular-nums sm:col-span-1">
                            ฿{baht(itemTotal(it))}
                          </span>
                        </div>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setItemTarget(group)}
                      className="mt-3 border-dashed"
                    >
                      <Plus className="h-4 w-4" />
                      เพิ่มรายการสินค้าในร้านนี้
                    </Button>
                  </div>
                ) : null}
              </div>
            )
          })
        )}
      </div>

      {/* Add / Edit supplier modal */}
      <SupplierFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={upsertGroup}
        initial={editing}
      />

      {/* Add single item modal */}
      <AddItemModal
        group={itemTarget}
        onClose={() => setItemTarget(null)}
        onAdd={(item) => {
          if (itemTarget) addItemToGroup(itemTarget.id, item)
          setItemTarget(null)
        }}
      />

      {/* Delete confirmation */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        className="max-w-md"
      >
        <div className="flex gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold leading-tight">ลบร้านค้านี้?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              คุณกำลังจะลบ{" "}
              <span className="font-medium text-foreground">
                {deleteTarget?.supplier}
              </span>{" "}
              พร้อมรายการสินค้าทั้งหมด {deleteTarget?.items.length} รายการ
              การกระทำนี้ไม่สามารถย้อนกลับได้
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            ยกเลิก
          </Button>
          <Button variant="destructive" onClick={confirmDelete}>
            <Trash2 className="h-4 w-4" />
            ลบร้านค้า
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}

function AddItemModal({
  group,
  onClose,
  onAdd,
}: {
  group: SupplierGroup | null
  onClose: () => void
  onAdd: (item: PurchaseItem) => void
}) {
  const [name, setName] = React.useState("")
  const [unitPrice, setUnitPrice] = React.useState("")
  const [quantity, setQuantity] = React.useState("")

  React.useEffect(() => {
    if (group) {
      setName("")
      setUnitPrice("")
      setQuantity("")
    }
  }, [group])

  const lineTotal = (Number(unitPrice) || 0) * (Number(quantity) || 0)
  const canAdd = name.trim() !== "" && Number(quantity) > 0

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canAdd) return
    onAdd({
      id: `IT-${Date.now().toString().slice(-6)}`,
      name: name.trim(),
      unitPrice: Number(unitPrice) || 0,
      quantity: Number(quantity) || 0,
    })
  }

  return (
    <Dialog open={Boolean(group)} onClose={onClose} disableBackdropClose className="max-w-md">
      <form onSubmit={handleSubmit}>
        <DialogHeader
          title="เพิ่มรายการสินค้า"
          description={group ? `เพิ่มลงในร้าน ${group.supplier}` : undefined}
          onClose={onClose}
        />
        <div className="grid gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="item-name">ชื่อสินค้า / วัตถุดิบ</Label>
            <Input
              id="item-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น น้ำตาลทราย"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="item-price">ราคาต่อหน่วย (บาท)</Label>
              <Input
                id="item-price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="item-qty">จำนวน</Label>
              <Input
                id="item-qty"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-primary/5 px-4 py-3 text-sm">
            <span className="font-medium">ราคารวม</span>
            <span className="text-base font-bold tabular-nums text-primary">
              ฿{baht(lineTotal)}
            </span>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            ยกเลิก
          </Button>
          <Button type="submit" disabled={!canAdd}>
            <Plus className="h-4 w-4" />
            เพิ่มสินค้า
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}
