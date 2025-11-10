"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Sidebar from "./sidebar"
import Topbar from "./topbar"

interface DashboardLayoutProps {
  children: React.ReactNode
  requiredRole: "student" | "faculty" | "admin"
}

export default function DashboardLayout({ children, requiredRole }: DashboardLayoutProps) {
  const [userRole, setUserRole] = useState<string | null>(null)
  const [userName, setUserName] = useState<string>("User")
  const router = useRouter()

  useEffect(() => {
    const role = localStorage.getItem("userRole")
    const name = localStorage.getItem("userName")

    if (!role) {
      router.push("/")
      return
    }

    if (role !== requiredRole) {
      if (role === "student") router.push("/student")
      else if (role === "faculty") router.push("/faculty")
      else if (role === "admin") router.push("/admin")
      return
    }

    setUserRole(role)
    setUserName(name || "User")
  }, [requiredRole, router])

  if (!userRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar userRole={userRole as "student" | "faculty" | "admin"} userName={userName} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar userName={userName} />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
