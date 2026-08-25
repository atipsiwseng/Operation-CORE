"use client"

import {
  Calendar,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Bell,
  Menu as MenuIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuLabel,
} from "@/components/ui/menu"
import { periods } from "@/lib/data"

export function TopBar({
  title,
  period,
  onPeriodChange,
  onToggleSidebar,
}: {
  title: string
  period: string
  onPeriodChange: (p: string) => void
  onToggleSidebar: () => void
}) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-background/85 px-4 py-3 backdrop-blur md:px-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onToggleSidebar}
          aria-label="เปิดเมนู"
        >
          <MenuIcon className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-lg font-semibold tracking-tight md:text-xl">
            {title}
          </h1>
          <p className="hidden text-xs text-muted-foreground sm:block">
            ยินดีต้อนรับกลับมา, คุณสมชาย
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        {/* Period selector */}
        <Menu align="end">
          <MenuTrigger>
            <Button variant="outline" className="gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="hidden sm:inline">{period}</span>
              <span className="sm:hidden">งวด</span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Button>
          </MenuTrigger>
          <MenuContent align="end" className="min-w-[14rem]">
            <MenuLabel>เลือกงวดบัญชี</MenuLabel>
            {periods.map((p) => (
              <MenuItem
                key={p}
                active={p === period}
                onSelect={() => onPeriodChange(p)}
              >
                <Calendar className="h-4 w-4 text-muted-foreground" />
                {p}
              </MenuItem>
            ))}
          </MenuContent>
        </Menu>

        {/* Notifications */}
        <Button
          variant="outline"
          size="icon"
          className="relative"
          aria-label="การแจ้งเตือน"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary" />
        </Button>

        {/* Profile dropdown */}
        <Menu align="end">
          <MenuTrigger>
            <button className="flex items-center gap-2 rounded-lg border border-border bg-card py-1.5 pl-1.5 pr-2 transition-colors hover:bg-secondary">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
                สช
              </span>
              <span className="hidden text-left leading-tight md:block">
                <span className="block text-sm font-medium">คุณสมชาย</span>
                <span className="block text-[11px] text-muted-foreground">
                  ผู้ดูแลระบบ
                </span>
              </span>
              <ChevronDown className="hidden h-4 w-4 text-muted-foreground md:block" />
            </button>
          </MenuTrigger>
          <MenuContent align="end">
            <MenuLabel>บัญชีของฉัน</MenuLabel>
            <MenuItem>
              <User className="h-4 w-4 text-muted-foreground" />
              โปรไฟล์
            </MenuItem>
            <MenuItem>
              <Settings className="h-4 w-4 text-muted-foreground" />
              ตั้งค่าบัญชี
            </MenuItem>
            <MenuSeparator />
            <MenuItem className="text-destructive hover:bg-destructive/10">
              <LogOut className="h-4 w-4" />
              ออกจากระบบ
            </MenuItem>
          </MenuContent>
        </Menu>
      </div>
    </header>
  )
}
