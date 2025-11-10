"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Badge } from "@/components/ui/badge"
import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/hooks/use-toast"

interface Grade {
  id: number
  studentId: number
  courseId: number
  courseName: string
  courseCode: string
  examType: string
  marksObtained: number
  totalMarks: number
  letterGrade: string
  gradePoint: number
  remarks?: string
}

export default function StudentMarks() {
  const [grades, setGrades] = useState<Grade[]>([])
  const [loading, setLoading] = useState(true)
  const [needsRollLink, setNeedsRollLink] = useState(false)
  const [rollInput, setRollInput] = useState("")

  useEffect(() => {
    loadGrades()
  }, [])

  const loadGrades = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        setLoading(false)
        return
      }

      // Get current user (might be a User entity not Student entity)
      const userRes = await fetch("http://localhost:8080/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
      if (!userRes.ok) { setLoading(false); return }
      const userData = await userRes.json()
  const email = userData.email || userData.username || ""
  // Try from stored student object first
  const storedStudentRaw = localStorage.getItem("student")
  let storedRoll: string | null = null
  try { if (storedStudentRaw) storedRoll = JSON.parse(storedStudentRaw)?.rollNumber || null } catch {}
  const savedRoll = localStorage.getItem("studentRollNumber")
  const possibleRoll = savedRoll || storedRoll || userData.rollNumber || (typeof userData.username === 'string' && /\d{5}A\d{4}/i.test(userData.username) ? userData.username : null)

      // Find student id by rollNumber first (new endpoint), then fallback to listing all and matching email
      let studentId: number | null = null
      try {
        if (possibleRoll) {
          const r = await fetch(`http://localhost:8080/api/students/roll/${possibleRoll}`)
          if (r.ok) {
            const s = await r.json()
            studentId = s?.id ?? null
          }
        }
        if (!studentId) {
          const studentsRes = await fetch("http://localhost:8080/api/students")
          if (studentsRes.ok) {
            const studentsList = await studentsRes.json()
            const foundByEmail = studentsList.find((s: any) => (s.email || '').toLowerCase() === (email || '').toLowerCase())
            if (foundByEmail) studentId = foundByEmail.id
          }
        }
      } catch (e) {
        console.warn("Could not resolve student id", e)
      }

      if (!studentId) {
        // No matching student record – use sample data for demo
        setNeedsRollLink(true)
        // Load sample data so faculty sees populated example
        setGrades(getSampleGrades())
        setLoading(false)
        return
      }

      // Get all grades for this student id
      const gradesRes = await fetch(`http://localhost:8080/api/grades/student/${studentId}`, { headers: { Authorization: `Bearer ${token}` } })
      if (gradesRes.ok) {
        const rawGrades = await rawGrades.json()
        // Normalize examType to lowercase and unfold course info if embedded
        const transformed: Grade[] = rawGrades.map((g: any) => ({
          id: g.id,
          studentId: g.student?.id || g.studentId || studentId,
          courseId: g.course?.id || g.courseId,
          courseName: g.course?.courseName || g.course?.name || g.courseName || "Course",
          courseCode: g.course?.courseCode || g.courseCode || "Code",
          examType: (g.examType || '').toLowerCase(),
          marksObtained: g.marksObtained,
          totalMarks: g.totalMarks,
          letterGrade: g.letterGrade,
          gradePoint: g.gradePoint,
          remarks: g.remarks,
        }))
        setGrades(transformed.length > 0 ? transformed : getSampleGrades())
      } else {
        setGrades(getSampleGrades())
      }
    } catch (error) {
      console.error("Error loading grades:", error)
      toast({
        title: "Error",
        description: "Failed to load marks",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const getGradesByExamType = (examType: string) => grades.filter(g => (g.examType || '').toLowerCase() === examType.toLowerCase())

  // Sample data for demonstration (when no student record or no grades exist)
  const getSampleGrades = (): Grade[] => [
    // Mid-1 Exams
    { id: 1001, studentId: 0, courseId: 1, courseCode: "DL", courseName: "Deep Learning", examType: "mid1", marksObtained: 27, totalMarks: 30, letterGrade: "A", gradePoint: 9 },
    { id: 1002, studentId: 0, courseId: 2, courseCode: "NIC", courseName: "Nature Inspired Computing", examType: "mid1", marksObtained: 25, totalMarks: 30, letterGrade: "B+", gradePoint: 8 },
    { id: 1003, studentId: 0, courseId: 3, courseCode: "WT", courseName: "Web Technologies", examType: "mid1", marksObtained: 28, totalMarks: 30, letterGrade: "A", gradePoint: 9 },
    { id: 1004, studentId: 0, courseId: 4, courseCode: "FSD", courseName: "Full Stack Development", examType: "mid1", marksObtained: 26, totalMarks: 30, letterGrade: "B+", gradePoint: 8 },
    { id: 1005, studentId: 0, courseId: 7, courseCode: "OE", courseName: "Open Elective", examType: "mid1", marksObtained: 24, totalMarks: 30, letterGrade: "B+", gradePoint: 8 },
    
    // Mid-2 Exams
    { id: 1006, studentId: 0, courseId: 1, courseCode: "DL", courseName: "Deep Learning", examType: "mid2", marksObtained: 28, totalMarks: 30, letterGrade: "A", gradePoint: 9 },
    { id: 1007, studentId: 0, courseId: 2, courseCode: "NIC", courseName: "Nature Inspired Computing", examType: "mid2", marksObtained: 26, totalMarks: 30, letterGrade: "B+", gradePoint: 8 },
    { id: 1008, studentId: 0, courseId: 3, courseCode: "WT", courseName: "Web Technologies", examType: "mid2", marksObtained: 29, totalMarks: 30, letterGrade: "A+", gradePoint: 10 },
    { id: 1009, studentId: 0, courseId: 4, courseCode: "FSD", courseName: "Full Stack Development", examType: "mid2", marksObtained: 27, totalMarks: 30, letterGrade: "A", gradePoint: 9 },
    { id: 1010, studentId: 0, courseId: 7, courseCode: "OE", courseName: "Open Elective", examType: "mid2", marksObtained: 25, totalMarks: 30, letterGrade: "B+", gradePoint: 8 },
    
    // Semester Exams
    { id: 1011, studentId: 0, courseId: 1, courseCode: "DL", courseName: "Deep Learning", examType: "semester", marksObtained: 54, totalMarks: 60, letterGrade: "A", gradePoint: 9 },
    { id: 1012, studentId: 0, courseId: 2, courseCode: "NIC", courseName: "Nature Inspired Computing", examType: "semester", marksObtained: 50, totalMarks: 60, letterGrade: "B+", gradePoint: 8 },
    { id: 1013, studentId: 0, courseId: 3, courseCode: "WT", courseName: "Web Technologies", examType: "semester", marksObtained: 56, totalMarks: 60, letterGrade: "A", gradePoint: 9 },
    { id: 1014, studentId: 0, courseId: 4, courseCode: "FSD", courseName: "Full Stack Development", examType: "semester", marksObtained: 52, totalMarks: 60, letterGrade: "B+", gradePoint: 8 },
    { id: 1015, studentId: 0, courseId: 7, courseCode: "OE", courseName: "Open Elective", examType: "semester", marksObtained: 48, totalMarks: 60, letterGrade: "B", gradePoint: 7 },
    
    // Lab Exams
    { id: 1016, studentId: 0, courseId: 5, courseCode: "DL-Lab", courseName: "Deep Learning Lab", examType: "lab", marksObtained: 19, totalMarks: 20, letterGrade: "A+", gradePoint: 10 },
    { id: 1017, studentId: 0, courseId: 6, courseCode: "FSD-Lab", courseName: "Full Stack Development Lab", examType: "lab", marksObtained: 18, totalMarks: 20, letterGrade: "A", gradePoint: 9 },
  ]

  const getGradeColor = (letter: string): string => {
    const colors: Record<string, string> = {
      "A+": "bg-green-600 text-white",
      "A": "bg-green-500 text-white",
      "B+": "bg-blue-500 text-white",
      "B": "bg-blue-400 text-white",
      "C": "bg-yellow-500 text-white",
      "D": "bg-orange-500 text-white",
      "F": "bg-red-600 text-white",
    }
    return colors[letter] || "bg-gray-500 text-white"
  }

  const ExamMarksTable = ({ data, title }: { data: Grade[], title: string }) => (
    <Card className="glass animate-fadeIn">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{data.length} subject(s)</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No marks available yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Subject</th>
                  <th className="text-right py-3 px-4 font-semibold text-foreground">Marks</th>
                  <th className="text-center py-3 px-4 font-semibold text-foreground">Grade</th>
                  <th className="text-center py-3 px-4 font-semibold text-foreground">Grade Point</th>
                  <th className="text-right py-3 px-4 font-semibold text-foreground">Percentage</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item) => {
                  const percentage = ((item.marksObtained / item.totalMarks) * 100).toFixed(1)
                  return (
                    <tr key={item.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="py-3 px-4 text-foreground font-medium">
                        {item.courseCode} - {item.courseName}
                      </td>
                      <td className="text-right py-3 px-4 font-semibold text-foreground">
                        {item.marksObtained}/{item.totalMarks}
                      </td>
                      <td className="text-center py-3 px-4">
                        <Badge className={getGradeColor(item.letterGrade)}>
                          {item.letterGrade}
                        </Badge>
                      </td>
                      <td className="text-center py-3 px-4 font-semibold text-foreground">
                        {item.gradePoint}
                      </td>
                      <td className="text-right py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            parseFloat(percentage) >= 80
                              ? "bg-green-100 text-green-700"
                              : parseFloat(percentage) >= 60
                                ? "bg-blue-100 text-blue-700"
                                : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {percentage}%
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  )

  const calculateAverage = (examType: string) => {
    const examGrades = getGradesByExamType(examType)
    if (examGrades.length === 0) return 0
    const sum = examGrades.reduce((acc, g) => acc + (g.marksObtained / g.totalMarks) * 100, 0)
    return parseFloat((sum / examGrades.length).toFixed(2))
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {needsRollLink && (
        <Card>
          <CardHeader>
            <CardTitle>Link Your Roll Number</CardTitle>
            <CardDescription>
              We couldn’t find your student profile from the login. Enter your roll number once to view your marks.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 max-w-md">
              <Input value={rollInput} onChange={(e) => setRollInput(e.target.value.trim())} placeholder="e.g. 23915A6606" />
              <Button
                onClick={async () => {
                  if (!rollInput) return
                  localStorage.setItem("studentRollNumber", rollInput)
                  setNeedsRollLink(false)
                  await loadGrades()
                }}
              >Save</Button>
            </div>
          </CardContent>
        </Card>
      )}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-2">Academic Marks</h2>
          <p className="text-muted-foreground">View all your examination marks and performance</p>
        </div>
        <Button onClick={loadGrades} variant="outline" size="sm" disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {loading ? (
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">Loading marks...</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Tabs defaultValue="mid1" className="space-y-4">
            <TabsList className="grid grid-cols-2 md:grid-cols-4 w-full">
              <TabsTrigger value="mid1">
                Mid-1 ({getGradesByExamType("mid1").length})
              </TabsTrigger>
              <TabsTrigger value="mid2">
                Mid-2 ({getGradesByExamType("mid2").length})
              </TabsTrigger>
              <TabsTrigger value="semester">
                Semester ({getGradesByExamType("semester").length})
              </TabsTrigger>
              <TabsTrigger value="lab">
                Lab ({getGradesByExamType("lab").length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="mid1">
              <ExamMarksTable 
                data={getGradesByExamType("mid1")} 
                title="Mid-1 Examination Marks" 
              />
            </TabsContent>

            <TabsContent value="mid2">
              <ExamMarksTable 
                data={getGradesByExamType("mid2")} 
                title="Mid-2 Examination Marks" 
              />
            </TabsContent>

            <TabsContent value="semester">
              <ExamMarksTable 
                data={getGradesByExamType("semester")} 
                title="Semester Examination Marks" 
              />
            </TabsContent>

            <TabsContent value="lab">
              <ExamMarksTable 
                data={getGradesByExamType("lab")} 
                title="Lab Examination Marks" 
              />
            </TabsContent>
          </Tabs>

          <Card className="glass animate-slideUp">
            <CardHeader>
              <CardTitle>Overall Performance Comparison</CardTitle>
              <CardDescription>Average percentage across all examination types</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart
                  data={[
                    { exam: "Mid-1", average: calculateAverage("mid1") || 0 },
                    { exam: "Mid-2", average: calculateAverage("mid2") || 0 },
                    { exam: "Semester", average: calculateAverage("semester") || 0 },
                    { exam: "Lab", average: calculateAverage("lab") || 0 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="exam" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "var(--color-card)", border: "1px solid var(--color-border)" }}
                    formatter={(value: number) => [`${value.toFixed(2)}%`, "Average"]}
                  />
                  <Bar dataKey="average" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Mid-1 Average</CardDescription>
                <CardTitle className="text-2xl">{calculateAverage("mid1")}%</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Mid-2 Average</CardDescription>
                <CardTitle className="text-2xl">{calculateAverage("mid2")}%</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Semester Average</CardDescription>
                <CardTitle className="text-2xl">{calculateAverage("semester")}%</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Lab Average</CardDescription>
                <CardTitle className="text-2xl">{calculateAverage("lab")}%</CardTitle>
              </CardHeader>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
