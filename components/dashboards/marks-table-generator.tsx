"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/hooks/use-toast"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Plus, Trash2, Download, Copy } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface ExamStructure {
  id: string
  name: string
  totalMarks: number
  weightage: number
}

interface SubjectStructure {
  id: string
  code: string
  name: string
  exams: ExamStructure[]
}

export default function MarksTableGenerator() {
  const [subjects, setSubjects] = useState<SubjectStructure[]>([
    {
      id: "1",
      code: "DL",
      name: "Deep Learning",
      exams: [
        { id: "1", name: "Mid-1", totalMarks: 30, weightage: 15 },
        { id: "2", name: "Mid-2", totalMarks: 30, weightage: 15 },
        { id: "3", name: "Semester", totalMarks: 60, weightage: 60 },
        { id: "4", name: "Lab", totalMarks: 20, weightage: 10 },
      ],
    },
  ])

  const [newSubject, setNewSubject] = useState({ code: "", name: "" })
  const [newExam, setNewExam] = useState({ name: "", totalMarks: 100, weightage: 100 })
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("")

  const addSubject = () => {
    if (!newSubject.code.trim() || !newSubject.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Subject code and name are required",
        variant: "destructive",
      })
      return
    }

    const subject: SubjectStructure = {
      id: Date.now().toString(),
      code: newSubject.code,
      name: newSubject.name,
      exams: [],
    }

    setSubjects([...subjects, subject])
    setNewSubject({ code: "", name: "" })
    toast({
      title: "Success",
      description: `Subject "${newSubject.name}" added`,
    })
  }

  const removeSubject = (id: string) => {
    setSubjects(subjects.filter((s) => s.id !== id))
    if (selectedSubjectId === id) {
      setSelectedSubjectId("")
    }
    toast({
      title: "Success",
      description: "Subject removed",
    })
  }

  const addExam = () => {
    if (!selectedSubjectId) {
      toast({
        title: "Validation Error",
        description: "Please select a subject first",
        variant: "destructive",
      })
      return
    }

    if (!newExam.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Exam name is required",
        variant: "destructive",
      })
      return
    }

    const exam: ExamStructure = {
      id: Date.now().toString(),
      name: newExam.name,
      totalMarks: newExam.totalMarks,
      weightage: newExam.weightage,
    }

    setSubjects(
      subjects.map((s) =>
        s.id === selectedSubjectId ? { ...s, exams: [...s.exams, exam] } : s
      )
    )
    setNewExam({ name: "", totalMarks: 100, weightage: 100 })
    toast({
      title: "Success",
      description: `Exam "${newExam.name}" added`,
    })
  }

  const removeExam = (subjectId: string, examId: string) => {
    setSubjects(
      subjects.map((s) =>
        s.id === subjectId ? { ...s, exams: s.exams.filter((e) => e.id !== examId) } : s
      )
    )
    toast({
      title: "Success",
      description: "Exam removed",
    })
  }

  const exportAsJSON = () => {
    const dataStr = JSON.stringify(subjects, null, 2)
    const blob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "marks-table-structure.json"
    link.click()
    URL.revokeObjectURL(url)
    toast({
      title: "Success",
      description: "Marks table structure exported",
    })
  }

  const copyToClipboard = () => {
    const dataStr = JSON.stringify(subjects, null, 2)
    navigator.clipboard.writeText(dataStr)
    toast({
      title: "Success",
      description: "Copied to clipboard",
    })
  }

  const getTotalWeightage = (subject: SubjectStructure) => {
    return subject.exams.reduce((sum, exam) => sum + exam.weightage, 0)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Marks Table Generator</CardTitle>
          <CardDescription>
            Create custom marks table structures with subjects and exam types
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Add Subject */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Add Subject</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="subjectCode">Subject Code</Label>
                <Input
                  id="subjectCode"
                  placeholder="e.g., DL, NIC, FSD"
                  value={newSubject.code}
                  onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subjectName">Subject Name</Label>
                <Input
                  id="subjectName"
                  placeholder="e.g., Deep Learning"
                  value={newSubject.name}
                  onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={addSubject} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Subject
                </Button>
              </div>
            </div>
          </div>

          {/* Add Exam */}
          {subjects.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Add Exam Type</h3>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="subjectSelect">Select Subject</Label>
                  <select
                    id="subjectSelect"
                    className="w-full h-10 px-3 rounded-md border border-input bg-background"
                    value={selectedSubjectId}
                    onChange={(e) => setSelectedSubjectId(e.target.value)}
                  >
                    <option value="">Choose...</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} - {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="examName">Exam Name</Label>
                  <Input
                    id="examName"
                    placeholder="e.g., Mid-1"
                    value={newExam.name}
                    onChange={(e) => setNewExam({ ...newExam, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="totalMarks">Total Marks</Label>
                  <Input
                    id="totalMarks"
                    type="number"
                    placeholder="100"
                    value={newExam.totalMarks}
                    onChange={(e) =>
                      setNewExam({ ...newExam, totalMarks: parseInt(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weightage">Weightage (%)</Label>
                  <Input
                    id="weightage"
                    type="number"
                    placeholder="100"
                    value={newExam.weightage}
                    onChange={(e) =>
                      setNewExam({ ...newExam, weightage: parseInt(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={addExam} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Exam
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Display Subjects and Exams */}
          {subjects.length > 0 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Marks Table Structure</h3>
                <div className="flex gap-2">
                  <Button onClick={copyToClipboard} variant="outline" size="sm">
                    <Copy className="h-4 w-4 mr-2" />
                    Copy JSON
                  </Button>
                  <Button onClick={exportAsJSON} variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export JSON
                  </Button>
                </div>
              </div>
              <div className="space-y-4">
                {subjects.map((subject) => (
                  <Card key={subject.id} className="glass-effect">
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <div>
                          <CardTitle className="text-lg">
                            {subject.code} - {subject.name}
                          </CardTitle>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline">
                              {subject.exams.length} exam{subject.exams.length !== 1 ? "s" : ""}
                            </Badge>
                            <Badge
                              className={
                                getTotalWeightage(subject) === 100
                                  ? "bg-green-600"
                                  : "bg-orange-500"
                              }
                            >
                              Total Weightage: {getTotalWeightage(subject)}%
                            </Badge>
                          </div>
                        </div>
                        <Button
                          onClick={() => removeSubject(subject.id)}
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {subject.exams.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No exams added yet. Use the form above to add exam types.
                        </p>
                      ) : (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Exam Type</TableHead>
                              <TableHead className="text-right">Total Marks</TableHead>
                              <TableHead className="text-right">Weightage (%)</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {subject.exams.map((exam) => (
                              <TableRow key={exam.id}>
                                <TableCell className="font-medium">{exam.name}</TableCell>
                                <TableCell className="text-right">{exam.totalMarks}</TableCell>
                                <TableCell className="text-right">{exam.weightage}%</TableCell>
                                <TableCell className="text-right">
                                  <Button
                                    onClick={() => removeExam(subject.id, exam.id)}
                                    variant="ghost"
                                    size="sm"
                                    className="text-red-500 hover:text-red-700"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {subjects.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No subjects added yet. Start by adding a subject above.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
