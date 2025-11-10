"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"

type Student = {
  id?: number
  htNo: string
  name: string
  subjects?: string[]
}

export default function FacultyStudentAttendanceTable({ courseNames }: { courseNames?: string[] }) {
  const [students, setStudents] = useState<Student[]>([])
  const [matrix, setMatrix] = useState<Record<string, Record<string, number>>>({})
  const [classesPerSubject, setClassesPerSubject] = useState<number>(30)

  useEffect(() => {
    async function loadStudents() {
      // prefer local saved classmates_list
      try {
        const raw = localStorage.getItem("classmates_list")
        if (raw) {
          const parsed = JSON.parse(raw)
          if (Array.isArray(parsed) && parsed.every((p) => p.rollNumber && p.name)) {
            setStudents(parsed.map((p: any) => ({ htNo: p.rollNumber, name: p.name })))
            return
          }
        }
      } catch (e) {
        // ignore and continue to next source
      }

      // try static public/classmates.json
      try {
        const r = await fetch('/classmates.json')
        if (r.ok) {
          const data = await r.json()
          if (Array.isArray(data) && data.every((p) => p.rollNumber && p.name)) {
            setStudents(data.map((p: any) => ({ htNo: p.rollNumber, name: p.name })))
            return
          }
        }
      } catch (e) {
        // ignore
      }

      // fallback: fetch from backend
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
        const res = await fetch("http://localhost:8080/api/students", {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        })
        if (!res.ok) throw new Error("failed")
        const data = await res.json()
        // normalize to { htNo, name }
        const normalized: Student[] = data.map((s: any) => ({ htNo: s.rollNumber || s.htNo || s.roll || s.rollnumber || s.roll_number || s.rollNo, name: s.name || s.fullName || `${s.firstName || ""} ${s.lastName || ""}`, id: s.id }))
        setStudents(normalized)
      } catch (e) {
        console.error("Could not load students", e)
        setStudents([])
      }
    }

    loadStudents()
  }, [])

  // send numeric matrix to backend admin endpoint
  async function sendMatrixToAdmin() {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
      const payload = {
        classesPerSubject,
        subjects: courseNames,
        students: students.map((s) => ({
          rollNumber: s.htNo,
          name: s.name,
          counts: (courseNames || []).reduce((acc: any, subj) => {
            acc[subj] = matrix?.[s.htNo]?.[subj] ?? 0
            return acc
          }, {} as Record<string, number>),
        })),
      }

      const res = await fetch('http://localhost:8080/api/attendance/matrix', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const txt = await res.text()
        throw new Error(txt || 'Failed to send')
      }
      alert('Attendance matrix sent to admin successfully.')
    } catch (e) {
      console.error(e)
      alert('Could not send attendance matrix: ' + e)
    }
  }

  // load saved numeric matrix from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem("faculty_attendance_matrix_counts")
      if (raw) setMatrix(JSON.parse(raw))
    } catch (e) {
      setMatrix({})
    }
  }, [])

  function setCellCount(htNo: string, subject: string, value: number) {
    setMatrix((prev) => {
      const next: Record<string, Record<string, number>> = { ...prev }
      if (!next[htNo]) next[htNo] = {}
      next[htNo][subject] = Math.max(0, Math.floor(value || 0))
      try {
        localStorage.setItem("faculty_attendance_matrix_counts", JSON.stringify(next))
      } catch (e) {
        console.error("Could not save matrix", e)
      }
      return next
    })
  }

  function getCellCount(htNo: string, subject: string) {
    return matrix?.[htNo]?.[subject] ?? 0
  }

  // compute attendance total days and percentage from numeric matrix
  function computeTotals(htNo: string) {
    const subjects = courseNames || []
    if (subjects.length === 0) return { totalDays: 0, percentage: "—" }
    const totalDays = subjects.reduce((acc, s) => acc + (matrix?.[htNo]?.[s] ?? 0), 0)
    const maxPossible = subjects.length * (classesPerSubject || 1)
    const percentage = maxPossible > 0 ? Math.round((totalDays / maxPossible) * 100) + "%" : "—"
    return { totalDays, percentage }
  }

  return (
    <Card className="glass-effect">
      <CardHeader>
        <CardTitle>Class Attendance Table</CardTitle>
        <CardDescription>Roll no, student name, subjects and total attendance percentage</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>HT No</TableHead>
                <TableHead>Name of the Student</TableHead>
                {(courseNames || []).map((c) => (
                  <TableHead key={c}>{c}</TableHead>
                ))}
                <TableHead>Total Days</TableHead>
                <TableHead>%</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-6">
                    No students found.
                  </TableCell>
                </TableRow>
              )}
              {students.map((s) => (
                <TableRow key={s.htNo}>
                  <TableCell>{s.htNo}</TableCell>
                  <TableCell className="max-w-xs truncate">{s.name}</TableCell>
                  {(courseNames || []).map((c) => (
                    <TableCell key={`${s.htNo}-${c}`}>
                      <input
                        type="number"
                        min={0}
                        className="w-20 px-2 py-1 rounded border bg-transparent text-foreground"
                        value={getCellCount(s.htNo, c)}
                        onChange={(e) => setCellCount(s.htNo, c, Number(e.target.value))}
                      />
                    </TableCell>
                  ))}
                  {/* totals */}
                  {(() => {
                    const { totalDays, percentage } = computeTotals(s.htNo)
                    return (
                      <>
                        <TableCell className="font-medium">{totalDays}</TableCell>
                        <TableCell className="font-medium">{percentage}</TableCell>
                      </>
                    )
                  })()}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
