"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type StudentRow = { sno: number; htNo: string; name: string; present: boolean }

const PROVIDED_STUDENTS: StudentRow[] = [
  { sno: 1, htNo: "22911A6601", name: "ALUGANI SAI SUJITH", present: false },
  { sno: 2, htNo: "22911A6602", name: "ALUGARI AVINASH REDDY", present: false },
  { sno: 3, htNo: "22911A6603", name: "ANDHE DIVYA SREE", present: false },
  { sno: 4, htNo: "22911A6604", name: "ANUSHKA SAHOO", present: false },
  { sno: 5, htNo: "22911A6605", name: "ARRURI KEERTHI SREE", present: false },
  { sno: 6, htNo: "22911A6606", name: "BALAPURAM SANNITH RAJ", present: false },
  { sno: 7, htNo: "22911A6607", name: "BANDI PURUSHOTHAM", present: false },
  { sno: 8, htNo: "22911A6608", name: "BASPALLY TEJASREE", present: false },
  { sno: 9, htNo: "22911A6609", name: "CHETLAPALLI MANOGNA", present: false },
  { sno: 10, htNo: "22911A6610", name: "CHITTRI SAGAR RAO", present: false },
  { sno: 11, htNo: "22911A6611", name: "DUDYALA VAISHNAVI", present: false },
  { sno: 12, htNo: "22911A6612", name: "GADDAM SRINIVAS", present: false },
  { sno: 13, htNo: "22911A6613", name: "GAJULA HARI CHANDAN", present: false },
  { sno: 14, htNo: "22911A6614", name: "GANDIKOTA PRIYANKA", present: false },
  { sno: 15, htNo: "22911A6615", name: "GANDLA SRIVIDHYA", present: false },
  { sno: 16, htNo: "22911A6616", name: "GOTURI MOUNIKA", present: false },
  { sno: 17, htNo: "22911A6617", name: "JENSEN JOSEPH", present: false },
  { sno: 18, htNo: "22911A6618", name: "K NAVEEN", present: false },
  { sno: 19, htNo: "22911A6619", name: "KALLAKURI ADITYA", present: false },
  { sno: 20, htNo: "22911A6620", name: "KANDIKATLA TEJA VARDHAN", present: false },
  { sno: 21, htNo: "22911A6621", name: "KANDIKONDA MANIDEEP GOUD", present: false },
  { sno: 22, htNo: "22911A6622", name: "KANDURI KRISHNA", present: false },
  { sno: 23, htNo: "22911A6623", name: "KANNAREDDY SHIVAKUMAR REDDY", present: false },
  { sno: 24, htNo: "22911A6624", name: "KARNAM ASHWIN KUMAR", present: false },
  { sno: 25, htNo: "22911A6625", name: "KOLA JITHENDHAR REDDY", present: false },
  { sno: 26, htNo: "22911A6626", name: "KOLLABATHULA SATHVIKA", present: false },
  { sno: 27, htNo: "22911A6627", name: "KONDAVENI KAVERI", present: false },
  { sno: 28, htNo: "22911A6628", name: "KULLAPAREDDY HEMA SREE", present: false },
  { sno: 29, htNo: "22911A6629", name: "KUPPE KARUNYA GOUD", present: false },
  { sno: 30, htNo: "22911A6630", name: "MALOTHU SATHYANANDINI", present: false },
  { sno: 31, htNo: "22911A6631", name: "MATTA CHETANKUMAR GOUD", present: false },
  { sno: 32, htNo: "22911A6632", name: "MATTA LAXMI SAI SREE", present: false },
  { sno: 33, htNo: "22911A6634", name: "MOHAMMED AZHARUDDIN", present: false },
  { sno: 34, htNo: "22911A6635", name: "MOHAMMED EHSANULLAH ARJUMAND", present: false },
  { sno: 35, htNo: "22911A6636", name: "MOHAMMED HAROON AYAN ALI", present: false },
  { sno: 36, htNo: "22911A6637", name: "MOHAMMED MUZAMMIL", present: false },
  { sno: 37, htNo: "22911A6638", name: "MOLGARA RAVI", present: false },
  { sno: 38, htNo: "22911A6639", name: "MULA SRIVANI", present: false },
  { sno: 39, htNo: "22911A6640", name: "MULGI VEERESH", present: false },
  { sno: 40, htNo: "22911A6641", name: "NENAVATH ASHOK", present: false },
  { sno: 41, htNo: "22911A6642", name: "NIDUGURTHI DINESH KUMAR", present: false },
  { sno: 42, htNo: "22911A6643", name: "NYALAKANTI SIDDHARTH", present: false },
  { sno: 43, htNo: "22911A6644", name: "PANDRI RITHIKA", present: false },
  { sno: 44, htNo: "22911A6645", name: "PODICHETI LAKSHMI KAMAL", present: false },
  { sno: 45, htNo: "22911A6646", name: "POLICEPATEL PARTHA SARATHI REDDY", present: false },
  { sno: 46, htNo: "22911A6647", name: "PYLA UDAY KIRAN", present: false },
  { sno: 47, htNo: "22911A6648", name: "RAGULA SHIVAPRASAD", present: false },
  { sno: 48, htNo: "22911A6649", name: "RANGAROUTHU BALAVEERA VENKATA ADITYA", present: false },
  { sno: 49, htNo: "22911A6650", name: "RATHNA JAYANTH", present: false },
  { sno: 50, htNo: "22911A6651", name: "ROUTHU RAVI CHANDRA", present: false },
  { sno: 51, htNo: "22911A6652", name: "SANGA NISHIKANTH", present: false },
  { sno: 52, htNo: "22911A6653", name: "SHUBHAM JAUKE", present: false },
  { sno: 53, htNo: "22911A6654", name: "SRIPATHI AKSHAY", present: false },
  { sno: 54, htNo: "22911A6655", name: "SYKAM SRI MADHAV", present: false },
  { sno: 55, htNo: "22911A6656", name: "T KAVYA PRIYA SRI", present: false },
  { sno: 56, htNo: "22911A6657", name: "TALARI VARSHINI", present: false },
  { sno: 57, htNo: "22911A6658", name: "TEJAVATH UMESH CHANDRA", present: false },
  { sno: 58, htNo: "22911A6659", name: "THALUGULA BHARATH", present: false },
  { sno: 59, htNo: "22911A6660", name: "TUSHAR WELEKAR", present: false },
  { sno: 60, htNo: "22911A6661", name: "VENKATA NAGA SRIGUNA BHASURU", present: false },
  { sno: 61, htNo: "22911A6662", name: "YEDEDLASUKKAPOORI JAYAKRISHNA", present: false },
  { sno: 62, htNo: "22911A6663", name: "JENNU HIMACHARAN", present: false },
  { sno: 63, htNo: "22911A6664", name: "MOLUGU ANUDEEP", present: false },
  { sno: 64, htNo: "23915A6601", name: "BATTU KALYANI", present: false },
  { sno: 65, htNo: "23915A6602", name: "CHARLAPALLY JOHN ABRAHAM", present: false },
  { sno: 66, htNo: "23915A6603", name: "GADDAM SWARAJ", present: false },
  { sno: 67, htNo: "23915A6604", name: "KOTHAGADI AISHWARYA", present: false },
  { sno: 68, htNo: "23915A6605", name: "M GOVIND MUKHIYA", present: false },
  { sno: 69, htNo: "23915A6606", name: "PEDDABAYI ANIL KUMAR", present: false },
]

const COURSES = [
  { category: "PC", name: "Deep Learning", code: "AZZ75FZ", faculty: "Dr. L. S. Hephzi Punithavathi", mobile: "9150398660" },
  { category: "H&S", name: "Nature Inspired Computing", code: "A2275H9", faculty: "Dr. Nazeer", mobile: "9912186181" },
  { category: "PE-3", name: "Full Stack Development", code: "A227562", faculty: "Mrs. T. Anusha", mobile: "9966125626" },
  { category: "PE-4", name: "Web Technologies", code: "A2275H3", faculty: "Ms. G. Surekha", mobile: "9441538355" },
  { category: "PC LAB", name: "Deep Learning Lab", code: "—", faculty: "Dr. L. S. Hephzi Punithavathi, Dr. N. Anusha, Mrs. P. Kavya Sri", mobile: "9150398660, 9940290725, 9550599110" },
  { category: "PE-3 LAB", name: "Full Stack Development Lab", code: "A2275C8", faculty: "Mrs. T. Anusha, Mrs. P. Kavya Sri, Mrs. Shaik Gouslya Begum", mobile: "9966125626, 7675060616, 9550599110" },
  { category: "PW", name: "Project Stage – 1", code: "A2275PS1", faculty: "Dr. Mohammed Nazeer, Dr. L. S. Hephzi Punithavathi, Dr. B. Nanditha", mobile: "9912186181, 9150398660, 9676467629" },
]

const ADDITIONAL_INFO = {
  classIncharge: { name: "Dr. L. S. Hephzi Punithavathi", mobile: "9150398660" },
  hod: { name: "Dr. N. Anusha", mobile: "9940290725" },
  yearCoordinator: { name: "Dr. L. S. Hephzi Punithavathi", mobile: "9150398660" },
}

function todayKey() {
  const d = new Date()
  return `faculty_attendance_${d.toISOString().slice(0, 10)}`
}

export default function FacultyAttendancePage() {
  const [students, setStudents] = useState<StudentRow[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCourseIndex, setSelectedCourseIndex] = useState<number | null>(0)
  const [section, setSection] = useState<string>("AIML - A")
  const [classTime, setClassTime] = useState<string>(() => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))

  useEffect(() => {
    // try to load saved attendance for today
    const key = todayKey()
    try {
      const raw = localStorage.getItem(key)
      if (raw) {
        const data = JSON.parse(raw) as StudentRow[]
        setStudents(data)
        setLoading(false)
        return
      }
    } catch (e) {
      console.warn("Failed to load saved attendance", e)
    }

    // otherwise, initialize from provided list (could be replaced by backend fetch)
    setStudents(PROVIDED_STUDENTS)
    setLoading(false)
  }, [])

  const togglePresent = (index: number) => {
    setStudents((prev) => {
      const copy = [...prev]
      copy[index] = { ...copy[index], present: !copy[index].present }
      return copy
    })
  }

  const loadProvidedList = () => {
    setStudents(PROVIDED_STUDENTS.map((s) => ({ ...s, present: false })))
    alert("Loaded provided class list. Don't forget to Save Attendance.")
  }

  const markAllPresent = () => {
    setStudents((prev) => prev.map((s) => ({ ...s, present: true })))
  }

  const markAllAbsent = () => {
    setStudents((prev) => prev.map((s) => ({ ...s, present: false })))
  }

  const clearSaved = () => {
    const key = todayKey()
    localStorage.removeItem(key)
    setStudents([])
    alert("Cleared saved attendance for today. You can load the provided list again.")
  }

  const saveAttendance = () => {
    const key = todayKey()
    try {
      // Save attendance along with selected course and metadata so students can see subject names
      const payload = {
        date: new Date().toISOString().slice(0, 10),
        course: selectedCourse,
        section,
        classTime,
        students,
      }
      localStorage.setItem(key, JSON.stringify(payload))
      alert("Attendance saved for today")
    } catch (e) {
      console.error("Failed to save attendance", e)
      alert("Failed to save attendance (see console)")
    }
  }

  const selectedCourse = selectedCourseIndex != null ? COURSES[selectedCourseIndex] : null

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify({ date: new Date().toISOString().slice(0, 10), attendance: students }, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `attendance_${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const buildShareText = () => {
    const now = new Date()
    const date = now.toLocaleDateString()
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const courseLine = selectedCourse ? `${selectedCourse.name} ${selectedCourse.code !== '—' ? `(${selectedCourse.code})` : ''} — ${selectedCourse.category}` : ''
    const presentList = students.filter((s) => s.present)
    const absentList = students.filter((s) => !s.present)

    const lines: string[] = []
    lines.push(`Date: ${date}`)
    lines.push(`Time: ${classTime || time}`)
    lines.push(`Section: ${section || '-'}`)
    lines.push(`Subject: ${selectedCourse ? (selectedCourse.name) : '-'}${selectedCourse && selectedCourse.code !== '—' ? ` (${selectedCourse.code})` : ''}`)
    lines.push("")

    // Absentees line
    lines.push(`Absentees (${absentList.length}): RollNo:`)
    if (absentList.length > 0) {
      lines.push(absentList.map((a) => a.htNo).join(', '))
    } else {
      lines.push('-')
    }
    lines.push("")

    // Presentees line
    lines.push(`Presentees (${presentList.length}): RollNo:`)
    if (presentList.length > 0) {
      lines.push(presentList.map((p) => p.htNo).join(', '))
    } else {
      lines.push('-')
    }
    lines.push("")

    lines.push(`Present Count: ${presentList.length}`)
    lines.push(`Absent Count: ${absentList.length}`)
    lines.push("")
    lines.push("Regards,")
    lines.push(selectedCourse ? `${selectedCourse.faculty}` : "Faculty")

    return lines.join("\n")
  }

  const copyAttendance = async () => {
    try {
      const text = buildShareText()
      await navigator.clipboard.writeText(text)
      alert('Attendance copied to clipboard — ready to paste in WhatsApp/group chat')
    } catch (e) {
      console.error('Failed to copy attendance', e)
      alert('Failed to copy attendance (see console)')
    }
  }

  const shareOnWhatsApp = () => {
    const text = buildShareText()
    const url = `https://web.whatsapp.com/send?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  if (loading) return <div className="p-6">Loading…</div>

  return (
    <div className="max-w-6xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-4">Faculty — Attendance (Today)</h1>
      {selectedCourse && (
        <div className="mb-4 p-4 glass rounded-md">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="text-sm text-muted-foreground">Selected Course</div>
              <div className="font-semibold">{selectedCourse.name} {selectedCourse.code !== '—' ? `(${selectedCourse.code})` : ''}</div>
              <div className="text-sm text-muted-foreground">{selectedCourse.category} · {selectedCourse.faculty}</div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <label className="text-xs text-muted-foreground">Section</label>
                <input value={section} onChange={(e) => setSection(e.target.value)} className="bg-background border border-border rounded-md px-2 py-1 text-sm w-40" />
              </div>
              <div className="flex flex-col">
                <label className="text-xs text-muted-foreground">Class Time</label>
                <input value={classTime} onChange={(e) => setClassTime(e.target.value)} className="bg-background border border-border rounded-md px-2 py-1 text-sm w-36" />
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Faculty Contact</div>
                <div className="font-medium">{selectedCourse.mobile}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Card className="glass">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Attendance Register — {new Date().toLocaleDateString()}</CardTitle>
            <div>
              <label className="text-sm text-muted-foreground mr-2">Subject</label>
              <select
                value={selectedCourseIndex ?? ''}
                onChange={(e) => setSelectedCourseIndex(e.target.value === '' ? null : parseInt(e.target.value, 10))}
                className="bg-background border border-border rounded-md px-2 py-1 text-sm"
              >
                {COURSES.map((c, idx) => (
                  <option key={idx} value={idx}>{c.name} {c.code !== '—' ? `(${c.code})` : ''} — {c.category}</option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4 gap-2">
            <div className="flex gap-2">
              <Button onClick={loadProvidedList}>Load Class List</Button>
              <Button onClick={markAllPresent} variant="outline">Mark All Present</Button>
              <Button onClick={markAllAbsent} variant="outline">Mark All Absent</Button>
            </div>
            <div className="flex gap-2">
              <Button onClick={clearSaved} variant="ghost">Clear Saved</Button>
              <Button onClick={() => alert(`${students.filter(s => s.present).length} present / ${students.length} total`)} variant="outline">Count</Button>
            </div>
          </div>

          <div className="space-y-3 max-h-[60vh] overflow-auto pr-2">
            {students.map((s, idx) => (
              <div
                key={s.htNo}
                className={`flex items-center justify-between gap-4 p-4 rounded-lg transition-shadow border ${
                  s.present ? "bg-emerald-900/40 border-emerald-700" : "bg-red-900/30 border-red-700"
                }`}
              >
                <div>
                  <div className="text-xs text-muted-foreground">{s.sno}. {s.htNo}</div>
                  <div className="font-semibold text-foreground">{s.name}</div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => togglePresent(idx)}
                    className={`px-4 py-1 rounded-full text-sm font-medium text-white transition-colors ${
                      s.present ? "bg-emerald-500 hover:bg-emerald-600" : "bg-emerald-800/30 hover:bg-emerald-500"
                    }`}
                  >
                    {s.present ? "Present ✓" : "Mark Present"}
                  </button>

                  <button
                    onClick={() => {
                      // mark absent
                      setStudents((prev) => {
                        const copy = [...prev]
                        copy[idx] = { ...copy[idx], present: false }
                        return copy
                      })
                    }}
                    className={`px-4 py-1 rounded-full text-sm font-medium text-white transition-colors ${
                      s.present ? "bg-red-800/30 hover:bg-red-600" : "bg-red-600 hover:bg-red-700"
                    }`}
                  >
                    {s.present ? "Mark Absent" : "Absent ✕"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 mt-4">
            <div>
              <label className="text-sm text-muted-foreground">Preview</label>
              <pre className="whitespace-pre-wrap bg-muted/30 p-3 rounded-md text-sm mt-2">{buildShareText()}</pre>
            </div>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="flex gap-3">
                <Button onClick={saveAttendance}>Save Attendance</Button>
                <Button onClick={exportJSON} variant="outline">Export JSON</Button>
                <Button onClick={copyAttendance} variant="ghost">Copy Attendance</Button>
                <Button onClick={shareOnWhatsApp} variant="outline">Share on WhatsApp</Button>
              </div>

              <div className="flex gap-6 items-center">
                <div>
                  <div className="text-xs text-muted-foreground">Class Incharge</div>
                  <div className="font-medium">{ADDITIONAL_INFO.classIncharge.name} ({ADDITIONAL_INFO.classIncharge.mobile})</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">HOD</div>
                  <div className="font-medium">{ADDITIONAL_INFO.hod.name} ({ADDITIONAL_INFO.hod.mobile})</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Year Co-ordinator</div>
                  <div className="font-medium">{ADDITIONAL_INFO.yearCoordinator.name} ({ADDITIONAL_INFO.yearCoordinator.mobile})</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
