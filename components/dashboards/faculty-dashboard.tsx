"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Users, TrendingUp, FileText, Plus, Download, MoreVertical, GraduationCap } from "lucide-react"
import FacultyAttendance from "./faculty-attendance"
import FacultyStudentAttendanceTable from "./faculty-student-attendance-table"
import FacultyMarksManagement from "./faculty-marks-management"
import FacultyProfile from "./faculty-profile"
import FacultyAnnouncements from "./faculty-announcements"
import MarksTableGenerator from "./marks-table-generator"
import CreateContainer from "@/components/ui/create-container"

export default function FacultyDashboard() {
  const [activeTab, setActiveTab] = useState("overview")
  const searchParams = useSearchParams()
  const router = useRouter()
  const [facultyInfo, setFacultyInfo] = useState({
    name: "Loading...",
    department: "Loading...",
  })
  const [infoLoaded, setInfoLoaded] = useState(false)

  // Sync tab with URL query param `tab` so sidebar links like /faculty?tab=attendance work
  useEffect(() => {
    const tabFromUrl = searchParams?.get("tab")
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl)
    }
  }, [searchParams])

  // Load faculty info from backend
  useEffect(() => {
    const loadFacultyInfo = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) {
          setFacultyInfo({ name: "Faculty", department: "Faculty" })
          setInfoLoaded(true)
          return
        }

        // Get current user info
        const userRes = await fetch("http://localhost:8080/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (!userRes.ok) {
          setFacultyInfo({ name: "Faculty", department: "Faculty" })
          setInfoLoaded(true)
          return
        }

        const userData = await userRes.json()
        const email = userData.email || userData.username

        // Get faculty profile
        const facultyRes = await fetch(`http://localhost:8080/api/faculty/email/${email}`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (facultyRes.ok) {
          const facultyData = await facultyRes.json()
          const fullName = [facultyData.firstName, facultyData.lastName]
            .filter(Boolean)
            .join(" ")
            .trim() || facultyData.name || facultyData.fullName || userData.name || userData.username
          setFacultyInfo({
            name: fullName,
            department: facultyData.department || "Faculty",
          })
        } else {
          setFacultyInfo({
            name: userData.name || userData.username,
            department: "Faculty",
          })
        }
      } catch (error) {
        console.error("Error loading faculty info:", error)
        setFacultyInfo({ name: "Faculty", department: "Faculty" })
      } finally {
        setInfoLoaded(true)
      }
    }

    loadFacultyInfo()
    // Listen for profile updates to refresh name instantly without full reload
    const handler = (e: any) => {
      const detail = e.detail
      if (detail) {
        const fullName = [detail.firstName, detail.lastName].filter(Boolean).join(" ").trim() || detail.email || facultyInfo.name
        setFacultyInfo(prev => ({ ...prev, name: fullName, department: detail.department || prev.department }))
      }
    }
    if (typeof window !== 'undefined') {
      window.addEventListener("faculty-profile-updated", handler)
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener("faculty-profile-updated", handler)
      }
    }
  }, [])

  const courses = [
    { id: 1, code: "CS601", name: "Machine Learning", semester: "VI", students: 45, avgPerformance: 8.2 },
    { id: 2, code: "CS603", name: "Data Science", semester: "VI", students: 42, avgPerformance: 7.9 },
    { id: 3, code: "CS701", name: "Advanced ML", semester: "VIII", students: 38, avgPerformance: 8.4 },
  ]

  const performanceData = [
    { range: "90-100", students: 8 },
    { range: "80-89", students: 18 },
    { range: "70-79", students: 12 },
    { range: "60-69", students: 5 },
    { range: "<60", students: 2 },
  ]

  const attendanceData = [
    { month: "Jan", attendance: 88 },
    { month: "Feb", attendance: 91 },
    { month: "Mar", attendance: 89 },
    { month: "Apr", attendance: 92 },
    { month: "May", attendance: 94 },
    { month: "Jun", attendance: 95 },
  ]

  const courseDistribution = [
    { name: "ML", value: 45 },
    { name: "DS", value: 42 },
    { name: "ADV-ML", value: 38 },
  ]

  const COLORS = ["#9333ea", "#a855f7", "#c084fc"]

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-lg">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
              Student Management System
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-muted rounded-lg transition-colors">
              <MoreVertical className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Welcome Section */}
        <div className="space-y-1">
          <h2 className="text-3xl font-bold text-foreground">
            {infoLoaded ? facultyInfo.name : "Loading..."}
          </h2>
          <p className="text-sm text-muted-foreground">
            {infoLoaded ? facultyInfo.department : "Loading department..."}
          </p>
        </div>

        {/* Containers / Create UI */}
        <div>
          <CreateContainer />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">125</div>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="w-3 h-3 text-success" />
                <p className="text-xs text-success">+12% this month</p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
              <BookOpen className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{courses.length}</div>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="w-3 h-3 text-success" />
                <p className="text-xs text-success">All running smoothly</p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Performance</CardTitle>
              <TrendingUp className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8.2</div>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-xs text-success">+0.3 from last semester</span>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Attendance</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">92%</div>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-xs text-success">+2% improvement</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} className="space-y-4" onValueChange={(value) => {
          setActiveTab(value)
          try {
            // update URL so navigation and deep-linking works
            router.push(`/faculty?tab=${value}`)
          } catch (e) {
            // ignore; Tabs still works
          }
        }}>
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="marks">Marks</TabsTrigger>
            <TabsTrigger value="table-generator">Tables</TabsTrigger>
            <TabsTrigger value="announcements">Announcements</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="mark">Mark Attendance</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Performance Distribution */}
              <Card className="glass-effect">
                <CardHeader>
                  <CardTitle className="text-lg">Grade Distribution</CardTitle>
                  <CardDescription>Student performance across all courses</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={performanceData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis dataKey="range" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="students" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Course Distribution Pie */}
              <Card className="glass-effect">
                <CardHeader>
                  <CardTitle className="text-lg">Course Enrollment</CardTitle>
                  <CardDescription>Students per course</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={courseDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {courseDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Attendance Trend */}
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle className="text-lg">Attendance Trend</CardTitle>
                <CardDescription>Monthly attendance percentage</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={attendanceData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} domain={[0, 100]} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="attendance"
                      fill="var(--color-success)"
                      stroke="var(--color-success)"
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses" className="space-y-4">
            <div className="flex justify-end">
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                New Course
              </Button>
            </div>
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle>Teaching Courses</CardTitle>
                <CardDescription>Your current teaching assignments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {courses.map((course) => (
                    <div
                      key={course.id}
                      className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">
                            {course.code} - {course.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Semester {course.semester} • {course.students} students
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-primary">{course.avgPerformance}</p>
                          <p className="text-xs text-muted-foreground">Avg Grade</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Marks Management Tab */}
          <TabsContent value="marks" className="space-y-4">
            <FacultyMarksManagement />
          </TabsContent>

          {/* Marks Table Generator Tab */}
          <TabsContent value="table-generator" className="space-y-4">
            <MarksTableGenerator />
          </TabsContent>

          {/* Announcements Tab */}
          <TabsContent value="announcements" className="space-y-4">
            <FacultyAnnouncements />
          </TabsContent>

          {/* Attendance Tab */}
          <TabsContent value="attendance" className="space-y-4">
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle>Class Attendance</CardTitle>
                <CardDescription>Attendance statistics for all classes</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <AreaChart data={attendanceData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} domain={[0, 100]} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="attendance"
                      fill="var(--color-success)"
                      stroke="var(--color-success)"
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Student-level table for faculty to view roll, name, subjects and percentage */}
            <FacultyStudentAttendanceTable
              courseNames={["DL", "NIC", "FSD", "WT", "DL Lab", "FSD Lab", "PS-I"]}
            />
          </TabsContent>

          {/* Mark Attendance Tab */}
          <TabsContent value="mark" className="space-y-4">
            <FacultyAttendance />
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-4">
            <FacultyProfile />
          </TabsContent>
        </Tabs>

        {/* Footer Actions */}
        <div className="flex gap-4 py-4">
          <Button variant="outline" className="gap-2 bg-transparent">
            <Download className="w-4 h-4" />
            Download Report
          </Button>
        </div>
      </main>
    </div>
  )
}
