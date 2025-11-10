"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { Menu, X, LogOut, BookOpen, Users, BarChart3, Settings, User, MessageSquare, ClipboardList, Bell, GraduationCap, Megaphone, Table } from "lucide-react"

interface SidebarProps {
  userRole: "student" | "faculty" | "admin"
  userName: string
}

export default function Sidebar({ userRole, userName }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()

  const navigationItems = {
    student: [
      { label: "Dashboard", href: "/student?tab=dashboard", icon: BookOpen },
      { label: "Marks", href: "/student?tab=marks", icon: BookOpen },
      { label: "Attendance", href: "/student?tab=attendance", icon: BarChart3 },
      { label: "Announcements", href: "/announcements", icon: Bell },
      { label: "Profile", href: "/student?tab=profile", icon: User },
      { label: "Feedback", href: "/student?tab=feedback", icon: MessageSquare },
    ],
      faculty: [
      { label: "Dashboard", href: "/faculty?tab=dashboard", icon: BookOpen },
      { label: "Courses", href: "/faculty?tab=courses", icon: BookOpen },
      { label: "Marks", href: "/faculty?tab=marks", icon: GraduationCap },
      { label: "Tables", href: "/faculty?tab=table-generator", icon: Table },
      { label: "Announcements", href: "/faculty?tab=announcements", icon: Megaphone },
      { label: "Performance", href: "/faculty?tab=performance", icon: BarChart3 },
      { label: "Assignments", href: "/faculty?tab=assignments", icon: Users },
      { label: "Attendance", href: "/faculty?tab=attendance", icon: BarChart3 },
      { label: "Mark Attendance", href: "/faculty/attendance", icon: ClipboardList },
      { label: "Profile", href: "/faculty?tab=profile", icon: User },
    ],
    admin: [
      { label: "Dashboard", href: "/admin?tab=dashboard", icon: BarChart3 },
      { label: "Users", href: "/admin?tab=users", icon: Users },
      { label: "System", href: "/admin?tab=system", icon: Settings },
      { label: "Alerts", href: "/admin?tab=alerts", icon: Settings },
      { label: "Reports", href: "/admin?tab=reports", icon: BarChart3 },
      { label: "Announcements", href: "/admin/announcements", icon: Bell },
    ],
  }

  const items = navigationItems[userRole]

  // next/navigation hooks to determine active nav item
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentTab = searchParams?.get("tab")

  const handleLogout = () => {
    localStorage.removeItem("userRole")
    localStorage.removeItem("userName")
    router.push("/")
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed md:hidden bottom-6 right-6 z-50 p-3 bg-primary text-white rounded-full shadow-lg hover:bg-primary/90"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <aside
        className={`fixed md:static top-0 left-0 z-40 h-screen w-64 bg-gradient-to-b from-background to-secondary/5 border-r border-secondary/20 transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-secondary/20">
            <h1 className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent font-serif font-extrabold text-4xl bg-secondary-foreground border-card-foreground border-solid">
              Student Management System
            </h1>
            <p className="text-xs text-muted-foreground mt-1 capitalize">{userRole} Portal</p>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            {items.map((item) => {
              const Icon = item.icon

              // derive item path and tab (if present)
              const [itemPath, itemQuery] = item.href.split("?")
              let itemTab: string | null = null
              if (itemQuery) {
                try {
                  const qp = new URLSearchParams(itemQuery)
                  itemTab = qp.get("tab")
                } catch (e) {
                  itemTab = null
                }
              }

              // determine active: match pathname and tab (fallback: default to dashboard if no tab set)
              // be tolerant: pathname may be '/faculty' or '/faculty/' or '/faculty/attendance'
              const normalizedPath = pathname?.replace(/\/$/, "")
              const normalizedItemPath = (itemPath || "").replace(/\/$/, "")
              const isPathMatch =
                normalizedPath === normalizedItemPath ||
                normalizedPath === item.href.split("?")[0] ||
                normalizedPath?.startsWith(normalizedItemPath + "/")

              const isTabMatch = itemTab ? itemTab === currentTab || (!currentTab && itemTab === "dashboard") : true
              const isActive = isPathMatch && isTabMatch

              const baseCls = "flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              const activeCls = isActive ? "bg-primary/10 text-primary" : "text-foreground hover:bg-primary/10 hover:text-primary"

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    // ensure navigation even when only query params change
                    setIsOpen(false)
                    // let Next's Link handle navigation; avoid calling router.push here
                  }}
                  className={`${baseCls} ${activeCls}`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="p-4 border-t border-secondary/20 space-y-3">
            <div className="px-4 py-2 rounded-lg bg-primary/5 border border-primary/20">
              <p className="text-xs text-muted-foreground">Logged in as</p>
              <p className="text-sm font-semibold text-foreground truncate">{userName}</p>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
