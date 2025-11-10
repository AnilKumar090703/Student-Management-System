"use client"

import { useState, useEffect } from "react"
import { Check, X, ChevronDown, Copy, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Student {
  rollNumber: string
  name: string
  attendance: "present" | "absent"
}

const mockStudents: Student[] = [
  { rollNumber: "22911A6601", name: "ALUGANI SAI SUJITH", attendance: "present" },
  { rollNumber: "22911A6602", name: "ALUGARI AVINASH REDDY", attendance: "present" },
  { rollNumber: "22911A6603", name: "ANDHE DIVYA SREE", attendance: "present" },
  { rollNumber: "22911A6604", name: "ANUSHKA SAHOO", attendance: "present" },
  { rollNumber: "22911A6605", name: "ARRURI KEERTHI SREE", attendance: "present" },
  { rollNumber: "22911A6606", name: "BALAPURAM SANNITH RAJ", attendance: "present" },
  { rollNumber: "22911A6607", name: "BANDI PURUSHOTHAM", attendance: "present" },
  { rollNumber: "22911A6608", name: "BASPALLY TEJASREE", attendance: "present" },
  { rollNumber: "22911A6609", name: "CHETLAPALLI MANOGNA", attendance: "present" },
  { rollNumber: "22911A6610", name: "CHITTRI SAGAR RAO", attendance: "present" },
  { rollNumber: "22911A6611", name: "DUDYALA VAISHNAVI", attendance: "present" },
  { rollNumber: "22911A6612", name: "GADDAM SRINIVAS", attendance: "present" },
  { rollNumber: "22911A6613", name: "GAJULA HARI CHANDAN", attendance: "present" },
  { rollNumber: "22911A6614", name: "GANDIKOTA PRIYANKA", attendance: "present" },
  { rollNumber: "22911A6615", name: "GANDLA SRIVIDHYA", attendance: "present" },
  { rollNumber: "22911A6616", name: "GOTURI MOUNIKA", attendance: "present" },
  { rollNumber: "22911A6617", name: "JENSEN JOSEPH", attendance: "present" },
  { rollNumber: "22911A6618", name: "K NAVEEN", attendance: "present" },
  { rollNumber: "22911A6619", name: "KALLAKURI ADITYA", attendance: "present" },
  { rollNumber: "22911A6620", name: "KANDIKATLA TEJA VARDHAN", attendance: "present" },
  { rollNumber: "22911A6621", name: "KANDIKONDA MANIDEEP GOUD", attendance: "present" },
  { rollNumber: "22911A6622", name: "KANDURI KRISHNA", attendance: "present" },
  { rollNumber: "22911A6623", name: "KANNAREDDY SHIVAKUMAR REDDY", attendance: "present" },
  { rollNumber: "22911A6624", name: "KARNAM ASHWIN KUMAR", attendance: "present" },
  { rollNumber: "22911A6625", name: "KOLA JITHENDHAR REDDY", attendance: "present" },
  { rollNumber: "22911A6626", name: "KOLLABATHULA SATHVIKA", attendance: "present" },
  { rollNumber: "22911A6627", name: "KONDAVENI KAVERI", attendance: "present" },
  { rollNumber: "22911A6628", name: "KULLAPAREDDY HEMA SREE", attendance: "present" },
  { rollNumber: "22911A6629", name: "KUPPE KARUNYA GOUD", attendance: "present" },
  { rollNumber: "22911A6630", name: "MALOTHU SATHYANANDINI", attendance: "present" },
  { rollNumber: "22911A6631", name: "MATTA CHETANKUMAR GOUD", attendance: "present" },
  { rollNumber: "22911A6632", name: "MATTA LAXMI SAI SREE", attendance: "present" },
  { rollNumber: "22911A6634", name: "MOHAMMED AZHARUDDIN", attendance: "present" },
  { rollNumber: "22911A6635", name: "MOHAMMED EHSANULLAH ARJUMAND", attendance: "present" },
  { rollNumber: "22911A6636", name: "MOHAMMED HAROON AYAN ALI", attendance: "present" },
  { rollNumber: "22911A6637", name: "MOHAMMED MUZAMMIL", attendance: "present" },
  { rollNumber: "22911A6638", name: "MOLGARA RAVI", attendance: "present" },
  { rollNumber: "22911A6639", name: "MULA SRIVANI", attendance: "present" },
  { rollNumber: "22911A6640", name: "MULGI VEERESH", attendance: "present" },
  { rollNumber: "22911A6641", name: "NENAVATH ASHOK", attendance: "present" },
  { rollNumber: "22911A6642", name: "NIDUGURTHI DINESH KUMAR", attendance: "present" },
  { rollNumber: "22911A6643", name: "NYALAKANTI SIDDHARTH", attendance: "present" },
  { rollNumber: "22911A6644", name: "PANDRI RITHIKA", attendance: "present" },
  { rollNumber: "22911A6645", name: "PODICHETI LAKSHMI KAMAL", attendance: "present" },
  { rollNumber: "22911A6646", name: "POLICEPATEL PARTHA SARATHI REDDY", attendance: "present" },
  { rollNumber: "22911A6647", name: "PYLA UDAY KIRAN", attendance: "present" },
  { rollNumber: "22911A6648", name: "RAGULA SHIVAPRASAD", attendance: "present" },
  { rollNumber: "22911A6649", name: "RANGAROUTHU BALAVEERA VENKATA ADITYA", attendance: "present" },
  { rollNumber: "22911A6650", name: "RATHNA JAYANTH", attendance: "present" },
  { rollNumber: "22911A6651", name: "ROUTHU RAVI CHANDRA", attendance: "present" },
  { rollNumber: "22911A6652", name: "SANGA NISHIKANTH", attendance: "present" },
  { rollNumber: "22911A6653", name: "SHUBHAM JAUKE", attendance: "present" },
  { rollNumber: "22911A6654", name: "SRIPATHI AKSHAY", attendance: "present" },
  { rollNumber: "22911A6655", name: "SYKAM SRI MADHAV", attendance: "present" },
  { rollNumber: "22911A6656", name: "T KAVYA PRIYA SRI", attendance: "present" },
  { rollNumber: "22911A6657", name: "TALARI VARSHINI", attendance: "present" },
  { rollNumber: "22911A6658", name: "TEJAVATH UMESH CHANDRA", attendance: "present" },
  { rollNumber: "22911A6659", name: "THALUGULA BHARATH", attendance: "present" },
  { rollNumber: "22911A6660", name: "TUSHAR WELEKAR", attendance: "present" },
  { rollNumber: "22911A6661", name: "VENKATA NAGA SRIGUNA BHASURU", attendance: "present" },
  { rollNumber: "22911A6662", name: "YEDEDLASUKKAPOORI JAYAKRISHNA", attendance: "present" },
  { rollNumber: "22911A6663", name: "JENNU HIMACHARAN", attendance: "present" },
  { rollNumber: "22911A6664", name: "MOLUGU ANUDEEP", attendance: "present" },
  { rollNumber: "23915A6601", name: "BATTU KALYANI", attendance: "present" },
  { rollNumber: "23915A6602", name: "CHARLAPALLY JOHN ABRAHAM", attendance: "present" },
  { rollNumber: "23915A6603", name: "GADDAM SWARAJ", attendance: "present" },
  { rollNumber: "23915A6604", name: "KOTHAGADI AISHWARYA", attendance: "present" },
  { rollNumber: "23915A6605", name: "M GOVIND MUKHIYA", attendance: "present" },
  { rollNumber: "23915A6606", name: "PEDDABAYI ANIL KUMAR", attendance: "present" }
];


export default function FacultyAttendance() {
  const [students, setStudents] = useState<Student[]>(mockStudents)
  const [section, setSection] = useState("AIML-A")
  const [subject, setSubject] = useState("DL")
  const [markingMode, setMarkingMode] = useState<"absent" | "present">("absent")
  const [isMarked, setIsMarked] = useState(false)
  const [copySuccess, setCopySuccess] = useState(false)

  // try to load saved classmates from localStorage (so your custom list isn't lost)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("classmates_list")
      if (raw) {
        const parsed = JSON.parse(raw)
        // basic validation: array of objects with rollNumber and name
        if (Array.isArray(parsed) && parsed.every((p) => p.rollNumber && p.name)) {
          setStudents(parsed)
        }
      }
    } catch (e) {
      // ignore parse errors
      console.warn("Could not load saved classmates", e)
    }
  }, [])

  // If no saved classmates in localStorage, try loading a packaged classmates.json (so your provided list can be shipped)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("classmates_list")
      if (!raw) {
        // fetch static classmates file from public folder
        fetch('/classmates.json')
          .then((r) => {
            if (!r.ok) throw new Error('not found')
            return r.json()
          })
          .then((data) => {
            if (Array.isArray(data) && data.every((p) => p.rollNumber && p.name)) {
              setStudents(data)
              // also save locally so it isn't overwritten
              try {
                localStorage.setItem('classmates_list', JSON.stringify(data))
              } catch (e) {
                // ignore
              }
            }
          })
          .catch(() => {
            // no static file; keep defaults
          })
      }
    } catch (e) {
      // ignore
    }
  }, [])

  const toggleAttendance = (rollNumber: string) => {
    setStudents(
      students.map((student) =>
        student.rollNumber === rollNumber
          ? {
              ...student,
              attendance: student.attendance === "present" ? "absent" : "present",
            }
          : student,
      ),
    )
  }

  const markAll = (status: "present" | "absent") => {
    setStudents(students.map((student) => ({ ...student, attendance: status })))
  }

  const saveAttendance = () => {
    setIsMarked(true)
    try {
      const today = new Date()
      const key = `faculty_attendance_${today.toISOString().slice(0, 10)}`
      const payload = {
        date: today.toISOString(),
        course: { code: subject, name: subject },
        students: students.map((s) => ({ htNo: s.rollNumber, present: s.attendance === "present" })),
      }
      localStorage.setItem(key, JSON.stringify(payload))
    } catch (e) {
      console.error("Failed to save attendance to localStorage", e)
    }
  }

  const resetAttendance = () => {
    // prefer saved classmates if available
    try {
      const raw = localStorage.getItem("classmates_list")
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed) && parsed.every((p) => p.rollNumber && p.name)) {
          setStudents(parsed)
        } else {
          setStudents(mockStudents)
        }
      } else {
        setStudents(mockStudents)
      }
    } catch (e) {
      setStudents(mockStudents)
    }
    setIsMarked(false)
    setCopySuccess(false)
  }

  // import classmates via a quick JSON paste (you can paste an array like [{"rollNumber":"239...","name":"XYZ"}, ...])
  const importClassmates = () => {
    const input = window.prompt(
      "Paste classmates JSON array (e.g. [{\"rollNumber\":\"23911A6649\",\"name\":\"ONTELA RAMESH\"}, ...])",
    )
    if (!input) return
    try {
      const parsed = JSON.parse(input)
      if (!Array.isArray(parsed) || !parsed.every((p) => p.rollNumber && p.name)) {
        alert("Invalid format. Paste a JSON array with objects having rollNumber and name fields.")
        return
      }
      localStorage.setItem("classmates_list", JSON.stringify(parsed))
      setStudents(parsed)
      alert("Classmates imported and saved locally.")
    } catch (e) {
      alert("Could not parse JSON: " + e)
    }
  }

  const clearSavedClassmates = () => {
    localStorage.removeItem("classmates_list")
    setStudents(mockStudents)
    alert("Cleared saved classmates and restored default list.")
  }

  const generateAttendanceReport = () => {
    const now = new Date()
    const date = now.toLocaleDateString("en-IN")
    const time = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })

    const presentStudents = students
      .filter((s) => s.attendance === "present")
      .map((s) => s.rollNumber)
      .join(", ")

    const absentStudents = students
      .filter((s) => s.attendance === "absent")
      .map((s) => s.rollNumber)
      .join(", ")

    const report = `📋 *ATTENDANCE REPORT*\n\nDate: ${date}\nTime: ${time}\nSection: ${section}\nSubject: ${subject}\n\n❌ *Absentees (${students.filter((s) => s.attendance === "absent").length}):*\n${absentStudents}\n\n✅ *Presentees (${students.filter((s) => s.attendance === "present").length}):*\n${presentStudents}`

    return report
  }

  const copyToClipboard = () => {
    const report = generateAttendanceReport()
    navigator.clipboard.writeText(report).then(() => {
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
    })
  }

  const sendToWhatsApp = () => {
    const report = generateAttendanceReport()
    const encodedReport = encodeURIComponent(report)
    window.open(`https://wa.me/?text=${encodedReport}`, "_blank")
  }

  const presentCount = students.filter((s) => s.attendance === "present").length
  const absentCount = students.filter((s) => s.attendance === "absent").length

  return (
    <div className="space-y-6 animate-slideUp">
      <div>
        <h2 className="text-3xl font-bold text-foreground mb-2">Attendance Management</h2>
        <p className="text-muted-foreground">Mark student attendance for your classes</p>
      </div>

      <div className="glass-dark p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Section</label>
            <div className="relative">
              <select
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full px-4 py-3 bg-primary/10 border border-primary/30 rounded-lg text-foreground appearance-none cursor-pointer focus:outline-none focus:border-primary transition-colors"
              >
                <option value="AIML-A">AIML - A</option>
                <option value="AIML-B">AIML - B</option>
                <option value="CSA-A">CSA - A</option>
                <option value="CSA-B">CSA - B</option>
              </select>
              <ChevronDown className="absolute right-3 top-3.5 w-5 h-5 text-primary pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Subject</label>
            <div className="relative">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-4 py-3 bg-primary/10 border border-primary/30 rounded-lg text-foreground appearance-none cursor-pointer focus:outline-none focus:border-primary transition-colors"
              >
                <option value="DL">DL</option>
                <option value="NIC">NIC</option>
                <option value="FSD">FSD</option>
                <option value="WT">WT</option>
                <option value="DL Lab">DL Lab</option>
                <option value="FSD Lab">FSD Lab</option>
                <option value="PS-I">PS-I</option>
              </select>
              <ChevronDown className="absolute right-3 top-3.5 w-5 h-5 text-primary pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              setMarkingMode("absent")
              markAll("absent")
            }}
            className={`flex-1 py-3 px-4 rounded-full font-semibold transition-all duration-300 ${
              markingMode === "absent"
                ? "bg-red-500 text-white shadow-lg shadow-red-500/30"
                : "bg-red-500/20 text-red-300 hover:bg-red-500/30"
            }`}
          >
            Mark Absentees
          </button>
          <button
            onClick={() => {
              setMarkingMode("present")
              markAll("present")
            }}
            className={`flex-1 py-3 px-4 rounded-full font-semibold transition-all duration-300 ${
              markingMode === "present"
                ? "bg-green-500 text-white shadow-lg shadow-green-500/30"
                : "bg-green-500/20 text-green-300 hover:bg-green-500/30"
            }`}
          >
            Mark Presentees
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
            <p className="text-sm text-muted-foreground">Present</p>
            <p className="text-2xl font-bold text-green-400">{presentCount}</p>
          </div>
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
            <p className="text-sm text-muted-foreground">Absent</p>
            <p className="text-2xl font-bold text-red-400">{absentCount}</p>
          </div>
        </div>
      </div>

      <div className="glass-dark p-6 space-y-3">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Students</h3>
          <span className="text-sm text-muted-foreground">{students.length} total</span>
        </div>

        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {students.map((student) => (
            <div
              key={student.rollNumber}
              className={`flex items-center justify-between p-4 rounded-lg border-l-4 transition-all duration-300 ${
                student.attendance === "present"
                  ? "bg-green-500/10 border-l-green-500 hover:bg-green-500/15"
                  : "bg-red-500/10 border-l-red-500 hover:bg-red-500/15"
              }`}
            >
              <div className="flex-1">
                <p className="font-semibold text-foreground">{student.rollNumber}</p>
                <p className="text-sm text-muted-foreground">{student.name}</p>
              </div>

              <button
                onClick={() => toggleAttendance(student.rollNumber)}
                className={`px-6 py-2 rounded-full font-semibold flex items-center gap-2 transition-all duration-300 ${
                  student.attendance === "present"
                    ? "bg-green-500 text-white hover:bg-green-600 shadow-lg shadow-green-500/20"
                    : "bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20"
                }`}
              >
                {student.attendance === "present" ? (
                  <>
                    <Check size={18} />
                    Present
                  </>
                ) : (
                  <>
                    <X size={18} />
                    Absent
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {isMarked && (
        <div className="glass-dark p-6 space-y-4 animate-fadeIn">
          <h3 className="text-lg font-semibold text-foreground">Attendance Summary</h3>

          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 space-y-2 font-mono text-sm text-foreground whitespace-pre-wrap break-words">
            {generateAttendanceReport()}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              onClick={copyToClipboard}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 font-semibold transition-all duration-300"
            >
              <Copy size={18} />
              {copySuccess ? "Copied!" : "Copy Attendance"}
            </button>

            <button
              onClick={sendToWhatsApp}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 font-semibold transition-all duration-300"
            >
              <MessageCircle size={18} />
              Send to WhatsApp
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-4">
        <Button
          onClick={saveAttendance}
          className="flex-1 bg-primary hover:bg-primary/90 text-white rounded-lg py-3 font-semibold transition-all duration-300"
        >
          Mark Attendance
        </Button>
        <Button
          onClick={resetAttendance}
          variant="outline"
          className="flex-1 border-primary/30 text-foreground hover:bg-primary/10 rounded-lg py-3 font-semibold transition-all duration-300 bg-transparent"
        >
          Reset
        </Button>
      </div>
    </div>
  )
}
