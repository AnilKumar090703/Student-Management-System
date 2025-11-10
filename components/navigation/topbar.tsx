"use client"

import { Bell, User } from "lucide-react"

interface TopbarProps {
  userName: string
}

export default function Topbar({ userName }: TopbarProps) {
  return (
    <div className="flex items-center justify-between p-4 md:p-6 bg-background border-b border-secondary/20">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Welcome back!</h2>
        <p className="text-sm text-muted-foreground">{userName}</p>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 rounded-lg hover:bg-secondary/10 transition-colors">
          <Bell size={20} className="text-foreground" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
        </button>
        <div className="p-2 rounded-lg bg-primary/10">
          <User size={20} className="text-primary" />
        </div>
      </div>
    </div>
  )
}
