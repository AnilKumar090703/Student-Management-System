"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { addDays, startOfMonth, endOfMonth, format, eachDayOfInterval } from "date-fns"

type DayStatus = "Present" | "Absent" | "Leave" | "NotMarked"

// localStorage keys are saved as faculty_attendance_YYYY-MM-DD
function dayKey(date: Date) {
  return `faculty_attendance_${date.toISOString().slice(0, 10)}`
}

type DayInfo = { status: DayStatus; subject?: string }

export default function StudentAttendance() {
  const [current, setCurrent] = useState(() => new Date())
  const [statuses, setStatuses] = useState<Record<string, DayInfo>>({})
  const [presentCount, setPresentCount] = useState(0)
  const [absentCount, setAbsentCount] = useState(0)

  // get logged student from localStorage
  const student = useMemo(() => {
    try {
      const raw = localStorage.getItem("student")
      return raw ? JSON.parse(raw) : null
    } catch (e) {
      return null
    }
  }, [])

  useEffect(() => {
    // aggregate attendance for the selected month from localStorage saves
    const start = startOfMonth(current)
    const end = endOfMonth(current)
    const days = eachDayOfInterval({ start, end })

  let p = 0
  let a = 0
  const map: Record<string, DayInfo> = {}

    days.forEach((d) => {
      const key = dayKey(d)
      const raw = localStorage.getItem(key)
      if (!raw) {
        map[format(d, "yyyy-MM-dd")] = { status: "NotMarked" }
        return
      }

      try {
        const parsed = JSON.parse(raw)
        // Support both old format (array of {htNo,present}) and new format { students, course }
        let list: Array<{ htNo: string; present: boolean }> | undefined
        let subjectName: string | undefined

        if (Array.isArray(parsed)) {
          list = parsed
        } else if (parsed && typeof parsed === 'object') {
          if (Array.isArray(parsed.students)) {
            list = parsed.students
          }
          if (parsed.course && parsed.course.name) {
            subjectName = parsed.course.name
          }
        }

        if (!list) {
          map[format(d, "yyyy-MM-dd")] = { status: "NotMarked", subject: subjectName }
          return
        }

        const found = list.find((it) => it.htNo === (student?.rollNumber || student?.htNo || student?.rollNo))
        if (found) {
          if (found.present) {
            map[format(d, "yyyy-MM-dd")] = { status: "Present", subject: subjectName }
            p++
          } else {
            map[format(d, "yyyy-MM-dd")] = { status: "Absent", subject: subjectName }
            a++
          }
        } else {
          map[format(d, "yyyy-MM-dd")] = { status: "NotMarked", subject: subjectName }
        }
      } catch (e) {
        map[format(d, "yyyy-MM-dd")] = { status: "NotMarked" }
      }
    })

    setStatuses(map)
    setPresentCount(p)
    setAbsentCount(a)
  }, [current, student])

  const prevMonth = () => setCurrent((d) => addDays(startOfMonth(d), -1))
  const nextMonth = () => setCurrent((d) => addDays(endOfMonth(d), 1))

  const start = startOfMonth(current)
  const end = endOfMonth(current)
  const days = eachDayOfInterval({ start, end })

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h2 className="text-3xl font-bold text-foreground mb-2">Attendance Calendar</h2>
        <p className="text-muted-foreground">View your attendance for the month. Cells show Present / Absent / Not Marked.</p>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="px-3 py-1 rounded bg-muted/30">Previous</button>
          <div className="font-semibold">{format(current, "MMMM yyyy")}</div>
          <button onClick={nextMonth} className="px-3 py-1 rounded bg-muted/30">Next</button>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm">Present: <span className="font-semibold">{presentCount}</span></div>
          <div className="text-sm">Absent: <span className="font-semibold">{absentCount}</span></div>
        </div>
      </div>

      <Card className="glass">
        <CardContent>
          <div className="grid grid-cols-7 gap-2">
            {days.map((d) => {
              const key = format(d, "yyyy-MM-dd")
              const info = statuses[key] || { status: "NotMarked" }
              const st = info.status
              const bg = st === "Present" ? "bg-green-100 text-green-800" : st === "Absent" ? "bg-red-100 text-red-800" : "bg-muted/20 text-muted-foreground"
              return (
                <div key={key} className={`p-3 rounded-lg border border-border ${bg}`}>
                  <div className="text-sm font-medium">{format(d, "dd")}</div>
                  <div className="text-xs mt-1">{st === "Present" ? "Present" : st === "Absent" ? "Absent" : "-"}</div>
                  {info.subject && (
                    <div className="text-xs mt-2 font-medium text-foreground">{info.subject}</div>
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
