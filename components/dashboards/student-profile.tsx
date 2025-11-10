"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, Calendar, Edit2, Save, X } from "lucide-react"

export default function StudentProfile() {
  const [isEditing, setIsEditing] = useState(false)
  const [profileData, setProfileData] = useState<any>({
    fullName: "",
    email: "",
    phone: "",
    rollNumber: "",
    department: "",
    year: "",
    semester: "",
    cgpa: null,
    address: "",
    city: "",
    state: "",
    zipCode: "",
    dateOfBirth: "",
    enrollmentDate: "",
  })

  const [editedData, setEditedData] = useState<any>(profileData)

  // Load profile from localStorage and try to refresh from backend /api/auth/me
  useEffect(() => {
    try {
      const raw = localStorage.getItem("student")
      if (raw) {
        const s = JSON.parse(raw)
        setProfileData((prev: any) => ({
          ...prev,
          fullName: s.firstName && s.lastName ? `${s.firstName} ${s.lastName}` : s.name || prev.fullName,
          email: s.email || prev.email,
          rollNumber: s.rollNumber || prev.rollNumber,
          department: s.course || s.department || prev.department,
          year: s.year ? `${s.year} Year` : prev.year,
          semester: s.semester || prev.semester,
          address: s.address || prev.address,
          dateOfBirth: s.dateOfBirth || prev.dateOfBirth,
          enrollmentDate: s.enrollmentDate || prev.enrollmentDate,
        }))
      }
    } catch (e) {
      console.error("Failed to parse student from localStorage", e)
    }

    const token = localStorage.getItem("token")
    if (token) {
      fetch("http://localhost:8080/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          if (!res.ok) throw new Error("Unauthorized")
          return res.json()
        })
        .then((s) => {
          if (!s) return
          // update localStorage and UI mapping
          localStorage.setItem("student", JSON.stringify(s))
          setProfileData((prev: any) => ({
            ...prev,
            fullName: s.firstName && s.lastName ? `${s.firstName} ${s.lastName}` : s.name || prev.fullName,
            email: s.email || prev.email,
            rollNumber: s.rollNumber || prev.rollNumber,
            department: s.course || s.department || prev.department,
            year: s.year ? `${s.year} Year` : prev.year,
            semester: s.semester || prev.semester,
            address: s.address || prev.address,
            dateOfBirth: s.dateOfBirth || prev.dateOfBirth,
            enrollmentDate: s.enrollmentDate || prev.enrollmentDate,
          }))
        })
        .catch((err) => {
          console.warn("Failed to refresh profile from API:", err.message)
        })
    }
  }, [])

  const handleEdit = () => {
    setIsEditing(true)
    setEditedData(profileData)
  }

  const handleSave = () => {
    setProfileData(editedData)
    setIsEditing(false)
    // In a real app, this would save to database
    console.log("Profile updated:", editedData)
  }

  const handleCancel = () => {
    setIsEditing(false)
    setEditedData(profileData)
  }

  const handleInputChange = (field: string, value: string) => {
    setEditedData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-2">Student Profile</h2>
          <p className="text-muted-foreground">Manage your personal and academic information</p>
        </div>
        <div className="flex gap-2">
          {!isEditing ? (
            <Button onClick={handleEdit} className="gap-2">
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </Button>
          ) : (
            <>
              <Button onClick={handleSave} variant="default" className="gap-2">
                <Save className="w-4 h-4" />
                Save Changes
              </Button>
              <Button onClick={handleCancel} variant="outline" className="gap-2 bg-transparent">
                <X className="w-4 h-4" />
                Cancel
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Personal Information */}
      <Card className="glass animate-slideUp">
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Full Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedData.fullName}
                  onChange={(e) => handleInputChange("fullName", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground">{profileData.fullName}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Email</label>
              {isEditing ? (
                <input
                  type="email"
                  value={editedData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground">{profileData.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Phone Number</label>
              {isEditing ? (
                <input
                  type="tel"
                  value={editedData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground">{profileData.phone}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Date of Birth</label>
              {isEditing ? (
                <input
                  type="date"
                  value={editedData.dateOfBirth}
                  onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground">{profileData.dateOfBirth}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Address</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground">{profileData.address}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">City</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedData.city}
                  onChange={(e) => handleInputChange("city", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground">{profileData.city}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">State</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedData.state}
                  onChange={(e) => handleInputChange("state", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground">{profileData.state}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Zip Code</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedData.zipCode}
                  onChange={(e) => handleInputChange("zipCode", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              ) : (
                <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground">{profileData.zipCode}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Academic Information */}
      <Card className="glass animate-slideUp">
        <CardHeader>
          <CardTitle>Academic Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Roll Number
              </label>
              <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground">{profileData.rollNumber}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Department</label>
              <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground text-sm">{profileData.department}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Year</label>
              <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground">{profileData.year}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Semester</label>
              <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground">{profileData.semester}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">CGPA</label>
              <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground font-semibold text-lg">
                {profileData.cgpa}
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Enrollment Date
              </label>
              <p className="px-3 py-2 rounded-lg bg-muted/50 text-foreground">{profileData.enrollmentDate}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
