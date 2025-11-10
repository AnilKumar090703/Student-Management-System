"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import StudentDashboard from "@/components/dashboards/student-dashboard"
import StudentMarks from "@/components/dashboards/student-marks"
import StudentAttendance from "@/components/dashboards/student-attendance"
import StudentProfile from "@/components/dashboards/student-profile"
import StudentFeedback from "@/components/dashboards/student-feedback"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart3, BookOpen, User, MessageSquare, Home } from "lucide-react"

export default function StudentPage() {
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState("dashboard")

  useEffect(() => {
    const tab = searchParams.get("tab")
    if (tab) {
      setActiveTab(tab)
    }
  }, [searchParams])

  return (
    <div className="w-full">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="sticky top-0 z-30 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
          
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="mt-0">
            <StudentDashboard />
          </TabsContent>

          {/* Marks Tab */}
          <TabsContent value="marks" className="mt-0">
            <StudentMarks />
          </TabsContent>

          {/* Attendance Tab */}
          <TabsContent value="attendance" className="mt-0">
            <StudentAttendance />
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="mt-0">
            <StudentProfile />
          </TabsContent>

          {/* Feedback Tab */}
          <TabsContent value="feedback" className="mt-0">
            <StudentFeedback />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
