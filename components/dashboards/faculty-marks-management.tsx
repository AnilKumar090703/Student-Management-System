"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/hooks/use-toast"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Save, RefreshCw } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface Student {
  id: number
  rollNumber: string
  name: string
  email: string
  department?: string
  year?: number
}

interface Grade {
  id?: number
  studentId: number
  studentName?: string
  rollNumber?: string
  courseId: number
  courseName?: string
  examType: string
  marksObtained: number
  totalMarks: number
  letterGrade: string
  gradePoint: number
  remarks?: string
}

interface Course {
  id: number
  courseCode: string
  courseName: string
  department: string
}

interface StudentMarks {
  studentId: number
  marksObtained?: number | null
  totalMarks?: number | null
  remarks?: string
}

export default function FacultyMarksManagement() {
  const [courses, setCourses] = useState<Course[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [grades, setGrades] = useState<Grade[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string>("")
  const [selectedExamType, setSelectedExamType] = useState<string>("mid1")
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [studentMarks, setStudentMarks] = useState<Map<number, StudentMarks>>(new Map())
  // cache of resolved DB student ids by roll number to avoid repeated lookups/creates
  const [studentIdCache] = useState<Map<string, number>>(new Map())

  const examTypes = [
    { value: "mid1", label: "Mid-1 Exam", totalMarks: 30 },
    { value: "mid2", label: "Mid-2 Exam", totalMarks: 30 },
    { value: "semester", label: "Semester Exam", totalMarks: 60 },
    { value: "lab", label: "Lab Exam", totalMarks: 20 },
  ]

  const getDefaultTotalMarks = (examType: string): number => {
    const exam = examTypes.find(e => e.value === examType)
    return exam?.totalMarks || 100
  }

  // Resolve a student's real DB id using roll number, creating the student if needed
  const ensureStudentId = async (student: Student | undefined, token: string): Promise<number | null> => {
    if (!student) return null
    // if the id present in our list is already a DB id and we've used it before, accept it
    if (student.id && student.id > 0 && !Number.isNaN(student.id)) return student.id
    // prefer cache by roll number
    if (student.rollNumber && studentIdCache.has(student.rollNumber)) {
      return studentIdCache.get(student.rollNumber) as number
    }

    try {
      // 1) Try lookup by roll number
      if (student.rollNumber) {
        const findRes = await fetch(`http://localhost:8080/api/students/roll/${encodeURIComponent(student.rollNumber)}`)
        if (findRes.ok) {
          const found = await findRes.json()
          if (found?.id) {
            studentIdCache.set(student.rollNumber, found.id)
            return found.id
          }
        }
      }

      // 2) Create minimal student (rollNumber and email are the only required by our model)
      const [firstName, ...rest] = (student.name || "").split(" ")
      const lastName = rest.join(" ")
      const createRes = await fetch("http://localhost:8080/api/students", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          rollNumber: student.rollNumber,
          firstName: firstName || student.rollNumber,
          lastName: lastName || "",
          email: student.email || `${student.rollNumber}@example.com`,
          department: student.department || "CSE",
          year: student.year || 3,
        })
      })
      if (createRes.ok) {
        const created = await createRes.json()
        if (created?.id) {
          if (student.rollNumber) studentIdCache.set(student.rollNumber, created.id)
          return created.id
        }
      } else {
        const msg = await createRes.text()
        // If duplicate roll number, fetch existing
        if (msg.includes("Duplicate") || msg.includes("UK_kmd86jf") || msg.toLowerCase().includes("unique")) {
          if (student.rollNumber) {
            try {
              const listRes = await fetch("http://localhost:8080/api/students")
              if (listRes.ok) {
                const list = await listRes.json()
                const found = list.find((s: any) => s.rollNumber === student.rollNumber)
                if (found?.id) {
                  studentIdCache.set(student.rollNumber, found.id)
                  return found.id
                }
              }
            } catch {}
          }
        } else {
          console.error(`Failed to create student ${student.rollNumber}: ${msg}`)
        }
      }
    } catch (e) {
      console.error("ensureStudentId error", e)
    }
    return null
  }

  // Load courses taught by this faculty
  useEffect(() => {
    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        setCourses([
          { id: 1, courseCode: "DL", courseName: "Deep Learning", department: "CSE" },
          { id: 2, courseCode: "NIC", courseName: "Nature Inspired Computing", department: "CSE" },
          { id: 3, courseCode: "FSD", courseName: "Full Stack Development", department: "CSE" },
          { id: 4, courseCode: "WT", courseName: "Web Technologies", department: "CSE" },
          { id: 5, courseCode: "DL-Lab", courseName: "Deep Learning Lab", department: "CSE" },
          { id: 6, courseCode: "FSD-Lab", courseName: "Full Stack Development Lab", department: "CSE" },
          { id: 7, courseCode: "OE", courseName: "Open Elective", department: "CSE" },
        ])
        setSelectedCourse("1")
        return
      }

      const userRes = await fetch("http://localhost:8080/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
      
      if (!userRes.ok) {
        setCourses([
          { id: 1, courseCode: "DL", courseName: "Deep Learning", department: "CSE" },
          { id: 2, courseCode: "NIC", courseName: "Nature Inspired Computing", department: "CSE" },
          { id: 3, courseCode: "FSD", courseName: "Full Stack Development", department: "CSE" },
          { id: 4, courseCode: "WT", courseName: "Web Technologies", department: "CSE" },
          { id: 5, courseCode: "DL-Lab", courseName: "Deep Learning Lab", department: "CSE" },
          { id: 6, courseCode: "FSD-Lab", courseName: "Full Stack Development Lab", department: "CSE" },
          { id: 7, courseCode: "OE", courseName: "Open Elective", department: "CSE" },
        ])
        setSelectedCourse("1")
        return
      }

      const userData = await userRes.json()
      const email = userData.email || userData.username

      const facultyRes = await fetch(`http://localhost:8080/api/faculty/email/${email}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (facultyRes.ok) {
        const facultyData = await facultyRes.json()
        const coursesRes = await fetch(`http://localhost:8080/api/courses/faculty/${facultyData.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (coursesRes.ok) {
          const coursesData = await coursesRes.json()
          setCourses(coursesData)
          if (coursesData.length > 0) {
            setSelectedCourse(coursesData[0].id.toString())
          }
        } else {
          setCourses([
            { id: 1, courseCode: "DL", courseName: "Deep Learning", department: "CSE" },
            { id: 2, courseCode: "NIC", courseName: "Nature Inspired Computing", department: "CSE" },
            { id: 3, courseCode: "FSD", courseName: "Full Stack Development", department: "CSE" },
            { id: 4, courseCode: "WT", courseName: "Web Technologies", department: "CSE" },
            { id: 5, courseCode: "DL-Lab", courseName: "Deep Learning Lab", department: "CSE" },
            { id: 6, courseCode: "FSD-Lab", courseName: "Full Stack Development Lab", department: "CSE" },
            { id: 7, courseCode: "OE", courseName: "Open Elective", department: "CSE" },
          ])
          setSelectedCourse("1")
        }
      }
    } catch (error) {
      console.error("Error loading courses:", error)
      setCourses([
        { id: 1, courseCode: "DL", courseName: "Deep Learning", department: "CSE" },
        { id: 2, courseCode: "NIC", courseName: "Nature Inspired Computing", department: "CSE" },
        { id: 3, courseCode: "FSD", courseName: "Full Stack Development", department: "CSE" },
        { id: 4, courseCode: "WT", courseName: "Web Technologies", department: "CSE" },
        { id: 5, courseCode: "DL-Lab", courseName: "Deep Learning Lab", department: "CSE" },
        { id: 6, courseCode: "FSD-Lab", courseName: "Full Stack Development Lab", department: "CSE" },
        { id: 7, courseCode: "OE", courseName: "Open Elective", department: "CSE" },
      ])
      setSelectedCourse("1")
    }
  }

  // Load students and grades when course/exam changes
  useEffect(() => {
    if (selectedCourse) {
      loadStudentsAndGrades()
    }
  }, [selectedCourse, selectedExamType])

  const loadStudentsAndGrades = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      
      // Load all 70 students
      const allStudents = [
        { id: 1, rollNumber: "22911A6601", name: "ALUGANI SAI SUJITH", email: "22911A6601@example.com", department: "CSE", year: 3 },
        { id: 2, rollNumber: "22911A6602", name: "ALUGARI AVINASH REDDY", email: "22911A6602@example.com", department: "CSE", year: 3 },
        { id: 3, rollNumber: "22911A6603", name: "ANDHE DIVYA SREE", email: "22911A6603@example.com", department: "CSE", year: 3 },
        { id: 4, rollNumber: "22911A6604", name: "ANUSHKA SAHOO", email: "22911A6604@example.com", department: "CSE", year: 3 },
        { id: 5, rollNumber: "22911A6605", name: "ARRURI KEERTHI SREE", email: "22911A6605@example.com", department: "CSE", year: 3 },
        { id: 6, rollNumber: "22911A6606", name: "BALAPURAM SANNITH RAJ", email: "22911A6606@example.com", department: "CSE", year: 3 },
        { id: 7, rollNumber: "22911A6607", name: "BANDI PURUSHOTHAM", email: "22911A6607@example.com", department: "CSE", year: 3 },
        { id: 8, rollNumber: "22911A6608", name: "BASPALLY TEJASREE", email: "22911A6608@example.com", department: "CSE", year: 3 },
        { id: 9, rollNumber: "22911A6609", name: "CHETLAPALLI MANOGNA", email: "22911A6609@example.com", department: "CSE", year: 3 },
        { id: 10, rollNumber: "22911A6610", name: "CHITTRI SAGAR RAO", email: "22911A6610@example.com", department: "CSE", year: 3 },
        { id: 11, rollNumber: "22911A6611", name: "DUDYALA VAISHNAVI", email: "22911A6611@example.com", department: "CSE", year: 3 },
        { id: 12, rollNumber: "22911A6612", name: "GADDAM SRINIVAS", email: "22911A6612@example.com", department: "CSE", year: 3 },
        { id: 13, rollNumber: "22911A6613", name: "GAJULA HARI CHANDAN", email: "22911A6613@example.com", department: "CSE", year: 3 },
        { id: 14, rollNumber: "22911A6614", name: "GANDIKOTA PRIYANKA", email: "22911A6614@example.com", department: "CSE", year: 3 },
        { id: 15, rollNumber: "22911A6615", name: "GANDLA SRIVIDHYA", email: "22911A6615@example.com", department: "CSE", year: 3 },
        { id: 16, rollNumber: "22911A6616", name: "GOTURI MOUNIKA", email: "22911A6616@example.com", department: "CSE", year: 3 },
        { id: 17, rollNumber: "22911A6617", name: "JENSEN JOSEPH", email: "22911A6617@example.com", department: "CSE", year: 3 },
        { id: 18, rollNumber: "22911A6618", name: "K NAVEEN", email: "22911A6618@example.com", department: "CSE", year: 3 },
        { id: 19, rollNumber: "22911A6619", name: "KALLAKURI ADITYA", email: "22911A6619@example.com", department: "CSE", year: 3 },
        { id: 20, rollNumber: "22911A6620", name: "KANDIKATLA TEJA VARDHAN", email: "22911A6620@example.com", department: "CSE", year: 3 },
        { id: 21, rollNumber: "22911A6621", name: "KANDIKONDA MANIDEEP GOUD", email: "22911A6621@example.com", department: "CSE", year: 3 },
        { id: 22, rollNumber: "22911A6622", name: "KANDURI KRISHNA", email: "22911A6622@example.com", department: "CSE", year: 3 },
        { id: 23, rollNumber: "22911A6623", name: "KANNAREDDY SHIVAKUMAR REDDY", email: "22911A6623@example.com", department: "CSE", year: 3 },
        { id: 24, rollNumber: "22911A6624", name: "KARNAM ASHWIN KUMAR", email: "22911A6624@example.com", department: "CSE", year: 3 },
        { id: 25, rollNumber: "22911A6625", name: "KOLA JITHENDHAR REDDY", email: "22911A6625@example.com", department: "CSE", year: 3 },
        { id: 26, rollNumber: "22911A6626", name: "KOLLABATHULA SATHVIKA", email: "22911A6626@example.com", department: "CSE", year: 3 },
        { id: 27, rollNumber: "22911A6627", name: "KONDAVENI KAVERI", email: "22911A6627@example.com", department: "CSE", year: 3 },
        { id: 28, rollNumber: "22911A6628", name: "KULLAPAREDDY HEMA SREE", email: "22911A6628@example.com", department: "CSE", year: 3 },
        { id: 29, rollNumber: "22911A6629", name: "KUPPE KARUNYA GOUD", email: "22911A6629@example.com", department: "CSE", year: 3 },
        { id: 30, rollNumber: "22911A6630", name: "MALOTHU SATHYANANDINI", email: "22911A6630@example.com", department: "CSE", year: 3 },
        { id: 31, rollNumber: "22911A6631", name: "MATTA CHETANKUMAR GOUD", email: "22911A6631@example.com", department: "CSE", year: 3 },
        { id: 32, rollNumber: "22911A6632", name: "MATTA LAXMI SAI SREE", email: "22911A6632@example.com", department: "CSE", year: 3 },
        { id: 33, rollNumber: "22911A6634", name: "MOHAMMED AZHARUDDIN", email: "22911A6634@example.com", department: "CSE", year: 3 },
        { id: 34, rollNumber: "22911A6635", name: "MOHAMMED EHSANULLAH ARJUMAND", email: "22911A6635@example.com", department: "CSE", year: 3 },
        { id: 35, rollNumber: "22911A6636", name: "MOHAMMED HAROON AYAN ALI", email: "22911A6636@example.com", department: "CSE", year: 3 },
        { id: 36, rollNumber: "22911A6637", name: "MOHAMMED MUZAMMIL", email: "22911A6637@example.com", department: "CSE", year: 3 },
        { id: 37, rollNumber: "22911A6638", name: "MOLGARA RAVI", email: "22911A6638@example.com", department: "CSE", year: 3 },
        { id: 38, rollNumber: "22911A6639", name: "MULA SRIVANI", email: "22911A6639@example.com", department: "CSE", year: 3 },
        { id: 39, rollNumber: "22911A6640", name: "MULGI VEERESH", email: "22911A6640@example.com", department: "CSE", year: 3 },
        { id: 40, rollNumber: "22911A6641", name: "NENAVATH ASHOK", email: "22911A6641@example.com", department: "CSE", year: 3 },
        { id: 41, rollNumber: "22911A6642", name: "NIDUGURTHI DINESH KUMAR", email: "22911A6642@example.com", department: "CSE", year: 3 },
        { id: 42, rollNumber: "22911A6643", name: "NYALAKANTI SIDDHARTH", email: "22911A6643@example.com", department: "CSE", year: 3 },
        { id: 43, rollNumber: "22911A6644", name: "PANDRI RITHIKA", email: "22911A6644@example.com", department: "CSE", year: 3 },
        { id: 44, rollNumber: "22911A6645", name: "PODICHETI LAKSHMI KAMAL", email: "22911A6645@example.com", department: "CSE", year: 3 },
        { id: 45, rollNumber: "22911A6646", name: "POLICEPATEL PARTHA SARATHI REDDY", email: "22911A6646@example.com", department: "CSE", year: 3 },
        { id: 46, rollNumber: "22911A6647", name: "PYLA UDAY KIRAN", email: "22911A6647@example.com", department: "CSE", year: 3 },
        { id: 47, rollNumber: "22911A6648", name: "RAGULA SHIVAPRASAD", email: "22911A6648@example.com", department: "CSE", year: 3 },
        { id: 48, rollNumber: "22911A6649", name: "RANGAROUTHU BALAVEERA VENKATA ADITYA", email: "22911A6649@example.com", department: "CSE", year: 3 },
        { id: 49, rollNumber: "22911A6650", name: "RATHNA JAYANTH", email: "22911A6650@example.com", department: "CSE", year: 3 },
        { id: 50, rollNumber: "22911A6651", name: "ROUTHU RAVI CHANDRA", email: "22911A6651@example.com", department: "CSE", year: 3 },
        { id: 51, rollNumber: "22911A6652", name: "SANGA NISHIKANTH", email: "22911A6652@example.com", department: "CSE", year: 3 },
        { id: 52, rollNumber: "22911A6653", name: "SHUBHAM JAUKE", email: "22911A6653@example.com", department: "CSE", year: 3 },
        { id: 53, rollNumber: "22911A6654", name: "SRIPATHI AKSHAY", email: "22911A6654@example.com", department: "CSE", year: 3 },
        { id: 54, rollNumber: "22911A6655", name: "SYKAM SRI MADHAV", email: "22911A6655@example.com", department: "CSE", year: 3 },
        { id: 55, rollNumber: "22911A6656", name: "T KAVYA PRIYA SRI", email: "22911A6656@example.com", department: "CSE", year: 3 },
        { id: 56, rollNumber: "22911A6657", name: "TALARI VARSHINI", email: "22911A6657@example.com", department: "CSE", year: 3 },
        { id: 57, rollNumber: "22911A6658", name: "TEJAVATH UMESH CHANDRA", email: "22911A6658@example.com", department: "CSE", year: 3 },
        { id: 58, rollNumber: "22911A6659", name: "THALUGULA BHARATH", email: "22911A6659@example.com", department: "CSE", year: 3 },
        { id: 59, rollNumber: "22911A6660", name: "TUSHAR WELEKAR", email: "22911A6660@example.com", department: "CSE", year: 3 },
        { id: 60, rollNumber: "22911A6661", name: "VENKATA NAGA SRIGUNA BHASURU", email: "22911A6661@example.com", department: "CSE", year: 3 },
        { id: 61, rollNumber: "22911A6662", name: "YEDEDLASUKKAPOORI JAYAKRISHNA", email: "22911A6662@example.com", department: "CSE", year: 3 },
        { id: 62, rollNumber: "22911A6663", name: "JENNU HIMACHARAN", email: "22911A6663@example.com", department: "CSE", year: 3 },
        { id: 63, rollNumber: "22911A6664", name: "MOLUGU ANUDEEP", email: "22911A6664@example.com", department: "CSE", year: 3 },
        { id: 64, rollNumber: "23915A6601", name: "BATTU KALYANI", email: "23915A6601@example.com", department: "CSE", year: 3 },
        { id: 65, rollNumber: "23915A6602", name: "CHARLAPALLY JOHN ABRAHAM", email: "23915A6602@example.com", department: "CSE", year: 3 },
        { id: 66, rollNumber: "23915A6603", name: "GADDAM SWARAJ", email: "23915A6603@example.com", department: "CSE", year: 3 },
        { id: 67, rollNumber: "23915A6604", name: "KOTHAGADI AISHWARYA", email: "23915A6604@example.com", department: "CSE", year: 3 },
        { id: 68, rollNumber: "23915A6605", name: "M GOVIND MUKHIYA", email: "23915A6605@example.com", department: "CSE", year: 3 },
        { id: 69, rollNumber: "23915A6606", name: "PEDDABAYI ANIL KUMAR", email: "23915A6606@example.com", department: "CSE", year: 3 },
      ]

      // Try to map each hardcoded student to a real DB student by rollNumber
      try {
        const res = await fetch("http://localhost:8080/api/students")
        if (res.ok) {
          const dbStudents = await res.json()
          const byRoll = new Map<string, any>(dbStudents.map((s: any) => [s.rollNumber, s]))
          const merged = allStudents.map((s, idx) => {
            const db = byRoll.get(s.rollNumber)
            return db
              ? {
                  ...s,
                  id: db.id,
                  name: db.firstName && db.lastName ? `${db.firstName} ${db.lastName}` : s.name,
                  email: db.email || s.email,
                  department: db.department || s.department,
                  year: db.year || s.year,
                }
              : { ...s }
          })
          setStudents(merged)
        } else {
          setStudents(allStudents)
        }
      } catch (e) {
        console.warn("Could not fetch /api/students; using local list.")
        setStudents(allStudents)
      }

      // Load existing grades from backend if available
      if (token && selectedCourse) {
        try {
          const res = await fetch(`http://localhost:8080/api/grades/course/${selectedCourse}`, {
            headers: { Authorization: `Bearer ${token}` },
          })

          if (res.ok) {
            const data = await res.json()
            const filteredGrades = data.filter((g: any) => (g.examType || '').toLowerCase() === selectedExamType)
            setGrades(filteredGrades)

            // Initialize studentMarks map with existing grades
            const marksMap = new Map<number, StudentMarks>()
            filteredGrades.forEach((grade: Grade) => {
              marksMap.set(grade.studentId, {
                studentId: grade.studentId,
                marksObtained: grade.marksObtained,
                totalMarks: grade.totalMarks,
                remarks: grade.remarks || ""
              })
            })
            setStudentMarks(marksMap)
          } else {
            setGrades([])
            setStudentMarks(new Map())
          }
        } catch (error) {
          console.error("Error loading grades:", error)
          setGrades([])
          setStudentMarks(new Map())
        }
      } else {
        setGrades([])
        setStudentMarks(new Map())
      }
    } finally {
      setLoading(false)
    }
  }

  const calculateLetterGrade = (obtained: number, total: number): { letter: string; point: number } => {
    const percentage = (obtained / total) * 100

    if (percentage >= 90) return { letter: "A+", point: 10 }
    if (percentage >= 80) return { letter: "A", point: 9 }
    if (percentage >= 70) return { letter: "B+", point: 8 }
    if (percentage >= 60) return { letter: "B", point: 7 }
    if (percentage >= 50) return { letter: "C", point: 6 }
    if (percentage >= 40) return { letter: "D", point: 5 }
    return { letter: "F", point: 0 }
  }

  const getGradeColor = (letter: string): string => {
    const colors: Record<string, string> = {
      "A+": "bg-green-600 hover:bg-green-700",
      "A": "bg-green-500 hover:bg-green-600",
      "B+": "bg-blue-500 hover:bg-blue-600",
      "B": "bg-blue-400 hover:bg-blue-500",
      "C": "bg-yellow-500 hover:bg-yellow-600",
      "D": "bg-orange-500 hover:bg-orange-600",
      "F": "bg-red-600 hover:bg-red-700",
    }
    return colors[letter] || "bg-gray-500"
  }

  const updateStudentMarks = (studentId: number, field: keyof StudentMarks, value: any) => {
    const currentMarks: StudentMarks = studentMarks.get(studentId) || {
      studentId,
      marksObtained: undefined,
      totalMarks: getDefaultTotalMarks(selectedExamType),
      remarks: ""
    }

    const sanitized: any = { ...currentMarks }
    sanitized[field] = value

    const newMap = new Map(studentMarks)
    newMap.set(studentId, sanitized)
    setStudentMarks(newMap)
  }

  // Save one student's marks on blur for autosave experience
  const saveMarksForStudent = async (studentId: number) => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      const marks = studentMarks.get(studentId)
      if (!marks) return

      const obtained = typeof marks.marksObtained === 'number' && !isNaN(marks.marksObtained) ? marks.marksObtained : null
      const total = typeof marks.totalMarks === 'number' && !isNaN(marks.totalMarks as number) ? (marks.totalMarks as number) : getDefaultTotalMarks(selectedExamType)

      // nothing to save if no marks and no remarks
      if (obtained === null && !(marks.remarks && marks.remarks.trim())) return

      const { letter, point } = obtained !== null ? calculateLetterGrade(obtained, total) : { letter: '-', point: 0 }

      const student = students.find(s => s.id === studentId) || students.find(s => s.id === (studentId as any))
      const effectiveStudentId = await ensureStudentId(student, token)
      if (!effectiveStudentId) return

  const existingGrade = grades.find(g => g.studentId === effectiveStudentId && g.courseId === parseInt(selectedCourse) && (g.examType || '').toLowerCase() === selectedExamType)
      const payload = {
  studentId: effectiveStudentId,
        courseId: parseInt(selectedCourse),
        examType: selectedExamType.toUpperCase(),
        marksObtained: obtained ?? 0,
        totalMarks: total,
        letterGrade: obtained !== null ? letter : '-',
        gradePoint: obtained !== null ? point : 0,
        remarks: marks.remarks || ""
      }

      const url = existingGrade?.id
        ? `http://localhost:8080/api/grades/${existingGrade.id}`
        : `http://localhost:8080/api/grades`
      const method = existingGrade?.id ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      if (res.ok) {
        // Refresh only that student's marks from server next load; for now keep optimistic
        // Optionally show a subtle toast could be noisy; skip
      }
    } catch (e) {
      console.error("Auto-save failed for student", studentId, e)
    }
  }

  const saveAllMarks = async () => {
    if (!selectedCourse) {
      toast({ title: "Error", description: "Please select a course", variant: "destructive" })
      return
    }

    setSaving(true)
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        toast({ title: "Error", description: "Please login to save marks", variant: "destructive" })
        setSaving(false)
        return
      }

      let successCount = 0
      let errorCount = 0

  for (const [studentId, marks] of studentMarks) {
        // Skip rows with no data entered
        const obtainedVal = (typeof marks.marksObtained === 'number' && !isNaN(marks.marksObtained)) ? marks.marksObtained : null
        const totalVal = (typeof marks.totalMarks === 'number' && !isNaN(marks.totalMarks)) ? marks.totalMarks as number : getDefaultTotalMarks(selectedExamType)
        if (obtainedVal === null && (!marks.remarks || !marks.remarks.trim())) continue

        // Basic validation
        if ((obtainedVal !== null && obtainedVal < 0) || totalVal <= 0) {
          console.warn(`Invalid marks for student ${studentId}: obtained=${obtainedVal} total=${totalVal}`)
          errorCount++
          continue
        }

        const { letter, point } = obtainedVal !== null ? calculateLetterGrade(obtainedVal, totalVal) : { letter: '-', point: 0 }
        const student = students.find(s => s.id === studentId) || students.find(s => s.id === (studentId as any))
        const effectiveStudentId = await ensureStudentId(student, token)
        if (!effectiveStudentId) {
          console.error(`Skipping save: could not resolve student id for roll ${student?.rollNumber}`)
          errorCount++
          continue
        }

        const existingGrade = grades.find(
          g => g.studentId === effectiveStudentId &&
               g.courseId === parseInt(selectedCourse) &&
               (g.examType || '').toLowerCase() === selectedExamType
        )

        const gradeData = {
          studentId: effectiveStudentId,
          studentName: student?.name,
          rollNumber: student?.rollNumber,
          courseId: parseInt(selectedCourse),
          courseName: courses.find(c => c.id.toString() === selectedCourse)?.courseName,
          examType: selectedExamType.toUpperCase(),
          marksObtained: marks.marksObtained,
          totalMarks: marks.totalMarks,
          letterGrade: letter,
          gradePoint: point,
          remarks: marks.remarks
        }

        try {
          const attemptSave = async (): Promise<Response> => {
            if (existingGrade?.id) {
              return fetch(`http://localhost:8080/api/grades/${existingGrade.id}`, {
                method: "PUT",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json"
                },
                body: JSON.stringify(gradeData)
              })
            }
            return fetch("http://localhost:8080/api/grades", {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
              },
              body: JSON.stringify(gradeData)
            })
          }

          let response = await attemptSave()
          if (!response.ok) {
            const bodyText = await response.text()
            // If student not found, create student then retry once
            if (!existingGrade?.id && (bodyText.toLowerCase().includes("student not found") || bodyText.toLowerCase().includes("id must not be null"))) {
              // last attempt: resolve id again and retry once
              const resolved = await ensureStudentId(student, token)
              if (resolved) {
                gradeData.studentId = resolved
                response = await attemptSave()
              } else {
                console.error(`Could not resolve student before retry. roll=${student?.rollNumber}`)
              }
            } else {
              console.error(`Failed to save marks for student ${studentId}. Status=${response.status} Body=${bodyText}`)
            }
          }

          if (response.ok) {
            successCount++
          } else {
            errorCount++
          }
        } catch (error) {
          errorCount++
          console.error(`Error saving marks for student ${studentId}:`, error)
        }
      }

      if (successCount > 0) {
        toast({
          title: "Success",
          description: `Saved marks for ${successCount} student(s)${errorCount > 0 ? `, ${errorCount} failed` : ''}`,
        })
        loadStudentsAndGrades() // Reload to see updated data
      } else if (errorCount > 0) {
        toast({
          title: "Partial Failure",
          description: `Failed to save marks for ${errorCount} student(s). Check console for details.`,
          variant: "destructive"
        })
      } else {
        toast({
          title: "Info",
          description: "No marks to save. Please enter marks first.",
        })
      }
    } catch (error) {
      console.error("Error saving marks:", error)
      toast({
        title: "Error",
        description: "Failed to save marks. Please try again.",
        variant: "destructive"
      })
    } finally {
      setSaving(false)
    }
  }

  const selectedCourseName = courses.find(c => c.id.toString() === selectedCourse)?.courseName || "Subject"
  const selectedCourseCode = courses.find(c => c.id.toString() === selectedCourse)?.courseCode || ""

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Marks Management</CardTitle>
              <CardDescription>Manage student marks for different exam types and subjects</CardDescription>
            </div>
            <Button
              onClick={() => loadStudentsAndGrades()}
              variant="outline"
              size="sm"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Course</label>
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id.toString()}>
                        {course.courseCode} - {course.courseName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Exam Type</label>
                <Select value={selectedExamType} onValueChange={setSelectedExamType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {examTypes.map((exam) => (
                      <SelectItem key={exam.value} value={exam.value}>
                        {exam.label} (Total: {exam.totalMarks} marks)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {selectedCourse && (
              <div className="flex justify-end">
                <Button
                  onClick={saveAllMarks}
                  disabled={saving || studentMarks.size === 0}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? "Saving..." : "Save All Changes"}
                </Button>
              </div>
            )}

            <div className="border rounded-lg overflow-hidden">
              <div className="max-h-[600px] overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-background z-10">
                    <TableRow>
                      <TableHead className="w-[120px]">Roll No</TableHead>
                      <TableHead className="min-w-[200px]">Student Name</TableHead>
                      <TableHead className="min-w-[180px]">Subject</TableHead>
                      <TableHead className="text-center w-[150px]">Marks Obtained</TableHead>
                      <TableHead className="text-center w-[120px]">Total Marks</TableHead>
                      <TableHead className="text-center w-[100px]">Grade</TableHead>
                      <TableHead className="text-center w-[100px]">Grade Point</TableHead>
                      <TableHead className="min-w-[150px]">Remarks</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                          Loading students...
                        </TableCell>
                      </TableRow>
                    ) : students.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                          No students found
                        </TableCell>
                      </TableRow>
                    ) : (
                      students.map((student) => {
                        const marks = studentMarks.get(student.id)
                        const marksObtained = (typeof marks?.marksObtained === 'number' && !isNaN(marks?.marksObtained)) ? (marks!.marksObtained as number) : undefined
                        const totalMarks = (typeof marks?.totalMarks === 'number' && !isNaN(marks?.totalMarks as number)) ? (marks!.totalMarks as number) : getDefaultTotalMarks(selectedExamType)
                        const remarks = marks?.remarks || ""
                        const { letter, point } = (typeof marksObtained === 'number') ? calculateLetterGrade(marksObtained, totalMarks) : { letter: "-", point: 0 }

                        return (
                          <TableRow key={student.id} className="hover:bg-muted/30">
                            <TableCell className="font-medium">{student.rollNumber}</TableCell>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {selectedCourseCode} - {selectedCourseName}
                            </TableCell>
                            <TableCell className="text-center">
                              <Input
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                value={typeof marksObtained === 'number' ? String(marksObtained) : ""}
                                onChange={(e) => {
                                  const v = e.target.value.trim()
                                  if (v === "") {
                                    updateStudentMarks(student.id, "marksObtained", null)
                                  } else {
                                    const num = Number(v)
                                    if (!isNaN(num)) updateStudentMarks(student.id, "marksObtained", num)
                                  }
                                }}
                                onBlur={() => saveMarksForStudent(student.id)}
                                className="w-full text-center"
                                placeholder="Enter marks"
                              />
                            </TableCell>
                            <TableCell className="text-center">
                              <Input
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                value={typeof totalMarks === 'number' ? String(totalMarks) : ""}
                                onChange={(e) => {
                                  const v = e.target.value.trim()
                                  if (v === "") {
                                    updateStudentMarks(student.id, "totalMarks", null)
                                  } else {
                                    const num = Number(v)
                                    if (!isNaN(num)) updateStudentMarks(student.id, "totalMarks", num)
                                  }
                                }}
                                onBlur={() => saveMarksForStudent(student.id)}
                                className="w-full text-center"
                                placeholder={`Default ${getDefaultTotalMarks(selectedExamType)}`}
                              />
                            </TableCell>
                            <TableCell className="text-center">
                              {typeof marksObtained === 'number' && marksObtained >= 0 ? (
                                <Badge className={getGradeColor(letter)}>{letter}</Badge>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              {typeof marksObtained === 'number' && marksObtained >= 0 ? (
                                <span className="font-semibold">{point}</span>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Input
                                type="text"
                                value={remarks}
                                onChange={(e) => updateStudentMarks(student.id, "remarks", e.target.value)}
                                onBlur={() => saveMarksForStudent(student.id)}
                                className="w-full"
                                placeholder="Optional remarks"
                              />
                            </TableCell>
                          </TableRow>
                        )
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
