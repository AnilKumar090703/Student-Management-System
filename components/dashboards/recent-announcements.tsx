"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function RecentAnnouncements() {
  const [items, setItems] = useState<any[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("http://localhost:3000/api/announcements")
      if (!res.ok) throw new Error("Failed to load announcements")
      const data = await res.json()
      setItems(Array.isArray(data) ? data.slice(0, 5) : [])
    } catch (e) {
      setError("Unable to load announcements")
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    const handler = () => load()
    window.addEventListener("announcements:refresh", handler as EventListener)
    return () => window.removeEventListener("announcements:refresh", handler as EventListener)
  }, [])

  return (
    <Card className="glass-effect">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg">Recent Announcements</CardTitle>
          <CardDescription>Visible to students and faculty</CardDescription>
        </div>
        <Button variant="outline" size="sm" className="bg-transparent" onClick={load} disabled={loading}>
          {loading ? "Refreshing…" : "Refresh"}
        </Button>
      </CardHeader>
      <CardContent>
        {error && <div className="text-sm text-destructive">{error}</div>}
        {!error && (items === null ? (
          <div className="text-sm text-muted-foreground">Loading…</div>
        ) : items.length === 0 ? (
          <div className="text-sm text-muted-foreground">No announcements</div>
        ) : (
          <div className="space-y-3">
            {items.map((a) => (
              <div key={a.id} className="p-3 border border-border rounded">
                <div className="text-sm font-semibold">{a.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{a.content}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  <span className="uppercase">{a.type}</span> • {a.targetAudience}
                </div>
              </div>
            ))}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
