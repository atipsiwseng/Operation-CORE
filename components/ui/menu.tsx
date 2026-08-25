"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type MenuContextValue = {
  open: boolean
  setOpen: (v: boolean) => void
}

const MenuContext = React.createContext<MenuContextValue | null>(null)

function useMenu() {
  const ctx = React.useContext(MenuContext)
  if (!ctx) throw new Error("Menu components must be used within <Menu>")
  return ctx
}

export function Menu({
  children,
  align = "end",
}: {
  children: React.ReactNode
  align?: "start" | "end"
}) {
  const [open, setOpen] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onClick)
    document.addEventListener("keydown", onEsc)
    return () => {
      document.removeEventListener("mousedown", onClick)
      document.removeEventListener("keydown", onEsc)
    }
  }, [])

  return (
    <MenuContext.Provider value={{ open, setOpen }}>
      <div className="relative" ref={ref} data-align={align}>
        {children}
      </div>
    </MenuContext.Provider>
  )
}

export function MenuTrigger({
  children,
}: {
  children: React.ReactElement<{ onClick?: () => void }>
}) {
  const { open, setOpen } = useMenu()
  return React.cloneElement(children, {
    onClick: () => setOpen(!open),
  })
}

export function MenuContent({
  children,
  className,
  align = "end",
}: {
  children: React.ReactNode
  className?: string
  align?: "start" | "end"
}) {
  const { open } = useMenu()
  if (!open) return null
  return (
    <div
      role="menu"
      className={cn(
        "absolute z-50 mt-2 min-w-[12rem] overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95",
        align === "end" ? "right-0" : "left-0",
        className
      )}
    >
      {children}
    </div>
  )
}

export function MenuItem({
  children,
  onSelect,
  className,
  active,
}: {
  children: React.ReactNode
  onSelect?: () => void
  className?: string
  active?: boolean
}) {
  const { setOpen } = useMenu()
  return (
    <button
      role="menuitem"
      onClick={() => {
        onSelect?.()
        setOpen(false)
      }}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm outline-none transition-colors hover:bg-secondary focus:bg-secondary",
        active && "bg-secondary font-medium text-primary",
        className
      )}
    >
      {children}
    </button>
  )
}

export function MenuSeparator() {
  return <div className="my-1 h-px bg-border" />
}

export function MenuLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
      {children}
    </div>
  )
}
