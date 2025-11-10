"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, RefreshCw } from "lucide-react"
import DashboardLayout from "@/components/navigation/dashboard-layout"
import CreateAnnouncement from "@/components/dashboards/create-announcement"

type Announcement = {
  id: number
  title: string
  content: string
  type?: string
  targetAudience?: string
  department?: string | null
  createdBy?: { username?: string; role?: string } | null
  createdAt?: string
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(false)
  const [userRole, setUserRole] = useState<"student" | "faculty" | "admin">("student")

  useEffect(() => {
    const role = typeof window !== "undefined" ? (localStorage.getItem("userRole") as any) : null
    setUserRole((role as any) || "student")
  }, [])

  async function loadAnnouncements() {
    setLoading(true)
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
      const res = await fetch("http://localhost:8080/api/announcements", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data: Announcement[] = await res.json()
      setAnnouncements(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error("[ANNOUNCEMENTS] Failed to load announcements", e)
      setAnnouncements([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnnouncements()
    // Intra-tab refresh via custom event
    const handler = () => loadAnnouncements()
    window.addEventListener("announcements:refresh", handler as EventListener)
    // Cross-tab refresh via storage event
    const storageHandler = (e: StorageEvent) => {
      if (e.key === "announcements:lastUpdate") {
        loadAnnouncements()
      }
    }
    window.addEventListener("storage", storageHandler)
    return () => {
      window.removeEventListener("announcements:refresh", handler as EventListener)
      window.removeEventListener("storage", storageHandler)
    }
  }, [])

  return (
    <DashboardLayout requiredRole={userRole}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-foreground font-extrabold text-3xl">Announcements</h1>
              <p className="text-muted-foreground text-sm">Latest announcements from the college</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={loadAnnouncements}
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {userRole === "admin" && (
          <div className="mt-2">
            <CreateAnnouncement />
          </div>
        )}

        {loading ? (
          <div className="text-sm text-muted-foreground">Loading...</div>
        ) : announcements.length > 0 ? (
          announcements.map((a) => (
            <Card key={a.id} className="glass">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle>{a.title}</CardTitle>
                  <div className="flex gap-2 text-xs">
                    <span className="px-2 py-1 bg-primary/10 text-primary rounded uppercase font-semibold">
                      {a.type || "GENERAL"}
                    </span>
                    <span className="px-2 py-1 bg-secondary text-secondary-foreground rounded uppercase font-semibold">
                      {a.targetAudience || "ALL"}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{a.content}</p>
                {a.department && (
                  <div className="mt-2 text-xs text-muted-foreground">
                    Department: <span className="font-semibold">{a.department}</span>
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between border-t pt-3">
                  <div className="text-xs text-muted-foreground">
                    {a.createdBy?.username ? (
                      <span>
                        {a.createdBy.username} • {a.createdBy.role}
                      </span>
                    ) : (
                      <span>College Admin</span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {a.createdAt ? new Date(a.createdAt).toLocaleString() : ""}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="glass">
            <CardContent className="py-8">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">No announcements</p>
                <p className="text-xs text-muted-foreground mt-1">There are currently no active announcements.</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
