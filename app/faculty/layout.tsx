import type React from "react"
import DashboardLayout from "@/components/navigation/dashboard-layout"

export default function FacultyLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardLayout requiredRole="faculty">{children}</DashboardLayout>
}
