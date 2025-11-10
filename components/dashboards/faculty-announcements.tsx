"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Megaphone, Plus, RefreshCw, Calendar, AlertCircle } from "lucide-react"

interface Announcement {
  id: number
  title: string
  content: string
  type: "GENERAL" | "URGENT" | "EVENT" | "EXAM" | "HOLIDAY"
  targetAudience: "ALL" | "STUDENTS" | "FACULTY" | "DEPARTMENT_SPECIFIC"
  department?: string
  createdBy?: {
    username: string
    name?: string
  }
  active: boolean
  createdAt: string
}

export default function FacultyAnnouncements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: "",
    content: "",
    type: "GENERAL",
    targetAudience: "ALL",
    department: "",
  })

  useEffect(() => {
    loadAnnouncements()
  }, [])

  const loadAnnouncements = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const headers: HeadersInit = {}
      if (token) {
        headers.Authorization = `Bearer ${token}`
      }

      const response = await fetch("http://localhost:8080/api/announcements", {
        headers,
      })

      if (response.ok) {
        const data = await response.json()
        setAnnouncements(data)
      } else {
        toast({
          title: "Error",
          description: "Failed to load announcements",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error loading announcements:", error)
      toast({
        title: "Error",
        description: "Failed to load announcements",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!newAnnouncement.title.trim() || !newAnnouncement.content.trim()) {
      toast({
        title: "Validation Error",
        description: "Title and content are required",
        variant: "destructive",
      })
      return
    }

    setCreating(true)
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        toast({
          title: "Error",
          description: "Please login to create announcements",
          variant: "destructive",
        })
        setCreating(false)
        return
      }

      const response = await fetch("http://localhost:8080/api/announcements", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newAnnouncement),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Announcement created successfully",
        })
        setDialogOpen(false)
        setNewAnnouncement({
          title: "",
          content: "",
          type: "GENERAL",
          targetAudience: "ALL",
          department: "",
        })
        loadAnnouncements()
      } else {
        const errorText = await response.text()
        toast({
          title: "Error",
          description: errorText || "Failed to create announcement",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error creating announcement:", error)
      toast({
        title: "Error",
        description: "Failed to create announcement",
        variant: "destructive",
      })
    } finally {
      setCreating(false)
    }
  }

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      GENERAL: "bg-blue-500",
      URGENT: "bg-red-500",
      EVENT: "bg-purple-500",
      EXAM: "bg-orange-500",
      HOLIDAY: "bg-green-500",
    }
    return colors[type] || "bg-gray-500"
  }

  const getTypeIcon = (type: string) => {
    if (type === "URGENT") return <AlertCircle className="w-4 h-4" />
    if (type === "EVENT") return <Calendar className="w-4 h-4" />
    return <Megaphone className="w-4 h-4" />
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Announcements</CardTitle>
              <CardDescription>View and create announcements for students and faculty</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={loadAnnouncements} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-green-600 hover:bg-green-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Announcement
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>Create New Announcement</DialogTitle>
                    <DialogDescription>
                      Fill in the details to create a new announcement
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        placeholder="Enter announcement title"
                        value={newAnnouncement.title}
                        onChange={(e) =>
                          setNewAnnouncement({ ...newAnnouncement, title: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="content">Content *</Label>
                      <Textarea
                        id="content"
                        placeholder="Enter announcement content"
                        rows={5}
                        value={newAnnouncement.content}
                        onChange={(e) =>
                          setNewAnnouncement({ ...newAnnouncement, content: e.target.value })
                        }
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="type">Type</Label>
                        <Select
                          value={newAnnouncement.type}
                          onValueChange={(value) =>
                            setNewAnnouncement({ ...newAnnouncement, type: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="GENERAL">General</SelectItem>
                            <SelectItem value="URGENT">Urgent</SelectItem>
                            <SelectItem value="EVENT">Event</SelectItem>
                            <SelectItem value="EXAM">Exam</SelectItem>
                            <SelectItem value="HOLIDAY">Holiday</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="targetAudience">Target Audience</Label>
                        <Select
                          value={newAnnouncement.targetAudience}
                          onValueChange={(value) =>
                            setNewAnnouncement({ ...newAnnouncement, targetAudience: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ALL">All</SelectItem>
                            <SelectItem value="STUDENTS">Students Only</SelectItem>
                            <SelectItem value="FACULTY">Faculty Only</SelectItem>
                            <SelectItem value="DEPARTMENT_SPECIFIC">Department Specific</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    {newAnnouncement.targetAudience === "DEPARTMENT_SPECIFIC" && (
                      <div className="space-y-2">
                        <Label htmlFor="department">Department</Label>
                        <Input
                          id="department"
                          placeholder="e.g., CSE, ECE, MECH"
                          value={newAnnouncement.department}
                          onChange={(e) =>
                            setNewAnnouncement({ ...newAnnouncement, department: e.target.value })
                          }
                        />
                      </div>
                    )}
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button
                      onClick={handleCreate}
                      disabled={creating}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {creating ? "Creating..." : "Create Announcement"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading announcements...</div>
          ) : announcements.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No announcements available. Create your first announcement!
            </div>
          ) : (
            <div className="space-y-4">
              {announcements.map((announcement) => (
                <Card key={announcement.id} className="glass-effect">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={getTypeColor(announcement.type)}>
                            <div className="flex items-center gap-1">
                              {getTypeIcon(announcement.type)}
                              <span>{announcement.type}</span>
                            </div>
                          </Badge>
                          <Badge variant="outline">{announcement.targetAudience}</Badge>
                          {announcement.department && (
                            <Badge variant="secondary">{announcement.department}</Badge>
                          )}
                        </div>
                        <CardTitle className="text-lg">{announcement.title}</CardTitle>
                      </div>
                      <div className="text-right text-sm text-muted-foreground">
                        {announcement.createdAt ? (
                          <>
                            {new Date(announcement.createdAt).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric', 
                              year: 'numeric' 
                            })}
                            <div className="text-xs">
                              {new Date(announcement.createdAt).toLocaleTimeString('en-US', { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </div>
                          </>
                        ) : (
                          <span className="text-xs">No date</span>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {announcement.content}
                    </p>
                    {announcement.createdBy && (
                      <div className="mt-4 pt-4 border-t text-xs text-muted-foreground">
                        Posted by: {announcement.createdBy.name || announcement.createdBy.username}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

const coursesData = [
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
]
