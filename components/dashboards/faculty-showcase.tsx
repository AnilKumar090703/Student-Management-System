"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const FACULTY_INFO = {
  hod: "Dr. N. Anusha",
  courses: [
    { name: "Deep Learning", instructors: ["Dr. L. S. Hephzi Punithavathi"] },
    { name: "Nature Inspired Computing", instructors: ["Dr. Nazeer"] },
    { name: "Full Stack Development", instructors: ["Mrs. T. Anusha"] },
    { name: "Web Technologies", instructors: ["Ms. G. Surekha"] },
  ],
  labs: [
    { name: "Deep Learning Lab", instructors: ["Dr. L. S. Hephzi Punithavathi", "Dr. N. Anusha", "Mrs. P. Kavya Sri"] },
    { name: "Full Stack Development Lab", instructors: ["Mrs. T. Anusha","Mrs. P. Kavya Sri", "Mrs. Shaik Gousiya Begum"] },
  ],
  projectStageI: ["Dr. L. S. Hephzi Punithavathi", "Dr. B. Nanditha", "Dr. Mohammed Nazeer"],
}

export default function FacultyShowcase() {
  return (
    <Card className="glass">
      <CardHeader>
        <CardTitle>Class Faculty — IV Year (CSE: AI & ML)</CardTitle>
        <CardDescription>HOD, course instructors, lab in-charges and project guides</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">Head of Department</p>
            <p className="font-semibold">{FACULTY_INFO.hod}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground mb-2">Course Instructors</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FACULTY_INFO.courses.map((c) => (
                <div key={c.name} className="p-3 border border-border rounded-md">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-sm text-muted-foreground">{c.instructors.join(", ")}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground mb-2">Lab In-Charges</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FACULTY_INFO.labs.map((l) => (
                <div key={l.name} className="p-3 border border-border rounded-md">
                  <p className="font-medium">{l.name}</p>
                  <p className="text-sm text-muted-foreground">{l.instructors.join(", ")}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground mb-2">Project Stage-I Guides</p>
            <div className="p-3 border border-border rounded-md">
              <p className="text-sm">{FACULTY_INFO.projectStageI.join(", ")}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline">Export Faculty List</Button>
            <Button>Contact HOD</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
