"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function FeedbackList() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<any | null>(null)
  const [reviewedIds, setReviewedIds] = useState<Record<string, boolean>>({})

  const load = async () => {
    setLoading(true)
    setError(null)
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    if (!token) {
      setError('Not authenticated — please login as an admin to view feedback.')
      setLoading(false)
      return
    }

    try {
      const res = await fetch('http://localhost:8080/api/feedback', { headers: { Authorization: `Bearer ${token}` } })
      if (res.status === 401 || res.status === 403) {
        setError('You are not authorized to view feedback. Admin access is required.')
        setItems([])
        setLoading(false)
        return
      }
      if (!res.ok) {
        throw new Error('Failed to fetch')
      }
      const data = await res.json()
      setItems(Array.isArray(data) ? data : [])
    } catch (e) {
      setError('Unable to load feedback. Try again later.')
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // poll for new feedback every 10 seconds so admins see new submissions quickly
    const iv = setInterval(() => {
      load()
    }, 10000)
    return () => clearInterval(iv)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const markReviewed = (id: string | number) => {
    setReviewedIds((s) => ({ ...s, [String(id)]: true }))
    // Optionally: call backend to mark reviewed if endpoint exists
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">Admin feedback review</div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={load} disabled={loading}>
            Refresh
          </Button>
        </div>
      </div>

      {loading && <div className="text-sm text-muted-foreground">Loading...</div>}
      {error && <div className="text-sm text-destructive">{error}</div>}

      {!loading && !error && items.length === 0 && (
        <div className="text-sm text-muted-foreground">No feedback available</div>
      )}

      <div className="grid grid-cols-1 gap-3">
        {items.map((f) => (
          <Card key={f.id} className="p-3 cursor-pointer hover:shadow-lg" onClick={() => setSelected(f)}>
            <CardContent className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <div className="text-xs text-muted-foreground">{new Date(f.createdAt).toLocaleString()}</div>
                <div className="font-medium text-foreground mt-1">{f.student ? f.student.name || f.student.rollNumber : 'Anonymous'}</div>
                <div className="text-sm text-muted-foreground mt-1 truncate whitespace-pre-wrap">{f.message}</div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="text-sm font-semibold">{f.rating ?? '—'}/5</div>
                <div>
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); markReviewed(f.id) }}>
                    {reviewedIds[String(f.id)] ? 'Reviewed' : 'Mark Reviewed'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detail view */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-w-2xl w-full bg-card border border-border rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold">Feedback Details</h3>
                <div className="text-xs text-muted-foreground">{new Date(selected.createdAt).toLocaleString()}</div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>Close</Button>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <div className="text-sm text-muted-foreground">From</div>
                <div className="font-medium">{selected.student ? selected.student.name || selected.student.rollNumber : 'Anonymous'}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Rating</div>
                <div className="font-medium">{selected.rating ?? '—'}/5</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Message</div>
                <div className="whitespace-pre-wrap p-3 rounded bg-muted/30 border border-border mt-1">{selected.message}</div>
              </div>
              {selected.faculty && (
                <div>
                  <div className="text-sm text-muted-foreground">Faculty</div>
                  <div className="font-medium">{selected.faculty.name}</div>
                </div>
              )}
              {selected.course && (
                <div>
                  <div className="text-sm text-muted-foreground">Course</div>
                  <div className="font-medium">{selected.course.name} ({selected.course.code})</div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => { markReviewed(selected.id); setSelected(null) }}>Mark Reviewed & Close</Button>
              <Button onClick={() => setSelected(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
