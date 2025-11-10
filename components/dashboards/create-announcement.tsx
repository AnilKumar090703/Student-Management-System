"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/hooks/use-toast"

export default function CreateAnnouncement() {
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  // Backend requires: type, targetAudience, department (optional)
  const [type, setType] = useState<string>("GENERAL")
  const [targetAudience, setTargetAudience] = useState<string>("ALL")
  const [department, setDepartment] = useState<string>("")
  const [pinned, setPinned] = useState(false)
  const [loading, setLoading] = useState(false)
  const [lastError, setLastError] = useState<string | null>(null)
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null)

  const handleCreate = async () => {
    console.log('[announcement] handleCreate called')
    
    if (!title.trim() || !content.trim()) {
      console.log('[announcement] Validation failed: missing title or content')
      toast({ title: "Missing fields", description: "Please provide a title and content." })
      return
    }
    // Basic client-side validation for required backend fields
    if (!type) {
      console.log('[announcement] Validation failed: missing type')
      toast({ title: "Type required", description: "Select an announcement type." })
      return
    }
    if (!targetAudience) {
      console.log('[announcement] Validation failed: missing targetAudience')
      toast({ title: "Audience required", description: "Select a target audience." })
      return
    }
    if (targetAudience === 'DEPARTMENT_SPECIFIC' && !department.trim()) {
      console.log('[announcement] Validation failed: department specific but no department')
      toast({ title: "Department required", description: "Provide a department for department specific audience." })
      return
    }
    
    setLoading(true)
    setLastError(null)
    
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
      console.log('[announcement] Token found:', token ? 'YES (length=' + token.length + ')' : 'NO')
      
      if (!token) {
        const errorMsg = 'Not authenticated - no token in localStorage'
        console.error('[announcement]', errorMsg)
        setLastError(errorMsg)
        toast({ title: 'Not authenticated', description: 'You must be logged in as an admin.' })
        setLoading(false)
        return
      }

      // Align payload with backend AnnouncementRequest contract
      const payload = {
        title: title.trim(),
        content: content.trim(),
        type: type, // GENERAL | URGENT | EVENT | EXAM | HOLIDAY
        targetAudience: targetAudience, // ALL | STUDENTS | FACULTY | DEPARTMENT_SPECIFIC
        department: targetAudience === 'DEPARTMENT_SPECIFIC' ? department.trim() || null : null,
      }

      console.log('[announcement] Sending POST request to http://localhost:3000/api/announcements')
      console.log('[announcement] Payload:', JSON.stringify(payload, null, 2))
      console.log('[announcement] Headers:', { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token.substring(0, 20) + '...' })
      
      const startT = performance.now()
      const res = await fetch('http://localhost:8080/api/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })
      const latency = Math.round(performance.now() - startT)
      setLastLatencyMs(latency)
      console.log('[announcement] Response received - status:', res.status, 'statusText:', res.statusText, 'latency:', latency + 'ms')

      if (res.status === 401 || res.status === 403) {
        const errorMsg = `Unauthorized (${res.status}) - Admin access required`
        console.error('[announcement]', errorMsg)
        setLastError(errorMsg)
        toast({ title: 'Unauthorized', description: 'Admin access is required to create announcements.' })
        setLoading(false)
        return
      }

      const responseClone = res.clone()
      let responseBody: any = null
      try { 
        responseBody = await res.json()
        console.log('[announcement] Response body (JSON):', responseBody)
      } catch (_) { 
        console.log('[announcement] Response is not JSON, trying text...')
      }
      
      if (!res.ok) {
        let errMsg = `Failed (HTTP ${res.status})`
        if (responseBody && responseBody.message) errMsg += `: ${responseBody.message}`
        else if (typeof responseBody === 'string') errMsg += `: ${responseBody}`
        else {
          const txt = await responseClone.text().catch(() => '')
          console.log('[announcement] Response body (text):', txt)
          if (txt) errMsg += `: ${txt}`
        }
        console.error('[announcement] Creation failed - status:', res.status, 'message:', errMsg)
        console.error('[announcement] Full response body:', responseBody)
        setLastError(errMsg)
        throw new Error(errMsg)
      } else {
        console.log('[announcement] ✓ Creation successful!')
        console.log('[announcement] Created announcement:', responseBody)
      }

      toast({ title: 'Announcement created', description: 'The announcement was created successfully.' })
      console.log('[announcement] Dispatching refresh events...')
      // Emit event to refresh RecentAnnouncements component
      window.dispatchEvent(new Event('announcements:refresh'))
      // Cross-tab signaling: update a localStorage key so other tabs (student/faculty views) auto-refresh
      try {
        localStorage.setItem('announcements:lastUpdate', Date.now().toString())
        console.log('[announcement] Updated localStorage announcements:lastUpdate')
      } catch (_) {
        // non-critical
      }
      // clear form
      console.log('[announcement] Clearing form...')
      setTitle("")
      setContent("")
      setType("GENERAL")
      setTargetAudience("ALL")
      setDepartment("")
      setPinned(false)
    } catch (err) {
      const desc = err instanceof Error ? err.message : 'Unable to create announcement. Try again later.'
      console.error('[announcement] Exception caught:', err)
      toast({ title: 'Create failed', description: desc })
    } finally {
      setLoading(false)
      console.log('[announcement] handleCreate finished')
    }
  }

  return (
    <Card className="glass p-4">
      <CardHeader>
        <CardTitle>Create Announcement</CardTitle>
        <CardDescription>Post important messages for students and faculty</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <Textarea placeholder="Announcement content" value={content} onChange={(e) => setContent(e.target.value)} />
        </div>
        {/* Type and Audience selectors required by backend */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">Type</label>
            <select
              className="w-full px-3 py-2 rounded-md border bg-background"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="GENERAL">General</option>
              <option value="URGENT">Urgent</option>
              <option value="EVENT">Event</option>
              <option value="EXAM">Exam</option>
              <option value="HOLIDAY">Holiday</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-sm text-muted-foreground">Target Audience</label>
            <select
              className="w-full px-3 py-2 rounded-md border bg-background"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
            >
              <option value="ALL">All</option>
              <option value="STUDENTS">Students</option>
              <option value="FACULTY">Faculty</option>
              <option value="DEPARTMENT_SPECIFIC">Department specific</option>
            </select>
          </div>
        </div>
        {targetAudience === 'DEPARTMENT_SPECIFIC' && (
          <div>
            <Input placeholder="Department (e.g., CSE)" value={department} onChange={(e) => setDepartment(e.target.value)} />
          </div>
        )}
        {lastError && (
          <div className="text-xs text-destructive border border-destructive/30 rounded p-2 bg-destructive/5 whitespace-pre-wrap">
            {lastError}
          </div>
        )}
        {lastLatencyMs !== null && !lastError && (
          <div className="text-[10px] text-muted-foreground">Last create latency: {lastLatencyMs} ms</div>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Switch checked={pinned} onCheckedChange={(v: boolean) => setPinned(v)} />
            <span className="text-sm">Pin to top</span>
          </div>
          <div>
            <Button onClick={handleCreate} disabled={loading} className="gap-2">
              {loading ? 'Creating...' : 'Create Announcement'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
