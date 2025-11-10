"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function StudentCard({ rollNumber, name }: { rollNumber: string; name: string }) {
  const initials = (name || "").split(" ").map((n) => n[0]).slice(0, 2).join("")
  return (
    <Card className="glass-effect hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">{initials}</div>
          <div>
            <CardTitle className="text-sm">{name}</CardTitle>
            <div className="text-xs text-muted-foreground">{rollNumber}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-sm text-muted-foreground">View profile • Mark attendance • Send message</div>
      </CardContent>
    </Card>
  )
}
