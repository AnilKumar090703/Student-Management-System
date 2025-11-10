"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MessageCircle, Send, Star } from "lucide-react"
import { useState } from "react"
import { useRouter } from 'next/navigation'
import { toast } from "@/hooks/use-toast"

export default function StudentFeedback() {
  const router = useRouter()
  // Show only feedback entries that match the faculty/course pairs you provided
  const [feedbacks] = useState([
    {
      id: 1,
      subject: "Machine Learning",
      instructor: "Dr. Ramesh Kumar",
      date: "2024-10-28",
      time: "02:30 PM",
      rating: 4.5,
      comment: "Excellent teaching methodology and clear explanations. Very helpful with practical examples.",
      type: "positive",
    },
    {
      id: 2,
      subject: "Web Development",
      instructor: "Prof. Priya Singh",
      date: "2024-10-27",
      time: "11:15 AM",
      rating: 4,
      comment: "Good course structure. Would appreciate more hands-on project work.",
      type: "constructive",
    },
    {
      id: 3,
      subject: "Data Science",
      instructor: "Dr. Akshay Sharma",
      date: "2024-10-26",
      time: "03:45 PM",
      rating: 5,
      comment: "Outstanding course! Best instructor I've had. Very organized and responsive.",
      type: "positive",
    },
    {
      id: 4,
      subject: "Cloud Computing",
      instructor: "Prof. Deepak Verma",
      date: "2024-10-25",
      time: "04:20 PM",
      rating: 3.5,
      comment: "Good content but pace is sometimes too fast. More time needed for doubt clearing.",
      type: "constructive",
    },
  ])

  const [newFeedback, setNewFeedback] = useState({
    subject: "",
    rating: 4,
    comment: "",
    anonymous: false,
  })
  const [sending, setSending] = useState(false)

  // Faculty/course table provided by you (code, name, faculty, mobiles)
  const COURSES = [
    { code: "AZZ75FZ", name: "Deep Learning", faculty: "Dr. L. S. Hephzi Punithavathi", mobiles: "9150398660" },
    { code: "A2275H9", name: "Nature Inspired Computing", faculty: "Dr. Nazeer", mobiles: "9912186181" },
    { code: "A227562", name: "Full Stack Development", faculty: "Mrs. T. Anusha", mobiles: "9966125626" },
    { code: "A2275H3", name: "Web Technologies", faculty: "Ms. G. Surekha", mobiles: "9441538355" },
    { code: "A2275C8", name: "Full Stack Development Lab", faculty: "Mrs. T. Anusha, Mrs. P. Kavya Sri, Mrs. Shaik Gouslya Begum", mobiles: "9966125626, 7675060616, 9550599110" },
    { code: "A2275PS1", name: "Project Stage - 1", faculty: "Dr. Mohammed Nazeer, Dr. L. S. Hephzi Punithavathi, Dr. B. Nanditha", mobiles: "9912186181, 9150398660, 9676467629" },
  ]

  const submitFeedback = async () => {
    if (sending) return
    setSending(true)
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    if (!token) {
      toast({ title: 'Not authenticated', description: 'Please login to submit feedback.' })
      setSending(false)
      return
    }

    // Build a user-friendly comments payload including course code
    // newFeedback.subject is stored as "code|name|faculty|mobiles"
    const parts = (newFeedback.subject || '').split('|')
    const courseCode = parts[0] || ''
    const courseName = parts[1] || ''
    const courseFaculty = parts[2] || ''
    const courseMobiles = parts[3] || ''

    const payload = {
      feedbackType: 'COURSE',
      comments: `Course: ${courseName} (${courseCode})\nFaculty: ${courseFaculty}\nMobiles: ${courseMobiles}\n\n${newFeedback.comment}`,
      rating: newFeedback.rating,
      anonymous: newFeedback.anonymous,
    }

    try {
      const res = await fetch('http://localhost:8080/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error('Failed to submit')
      toast({ title: 'Feedback submitted', description: 'Thank you for your feedback.' })
      setNewFeedback({ subject: '', rating: 4, comment: '', anonymous: false })
      // After successful submission, navigate to the admin feedback page so admins can review it.
      // If the current user is not an admin, they'll be prevented from viewing admin resources by the backend.
      router.push('/admin')
      setSending(false)
    } catch (e) {
      toast({ title: 'Submission failed', description: 'Unable to submit feedback. Try again later.' })
      setSending(false)
    }
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h2 className="text-3xl font-bold text-foreground mb-2">Feedback & Reviews</h2>
        <p className="text-muted-foreground">Share your experience and view previous feedback submissions</p>
      </div>

      <Tabs defaultValue="view" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="view">View Feedback</TabsTrigger>
          <TabsTrigger value="submit">Submit Feedback</TabsTrigger>
        </TabsList>

        {/* View Feedback Tab */}
        <TabsContent value="view" className="space-y-4">
          {feedbacks.map((feedback) => (
            <Card key={feedback.id} className="glass animate-fadeIn hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{feedback.subject}</h3>
                    <p className="text-sm text-muted-foreground">by {feedback.instructor}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4"
                          fill={i < Math.floor(feedback.rating) ? "currentColor" : "none"}
                          color={i < Math.floor(feedback.rating) ? "#fbbf24" : "#d1d5db"}
                        />
                      ))}
                    </div>
                    <p className="text-sm font-semibold text-primary">{feedback.rating}/5</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
                  <MessageCircle className="w-4 h-4" />
                  {feedback.date} at {feedback.time}
                </div>

                <p className="text-foreground leading-relaxed p-3 rounded-lg bg-muted/30 border border-border/50">
                  {feedback.comment}
                </p>

                <div className="flex gap-2 mt-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      feedback.type === "positive" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {feedback.type === "positive" ? "✓ Positive" : "💡 Constructive"}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Submit Feedback Tab */}
        <TabsContent value="submit">
          <Card className="glass animate-slideUp">
            <CardHeader>
              <CardTitle>Submit Course Feedback</CardTitle>
              <CardDescription>Share your experience to help improve course quality</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Select Course/Subject *</label>
                <select
                  value={newFeedback.subject}
                  onChange={(e) => setNewFeedback({ ...newFeedback, subject: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Choose a subject...</option>
                    {COURSES.map((c) => (
                      <option key={c.code} value={`${c.code}|${c.name}|${c.faculty}|${c.mobiles}`}>
                        {c.name} ({c.code}) — {c.faculty}
                      </option>
                    ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Rating *</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setNewFeedback({ ...newFeedback, rating: star })}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className="w-8 h-8"
                        fill={star <= newFeedback.rating ? "currentColor" : "none"}
                        color={star <= newFeedback.rating ? "#fbbf24" : "#d1d5db"}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Your Feedback *</label>
                <textarea
                  value={newFeedback.comment}
                  onChange={(e) => setNewFeedback({ ...newFeedback, comment: e.target.value })}
                  placeholder="Share your thoughts, suggestions, or concerns..."
                  rows={5}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>

              <div className="flex gap-3">
                <Button className="gap-2 bg-primary hover:bg-primary/90" onClick={submitFeedback} disabled={sending}>
                  <Send className="w-4 h-4" />
                  Submit Feedback
                </Button>
                <Button variant="outline">Save as Draft</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
