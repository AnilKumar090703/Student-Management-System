"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/hooks/use-toast"
import { User, Mail, Phone, MapPin, Building, Save, Edit2 } from "lucide-react"

interface FacultyProfile {
  id?: number
  firstName: string
  lastName: string
  email: string
  department: string
  phone?: string
  officeLocation?: string
  specialization?: string
  qualification?: string
}

export default function FacultyProfile() {
  const [profile, setProfile] = useState<FacultyProfile>({
    firstName: "",
    lastName: "",
    email: "",
    department: "",
    phone: "",
    officeLocation: "",
    specialization: "",
    qualification: ""
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        setLoading(false)
        return
      }

      // Get current user info
      const userRes = await fetch("http://localhost:8080/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (userRes.ok) {
        const userData = await userRes.json()
        const email = userData.email || userData.username

        // Get faculty profile
        const facultyRes = await fetch(`http://localhost:8080/api/faculty/email/${email}`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (facultyRes.ok) {
          const facultyData = await facultyRes.json()
          setProfile({
            id: facultyData.id,
            firstName: facultyData.firstName || "",
            lastName: facultyData.lastName || "",
            email: facultyData.email || email,
            department: facultyData.department || "",
            phone: facultyData.phone || "",
            officeLocation: facultyData.officeLocation || "",
            specialization: facultyData.specialization || "",
            qualification: facultyData.qualification || ""
          })
        } else {
          // Set email from user data
          setProfile(prev => ({ ...prev, email }))
        }
      }
    } catch (error) {
      console.error("Error loading profile:", error)
      toast({
        title: "Error",
        description: "Failed to load profile",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        toast({
          title: "Error",
          description: "Please login to update profile",
          variant: "destructive"
        })
        setSaving(false)
        return
      }

      const response = await fetch(`http://localhost:8080/api/faculty/${profile.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(profile)
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Profile updated successfully"
        })
        // Dispatch a custom event so dashboard header updates immediately
        try {
          window.dispatchEvent(new CustomEvent("faculty-profile-updated", { detail: profile }))
        } catch {}
        setEditing(false)
        loadProfile() // Reload to get latest data
      } else {
        const error = await response.text()
        toast({
          title: "Error",
          description: error || "Failed to update profile",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error("Error saving profile:", error)
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive"
      })
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (field: keyof FacultyProfile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }))
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8">
          <p className="text-center text-muted-foreground">Loading profile...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Faculty Profile</CardTitle>
              <CardDescription>Manage your personal and professional information</CardDescription>
            </div>
            {!editing ? (
              <Button onClick={() => setEditing(true)} variant="outline">
                <Edit2 className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button onClick={() => { setEditing(false); loadProfile() }} variant="outline">
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={saving} className="bg-green-600 hover:bg-green-700">
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={profile.firstName}
                  onChange={(e) => handleChange("firstName", e.target.value)}
                  disabled={!editing}
                  placeholder="Enter first name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={profile.lastName}
                  onChange={(e) => handleChange("lastName", e.target.value)}
                  disabled={!editing}
                  placeholder="Enter last name"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  disabled={!editing}
                  placeholder="Enter email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  disabled={!editing}
                  placeholder="Enter phone number"
                />
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Building className="h-5 w-5" />
              Professional Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Input
                  id="department"
                  value={profile.department}
                  onChange={(e) => handleChange("department", e.target.value)}
                  disabled={!editing}
                  placeholder="e.g., Computer Science"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="officeLocation" className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Office Location
                </Label>
                <Input
                  id="officeLocation"
                  value={profile.officeLocation}
                  onChange={(e) => handleChange("officeLocation", e.target.value)}
                  disabled={!editing}
                  placeholder="e.g., Room 305, Block A"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="specialization">Specialization</Label>
                <Input
                  id="specialization"
                  value={profile.specialization}
                  onChange={(e) => handleChange("specialization", e.target.value)}
                  disabled={!editing}
                  placeholder="e.g., Machine Learning, AI"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="qualification">Qualification</Label>
                <Input
                  id="qualification"
                  value={profile.qualification}
                  onChange={(e) => handleChange("qualification", e.target.value)}
                  disabled={!editing}
                  placeholder="e.g., Ph.D. in Computer Science"
                />
              </div>
            </div>
          </div>

          {/* Faculty ID Display */}
          {profile.id && (
            <div className="pt-4 border-t">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="font-medium">Faculty ID:</span>
                <span className="font-mono bg-muted px-3 py-1 rounded">{profile.id}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
