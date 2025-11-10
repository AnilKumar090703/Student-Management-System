import type React from "react"
import DashboardLayout from "@/components/navigation/dashboard-layout"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardLayout requiredRole="admin">{children}</DashboardLayout>
}
