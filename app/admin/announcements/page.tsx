"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { RefreshCw, BellOff, Bell } from "lucide-react"

type Announcement = {
  id: number
  title: string
  content: string
  type?: string
  targetAudience?: string
  department?: string | null
  active?: boolean
  createdBy?: { username?: string; role?: string } | null
  createdAt?: string
}

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(false)
  const [actionId, setActionId] = useState<number | null>(null)

  async function loadAll() {
    setLoading(true)
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
      const res = await fetch("http://localhost:8080/api/announcements/all", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data: Announcement[] = await res.json()
      setItems(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error("[ADMIN-ANN] Failed to load all announcements", e)
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  async function deactivate(id: number) {
    setActionId(id)
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
      const res = await fetch(`http://localhost:8080/api/announcements/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      // broadcast refresh so student/faculty pages update
      window.dispatchEvent(new Event("announcements:refresh"))
      await loadAll()
    } catch (e) {
      console.error("[ADMIN-ANN] Failed to deactivate", e)
    } finally {
      setActionId(null)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Bell className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-foreground font-extrabold text-3xl">Manage Announcements</h1>
            <p className="text-muted-foreground text-sm">View all announcements and deactivate when needed</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadAll}
          disabled={loading}
          className="gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {items.length === 0 ? (
        <Card className="glass">
          <CardContent className="py-8">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">No announcements found</p>
              <p className="text-xs text-muted-foreground mt-1">Create one from the Admin Dashboard.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((a) => (
            <Card key={a.id} className="glass">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <CardTitle>{a.title}</CardTitle>
                      <Badge variant={a.active ? "default" : "secondary"} className={a.active ? "" : "opacity-70"}>
                        {a.active ? "ACTIVE" : "INACTIVE"}
                      </Badge>
                    </div>
                    <div className="flex gap-2 text-xs">
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded uppercase font-semibold">
                        {a.type || "GENERAL"}
                      </span>
                      <span className="px-2 py-1 bg-secondary text-secondary-foreground rounded uppercase font-semibold">
                        {a.targetAudience || "ALL"}
                      </span>
                      {a.department && (
                        <span className="px-2 py-1 bg-muted rounded uppercase font-semibold">{a.department}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={!a.active || actionId === a.id}
                      onClick={() => deactivate(a.id)}
                      className="gap-1"
                      title={a.active ? "Deactivate" : "Already inactive"}
                    >
                      <BellOff className="w-4 h-4" />
                      Deactivate
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{a.content}</p>
                <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                  <span>
                    {a.createdBy?.username ? `${a.createdBy.username} • ${a.createdBy.role}` : "College Admin"}
                  </span>
                  <span>{a.createdAt ? new Date(a.createdAt).toLocaleString() : ""}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
