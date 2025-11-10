"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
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
import {
  Users,
  BookOpen,
  TrendingUp,
  Plus,
  Edit2,
  Trash2,
  Download,
  Bell,
  LogOut,
  Lock,
  Settings,
  MoreVertical,
} from "lucide-react"
import StudentsShowcase from "@/components/dashboards/students-showcase"
import FacultyShowcase from "@/components/dashboards/faculty-showcase"
import FeedbackList from "@/components/dashboards/feedback-list"
import CreateContainer from "@/components/ui/create-container"
import CreateAnnouncement from "@/components/dashboards/create-announcement"

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview")

  const searchParams = useSearchParams()
  const router = useRouter()

  useEffect(() => {
    const tabFromUrl = searchParams?.get("tab")
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl)
    }
  }, [searchParams])
  // Mock admin info
  const adminInfo = {
    name: "Administrator",
    role: "System Admin",
    department: "Administration",
  }

  // Mock system statistics
  const stats = {
    totalStudents: 1245,
    totalFaculty: 85,
    totalCourses: 134,
    activeSessions: 52,
  }

  // Real users fetched from backend (only registered users should appear)
  const [users, setUsers] = useState<Array<any>>([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [usersError, setUsersError] = useState<string | null>(null)

  const loadUsers = async () => {
    setUsersLoading(true)
    setUsersError(null)
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
      if (!token) {
        setUsersError('Not authenticated')
        setUsers([])
        setUsersLoading(false)
        return
      }
      const res = await fetch('http://localhost:8080/api/admin/users', { headers: { Authorization: `Bearer ${token}` } })
      if (res.status === 401 || res.status === 403) {
        setUsersError('Unauthorized — admin access required')
        setUsers([])
        setUsersLoading(false)
        return
      }
      if (!res.ok) throw new Error('Failed to fetch users')
      const data = await res.json()
      // show only users with role STUDENT (or all users if you prefer)
      const students = Array.isArray(data) ? data.filter((u) => (u.role || u.roles || '').toString().toUpperCase().includes('STUDENT')) : []
      setUsers(students)
    } catch (e) {
      setUsersError('Unable to load users')
      setUsers([])
    } finally {
      setUsersLoading(false)
    }
  }

  // load users on mount
  useEffect(() => { loadUsers() }, [])

  // Mock system alerts
  const alerts = [
    { id: 1, level: "warning", message: "Server load at 75%", time: "5 mins ago" },
    { id: 2, level: "error", message: "Database backup failed", time: "1 hour ago" },
    { id: 3, level: "info", message: "5 new user registrations", time: "2 hours ago" },
    { id: 4, level: "warning", message: "Storage usage at 82%", time: "4 hours ago" },
  ]

  // Mock enrollment data
  const enrollmentData = [
    { month: "Jan", students: 950, faculty: 78, courses: 120 },
    { month: "Feb", students: 980, faculty: 80, courses: 125 },
    { month: "Mar", students: 1050, faculty: 82, courses: 128 },
    { month: "Apr", students: 1120, faculty: 84, courses: 131 },
    { month: "May", students: 1180, faculty: 85, courses: 134 },
    { month: "Jun", students: 1245, faculty: 85, courses: 134 },
  ]

  // Mock course distribution
  const departmentData = [
    { name: "CSE", value: 45 },
    { name: "ECE", value: 32 },
    { name: "Mechanical", value: 28 },
    { name: "Civil", value: 18 },
    { name: "Others", value: 11 },
  ]

  // Mock system health
  const systemHealth = [
    { metric: "Server Uptime", value: "99.8%", status: "good" },
    { metric: "Database Health", value: "98.5%", status: "good" },
    { metric: "API Response Time", value: "142ms", status: "good" },
    { metric: "User Activity", value: "847 active", status: "good" },
  ]

  const COLORS = ["#0D47A1", "#2196F3", "#42A5F5", "#90CAF9", "#BBDEFB"]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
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
            <button className="relative p-2 hover:bg-muted rounded-lg transition-colors">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
            </button>
            <button className="p-2 hover:bg-muted rounded-lg transition-colors">
              <Lock className="w-5 h-5 text-muted-foreground" />
            </button>
            <button className="p-2 hover:bg-muted rounded-lg transition-colors">
              <Settings className="w-5 h-5 text-muted-foreground" />
            </button>
            <Button variant="outline" size="sm" className="gap-2 bg-transparent">
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
            <button className="p-2 hover:bg-muted rounded-lg transition-colors">
              <MoreVertical className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Welcome Section */}
        <div className="space-y-1">
          <h2 className="text-3xl font-bold text-foreground">Admin Control Panel</h2>
          <p className="text-sm text-muted-foreground">System administration and management</p>
        </div>

        {/* Containers / quick-create UI for admin */}
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CreateContainer />
            <CreateAnnouncement />
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStudents}</div>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="w-3 h-3 text-success" />
                <p className="text-xs text-success">+18 this month</p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Faculty</CardTitle>
              <Users className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalFaculty}</div>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="w-3 h-3 text-success" />
                <p className="text-xs text-success">+1 this month</p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
              <BookOpen className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCourses}</div>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="w-3 h-3 text-success" />
                <p className="text-xs text-success">+3 this month</p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeSessions}</div>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-xs text-muted-foreground">Live users</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs Section */}
        <Tabs value={activeTab} className="space-y-4" onValueChange={(value) => {
          setActiveTab(value)
          try { router.push(`/admin?tab=${value}`) } catch (e) { /* ignore */ }
        }}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="system">System</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="feedback">Feedback</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Enrollment Trend */}
              <Card className="glass-effect">
                <CardHeader>
                  <CardTitle className="text-lg">Enrollment Trend</CardTitle>
                  <CardDescription>Growth over last 6 months</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={enrollmentData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="students"
                        stroke="var(--color-primary)"
                        strokeWidth={2}
                        name="Students"
                      />
                      <Line
                        type="monotone"
                        dataKey="courses"
                        stroke="var(--color-accent)"
                        strokeWidth={2}
                        name="Courses"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Department Distribution */}
              <Card className="glass-effect">
                <CardHeader>
                  <CardTitle className="text-lg">Department Distribution</CardTitle>
                  <CardDescription>Courses per department</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={departmentData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {departmentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

            {/* Feedback Tab */}
            <TabsContent value="feedback" className="space-y-4">
              <Card className="glass">
                <CardHeader>
                  <CardTitle>Student Feedback</CardTitle>
                  <CardDescription>All student-submitted feedback (admin only)</CardDescription>
                </CardHeader>
                <CardContent>
                  <FeedbackList />
                </CardContent>
              </Card>
            </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex justify-end">
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Add New User
              </Button>
            </div>
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Manage all system users</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {usersLoading && <div className="text-sm text-muted-foreground">Loading users...</div>}
                  {usersError && <div className="text-sm text-destructive">{usersError}</div>}
                  {!usersLoading && !usersError && users.length === 0 && (
                    <div className="text-sm text-muted-foreground">No registered students found.</div>
                  )}

                  {!usersLoading && !usersError && users.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">{user.name || user.fullName || user.username}</p>
                        <p className="text-sm text-muted-foreground">
                          {user.role || (user.roles && user.roles.join(','))} • {user.email}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            (user.status || user.enabled) ? "bg-success/20 text-success" : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {user.status || (user.enabled ? 'active' : 'inactive')}
                        </span>
                        <Button variant="ghost" size="sm">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            {/* Students showcase by year - admin can view class lists here */}
            <StudentsShowcase />
            {/* Faculty assignments for the class */}
            <div className="mt-4">
              <FacultyShowcase />
            </div>
          </TabsContent>

          {/* System Tab */}
          <TabsContent value="system" className="space-y-4">
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle>System Health</CardTitle>
                <CardDescription>Current system metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {systemHealth.map((item, idx) => (
                    <div key={idx} className="p-4 border border-border rounded-lg">
                      <p className="text-sm text-muted-foreground mb-2">{item.metric}</p>
                      <p className="text-2xl font-bold text-foreground">{item.value}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-effect">
              <CardHeader>
                <CardTitle>Server Resource Usage</CardTitle>
                <CardDescription>CPU and Memory utilization</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={[
                      { name: "CPU", usage: 65 },
                      { name: "Memory", usage: 72 },
                      { name: "Disk", usage: 82 },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="usage" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Alerts Tab */}
          <TabsContent value="alerts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>System Alerts</CardTitle>
                <CardDescription>Recent system alerts and notifications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {alerts.map((alert) => (
                    <div key={alert.id} className="flex items-start gap-3 p-3 border border-border rounded-lg">
                      <div
                        className={`w-3 h-3 rounded-full mt-1.5 flex-shrink-0 ${
                          alert.level === "error"
                            ? "bg-destructive"
                            : alert.level === "warning"
                              ? "bg-yellow-500"
                              : "bg-blue-500"
                        }`}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{alert.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">{alert.time}</p>
                      </div>
                      <Button variant="ghost" size="sm">
                        Dismiss
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            <div className="flex justify-end gap-2">
              <Button variant="outline" className="gap-2 bg-transparent">
                <Download className="w-4 h-4" />
                Export All
              </Button>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Generate Report
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="glass-effect">
                <CardHeader>
                  <CardTitle>Available Reports</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {[
                      "User Activity Report",
                      "Course Performance Report",
                      "Attendance Summary",
                      "Financial Report",
                      "System Audit Log",
                      "Compliance Report",
                    ].map((report, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 hover:bg-muted rounded">
                        <p className="text-sm">{report}</p>
                        <Button variant="ghost" size="sm">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card className="glass-effect">
                <CardHeader>
                  <CardTitle>Quick Stats</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <p className="text-sm text-muted-foreground">New Users (Today)</p>
                      <p className="font-semibold">12</p>
                    </div>
                    <div className="flex justify-between">
                      <p className="text-sm text-muted-foreground">Active Sessions</p>
                      <p className="font-semibold">52</p>
                    </div>
                    <div className="flex justify-between">
                      <p className="text-sm text-muted-foreground">System Uptime</p>
                      <p className="font-semibold">99.8%</p>
                    </div>
                    <div className="flex justify-between">
                      <p className="text-sm text-muted-foreground">Failed Logins</p>
                      <p className="font-semibold">3</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer Actions */}
        <div className="flex gap-4 py-4">
          <Button variant="outline" className="gap-2 bg-transparent">
            <Download className="w-4 h-4" />
            Backup Database
          </Button>
          <Button variant="outline">View Audit Log</Button>
          <Button variant="outline">System Settings</Button>
        </div>
      </main>
    </div>
  )
}
