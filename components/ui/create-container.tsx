"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import ContainerCard from "./container-card"
import { Plus, Check } from "lucide-react"

interface ContainerItem {
  id: string
  name: string
  subtitle?: string
  details?: string
}

export default function CreateContainer() {
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState("")
  const [subtitle, setSubtitle] = useState("")
  const [details, setDetails] = useState("")
  const [items, setItems] = useState<ContainerItem[]>([])

  const handleCreate = () => {
    if (!name.trim()) return
    const newItem: ContainerItem = {
      id: `${Date.now()}`,
      name: name.trim(),
      subtitle: subtitle.trim() || undefined,
      details: details.trim() || undefined,
    }
    setItems((s) => [newItem, ...s])
    setName("")
    setSubtitle("")
    setDetails("")
    setShowForm(false)
  }

  const handleRemove = (id: string) => {
    setItems((s) => s.filter((it) => it.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Containers</h3>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => setShowForm((s) => !s)} className="gap-2">
            <Plus className="w-4 h-4" />
            {showForm ? "Close" : "Create Container"}
          </Button>
        </div>
      </div>

      {showForm && (
        <div className="p-4 border border-border rounded-lg bg-card">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              placeholder="Container name (e.g. Seminar Group A)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2 rounded-lg border border-border bg-background text-foreground"
            />
            <input
              placeholder="Subtitle (e.g. CSE - 6th Sem)"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="px-3 py-2 rounded-lg border border-border bg-background text-foreground"
            />
            <input
              placeholder="Details (optional)"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="px-3 py-2 rounded-lg border border-border bg-background text-foreground"
            />
          </div>
          <div className="flex justify-end mt-3">
            <Button onClick={handleCreate} className="gap-2">
              <Check className="w-4 h-4" />
              Create
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.length === 0 && <p className="text-sm text-muted-foreground">No containers yet. Create one to get started.</p>}
        {items.map((it) => (
          <ContainerCard key={it.id} id={it.id} name={it.name} subtitle={it.subtitle} details={it.details} onRemove={handleRemove} />
        ))}
      </div>
    </div>
  )
}
