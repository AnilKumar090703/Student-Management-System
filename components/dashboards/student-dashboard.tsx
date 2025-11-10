"use client"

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
import StudentAttendance from "@/components/dashboards/student-attendance"
import { BookOpen, Clock, Trophy, AlertCircle, Download, Bell, LogOut, User } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import { useRouter } from "next/navigation"

export default function StudentDashboard() {
  // Load student info from localStorage if available (set by login-page)
  const [studentInfo, setStudentInfo] = useState<any>({
    name: "Anilkmar",
    rollNumber: "23915A6606",
    department: "CSE (AI & ML)",
    year: " VI Year",
    cgpa: 8.5,
    semester: "I",
  })
  const [role, setRole] = useState<string | null>(null)
  const [studentPhoto, setStudentPhoto] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [annOpen, setAnnOpen] = useState(false)

  const router = useRouter()

  // Load from localStorage fallback, then try to refresh from backend /api/auth/me
  useEffect(() => {
    try {
      const raw = localStorage.getItem("student")
      if (raw) {
        const s = JSON.parse(raw)
        setStudentInfo((prev: any) => ({
          ...prev,
          name: s.firstName && s.lastName ? `${s.firstName} ${s.lastName}` : s.name || prev.name,
          rollNumber: s.rollNumber || prev.rollNumber,
          department: s.course || prev.department,
        }))
      }
    } catch (e) {
      console.error("Failed to parse student from localStorage", e)
    }

    // load role and username from storage
    const storedRole = localStorage.getItem("role")
    const storedUsername = localStorage.getItem("username")
    if (storedRole) setRole(storedRole)

    const token = localStorage.getItem("token")

    // If we don't have student info, try to fetch from backend
    if (token) {
      fetch("http://localhost:8080/api/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => {
          if (!res.ok) throw new Error("Unauthorized")
          return res.json()
        })
        .then((s) => {
          if (s) {
            localStorage.setItem("student", JSON.stringify(s))
            setStudentInfo((prev: any) => ({
              ...prev,
              // name prefers first+last, then name field, then previous
              name: s.firstName && s.lastName ? `${s.firstName} ${s.lastName}` : s.name || prev.name,
              firstName: s.firstName || prev.firstName,
              lastName: s.lastName || prev.lastName,
              rollNumber: s.rollNumber || prev.rollNumber,
              department: s.course || s.department || prev.department,
              // optional fields
              email: s.email || prev.email,
              cgpa: s.cgpa || prev.cgpa,
              semester: s.semester || prev.semester,
              year: s.year || prev.year,
              college: s.college || s.collegeName || s.institution || prev.college || prev.collegeName || prev.institution,
            }))
          } else if (storedUsername) {
            // no student object returned, use stored username
            setStudentInfo((prev: any) => ({ ...prev, name: storedUsername }))
          }
        })
        .catch((_) => {
          // If token expired or invalid, clear and redirect to login
          console.warn("Failed to refresh student from API; clearing session")
          localStorage.removeItem("token")
          localStorage.removeItem("student")
          router.push("/")
        })
    } else if (storedUsername) {
      // no token but username available - show it
      setStudentInfo((prev: any) => ({ ...prev, name: storedUsername }))
    }
  }, [router])

  // load stored photo from localStorage
  useEffect(() => {
    try {
      // Prefer a per-user photo key to avoid showing another user's picture.
      // Use rollNumber / id from stored `student` object when available,
      // otherwise fall back to the `username` key. For backward-compatibility
      // migrate a legacy `studentPhoto` value to the per-user key if present.
      const raw = localStorage.getItem("student")
      let userId: string | null = null
      if (raw) {
        try {
          const s = JSON.parse(raw)
          userId = s.rollNumber || s.id || s.email || null
        } catch (e) {
          // ignore parse errors
        }
      }
      const storedUsername = localStorage.getItem("username")
      const key = userId ? `studentPhoto_${userId}` : storedUsername ? `studentPhoto_${storedUsername}` : "studentPhoto"

      // Try per-user key first
      let p = localStorage.getItem(key)

      // If not present, check legacy key and migrate it to per-user key when possible
      if (!p) {
        const legacy = localStorage.getItem("studentPhoto")
        if (legacy && key !== "studentPhoto") {
          try {
            localStorage.setItem(key, legacy)
            // remove legacy entry to avoid accidental reuse
            localStorage.removeItem("studentPhoto")
          } catch (err) {
            // ignore quota errors
          }
          p = legacy
        } else if (legacy) {
          p = legacy
        }
      }

      if (p) setStudentPhoto(p)
    } catch (e) {
      console.warn("Failed to load stored student photo", e)
    }
  }, [])

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result as string
      try {
        // Save under a per-user photo key when possible
        const raw = localStorage.getItem("student")
        let userId: string | null = null
        if (raw) {
          try {
            const s = JSON.parse(raw)
            userId = s.rollNumber || s.id || s.email || null
          } catch (e) {
            // ignore
          }
        }
        const storedUsername = localStorage.getItem("username")
        const key = userId ? `studentPhoto_${userId}` : storedUsername ? `studentPhoto_${storedUsername}` : "studentPhoto"
        localStorage.setItem(key, dataUrl)
      } catch (err) {
        console.warn("Failed to save photo to localStorage", err)
      }
      setStudentPhoto(dataUrl)
    }
    reader.readAsDataURL(file)
  }

  const openFilePicker = () => {
    fileInputRef.current?.click()
  }

  // fetch announcements when popover opens
  useEffect(() => {
    if (!annOpen) return
    fetch("http://localhost:8080/api/announcements")
      .then((r) => r.json())
      .then((data) => setAnnouncements(data || []))
      .catch((_) => setAnnouncements([]))
  }, [annOpen])

  // 4th Year course data — replaced with your provided clean table (Category, Subject, Course Code)
  // If any credits/grades/status should differ, tell me and I'll update them.
  const courses = [
    { id: 1, category: "PC", code: "AZZ75FZ", name: "Deep Learning", credits: 4, grade: "A", status: "in-progress" },
    { id: 2, category: "H&S", code: "A2275H9", name: "Nature Inspired Computing", credits: 2, grade: "B", status: "in-progress" },
    { id: 3, category: "PE-3", code: "A227562", name: "Full Stack Development", credits: 3, grade: "A-", status: "in-progress" },
    { id: 4, category: "PE-4", code: "A2275H3", name: "Web Technologies", credits: 3, grade: "B+", status: "in-progress" },
    { id: 5, category: "PC LAB", code: "—", name: "Deep Learning Lab", credits: 1, grade: "", status: "in-progress" },
    { id: 6, category: "PE-3 LAB", code: "A2275C8", name: "Full Stack Development Lab", credits: 1, grade: "B", status: "in-progress" },
    { id: 7, category: "PW", code: "A2275PS1", name: "Project Stage - 1", credits: 6, grade: "", status: "in-progress" },
  ]

  // Attendance data aligned with 4th-year courses
  const attendanceData = [
    { subject: "Deep Learning (AZZ75FZ)", attendance: 92 },
    { subject: "Nature Inspired Computing (A2275H9)", attendance: 89 },
    { subject: "Full Stack Development (A227562)", attendance: 88 },
    { subject: "Web Technologies (A2275H3)", attendance: 85 },
    { subject: "Deep Learning Lab", attendance: 95 },
    { subject: "Full Stack Dev Lab (A2275C8)", attendance: 90 },
    { subject: "Project Stage - 1 (A2275PS1)", attendance: 80 },
  ]

  const calcAverageAttendance = () => {
    if (!attendanceData || attendanceData.length === 0) return null
    const avg = attendanceData.reduce((a, b) => a + b.attendance, 0) / attendanceData.length
    return Math.round(avg)
  }

  const avgAttendance = calcAverageAttendance()

  const toRoman = (n: number) => {
    const romans = ['','I','II','III','IV','V','VI','VII','VIII','IX']
    return romans[n] || String(n)
  }

  const formatYearSemester = (year: any, semester: any) => {
    let y = year
    if (typeof year === 'string' && /^\d+$/.test(year)) y = parseInt(year, 10)
    const yearText = typeof y === 'number' ? `${y} Year` : (y || '-')

    let semText = semester
    if (typeof semester === 'string' && /^\d+$/.test(semester)) semText = parseInt(semester, 10)
    if (typeof semText === 'number') semText = `${toRoman(semText)} Semester`
    return `${yearText} • ${semText}`
  }

  // computed display values
  const displayName = ((): string => {
    const f = studentInfo.firstName || ''
    const l = studentInfo.lastName || ''
    const combined = `${f} ${l}`.trim()
    if (studentInfo.name && studentInfo.name.trim().length > 0) return studentInfo.name
    if (combined.length > 0) return combined
    // fallback to rollNumber or placeholder
    return studentInfo.rollNumber || 'Student'
  })()

  const collegeText = studentInfo.college || studentInfo.collegeName || studentInfo.course || studentInfo.department || 'Your College'

  // Mock grade distribution
  const gradeData = [
    { name: "A+", value: 2 },
    { name: "A", value: 5 },
    { name: "B+", value: 3 },
    { name: "B", value: 1 },
  ]

  // Mock schedule data
  const schedule = [
    { day: "Monday", classes: ["ML 9:00-10:30", "WD 11:00-12:30"] },
    { day: "Tuesday", classes: ["DS 9:00-10:30", "CC 2:00-3:30"] },
    { day: "Wednesday", classes: ["ML 10:00-11:30", "DS 3:00-4:30"] },
  ]

  const COLORS = ["#0D47A1", "#2196F3", "#42A5F5", "#90CAF9"]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-gradient-to-r from-purple-900 via-purple-800 to-purple-900 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-foreground font-extrabold text-3xl">Student - Portal</h1>
          </div>
          <div className="flex items-center gap-4">
            <Popover open={annOpen} onOpenChange={setAnnOpen}>
              <PopoverTrigger>
                <button className="relative p-2 hover:bg-muted rounded-lg transition-colors">
                  <Bell className="w-5 h-5 text-muted-foreground" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold">Announcements</h4>
                  <div className="max-h-56 overflow-auto">
                    {announcements.length === 0 ? (
                      <div className="text-sm text-muted-foreground">No announcements</div>
                    ) : (
                      announcements.map((a) => (
                        <div key={a.id} className="p-2 border-b border-border">
                          <div className="font-medium">{a.title}</div>
                          <div className="text-xs text-muted-foreground truncate">{a.content}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            <button
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              onClick={() => router.push('/student?tab=profile')}
              aria-label="Open profile"
              title="Open profile"
            >
              <User className="w-5 h-5 text-muted-foreground" />
            </button>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 bg-transparent"
              onClick={() => {
                localStorage.removeItem("token")
                localStorage.removeItem("student")
                router.push("/")
              }}
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Unified Profile Card (single container) */}
        <div className="animate-fadeIn">
          <div className="grid grid-cols-1 gap-6">
            <div>
              <div className="glass p-6 rounded-lg flex flex-col md:flex-row items-start md:items-center gap-6">
                <div className="flex-shrink-0">
                  {studentPhoto ? (
                    <img src={studentPhoto} alt="student" className="w-36 h-36 rounded-full object-cover border-2 border-primary" />
                  ) : (
                    <div className="w-36 h-36 rounded-full bg-muted flex items-center justify-center text-3xl font-bold text-muted-foreground">
                      {studentInfo.name ? studentInfo.name.charAt(0).toUpperCase() : "S"}
                    </div>
                  )}
                </div>

                <div className="flex-1 w-full">
                  <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                    <div className="flex-1">
                      <h2 className="text-2xl font-bold text-foreground">{displayName}</h2>
                      <p className="text-sm text-muted-foreground">{studentInfo.email || ""}</p>
                      <p className="text-sm text-muted-foreground mt-1">{collegeText}</p>
                    </div>

                    <div className="mt-2 md:mt-0">
                      <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                      <Button onClick={openFilePicker} className="px-4 py-2 rounded-md bg-primary text-white">Upload Photo</Button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-xs text-muted-foreground">College ID</div>
                      <div className="font-medium">{studentInfo.rollNumber || '-'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Department</div>
                      <div className="font-medium">{studentInfo.department || '-'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Year / Semester</div>
                      <div className="font-medium">{formatYearSemester(studentInfo.year, studentInfo.semester)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Average Attendance</div>
                      <div className="font-medium">{avgAttendance != null ? `${avgAttendance}%` : '-'}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-slideUp">
          <Card className="glass hover:shadow-lg transition-all duration-300 transform hover:scale-105 min-h-[120px]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current CGPA</CardTitle>
              <Trophy className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{studentInfo.cgpa}</div>
              <p className="text-xs text-muted-foreground">Cumulative GPA</p>
            </CardContent>
          </Card>

          <Card className="glass hover:shadow-lg transition-all duration-300 transform hover:scale-105 min-h-[120px]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Attendance</CardTitle>
              <Clock className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">90%</div>
              <p className="text-xs text-muted-foreground">Semester average</p>
            </CardContent>
          </Card>

          <Card className="glass hover:shadow-lg transition-all duration-300 transform hover:scale-105 min-h-[120px]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Semester</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{studentInfo.semester}</div>
              <p className="text-xs text-muted-foreground">Current semester</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs Section */}
        <Tabs defaultValue="courses" className="space-y-4 animate-slideUp">
          <TabsList className="grid w-full grid-cols-4 glass">
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Courses Tab */}
          <TabsContent value="courses" className="space-y-4">
            <Card className="glass">
              <CardHeader>
                <CardTitle>Enrolled Courses</CardTitle>
                <CardDescription>Your current and completed courses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {courses.map((course, idx) => (
                    <div
                      key={course.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-all duration-300 transform hover:translate-x-1 animate-fadeIn"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">
                          {course.code} - {course.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {course.credits} credits • {course.status === "in-progress" ? "In Progress" : "Completed"}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            course.grade.startsWith("A") ? "bg-success/20 text-success" : "bg-accent/20 text-accent"
                          }`}
                        >
                          Grade: {course.grade}
                        </div>
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Attendance Tab */}
          <TabsContent value="attendance" className="space-y-4">
            <Card className="glass">
              <CardHeader>
                <CardTitle>Attendance Overview</CardTitle>
                <CardDescription>Your attendance percentage by subject</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Thin colorful bar overview */}
                <div style={{ height: 120 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={attendanceData} margin={{ top: 8, right: 12, left: 12, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis dataKey="subject" tick={{ fontSize: 12 }} />
                      <YAxis hide domain={[0, 100]} />
                      <Tooltip />
                      <Bar dataKey="attendance" radius={[6, 6, 0, 0]}>
                        {attendanceData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={["#ef4444", "#f97316", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899"][idx % 7]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Calendar view below for per-day attendance */}
                <div className="mt-6">
                  <StudentAttendance />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Schedule Tab */}
          <TabsContent value="schedule" className="space-y-4">
            <Card className="glass">
              <CardHeader>
                <CardTitle>Weekly Schedule</CardTitle>
                <CardDescription>Your class timetable for this week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {schedule.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 border border-border rounded-lg hover:bg-primary/5 transition-colors animate-fadeIn"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <p className="font-semibold text-foreground mb-2">{item.day}</p>
                      <div className="space-y-2">
                        {item.classes.map((cls, cidx) => (
                          <div key={cidx} className="flex items-center gap-3 text-sm text-muted-foreground">
                            <div className="w-2 h-2 bg-primary rounded-full" />
                            {cls}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="glass">
                <CardHeader>
                  <CardTitle>Grade Distribution</CardTitle>
                  <CardDescription>Your grades across all courses</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={gradeData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {gradeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="glass">
                <CardHeader>
                  <CardTitle>Performance Trend</CardTitle>
                  <CardDescription>Your CGPA over semesters</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart
                      data={[
                        { semester: "I", cgpa: 7.8 },
                        { semester: "II", cgpa: 8.0 },
                        { semester: "III", cgpa: 8.2 },
                        { semester: "IV", cgpa: 8.4 },
                        { semester: "V", cgpa: 8.45 },
                        { semester: "VI", cgpa: 8.5 },
                      ]}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis dataKey="semester" />
                      <YAxis domain={[7, 9]} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="cgpa"
                        stroke="var(--color-primary)"
                        strokeWidth={2}
                        dot={{ fill: "var(--color-primary)", r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer Actions */}
        <div className="flex gap-4 py-4 animate-slideUp">
          <Button variant="outline" className="gap-2 bg-transparent">
            <Download className="w-4 h-4" />
            Download Transcript
          </Button>
          <Button variant="outline">View Assignments</Button>
          <Button variant="outline">Contact Advisor</Button>
        </div>
      </main>
    </div>
  )
}
