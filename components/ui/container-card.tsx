"use client"

import { X } from "lucide-react"

interface Props {
  id: string
  name: string
  subtitle?: string
  details?: string
  onRemove?: (id: string) => void
}

export default function ContainerCard({ id, name, subtitle, details, onRemove }: Props) {
  return (
    <div className="p-4 bg-gradient-to-br from-white/60 to-primary/5 border border-border rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">{name}</h3>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {onRemove && (
          <button onClick={() => onRemove(id)} className="p-1 rounded hover:bg-muted">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </div>
      {details && <p className="mt-3 text-sm text-foreground/85">{details}</p>}
    </div>
  )
}
