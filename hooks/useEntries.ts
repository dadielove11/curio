'use client'
import { useState, useEffect, useCallback } from 'react'
import type { Entry } from '@/lib/schema'

export function useEntries() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEntries = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/entries')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setEntries(await res.json())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchEntries()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [fetchEntries])

  async function addEntry(data: Omit<Entry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
    const res = await fetch('/api/entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error('Failed to create entry')
    const created: Entry = await res.json()
    setEntries(prev => [created, ...prev])
    return created
  }

  async function updateEntry(id: string, patch: Partial<Omit<Entry, 'id' | 'userId' | 'createdAt'>>) {
    const res = await fetch(`/api/entries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    })
    if (!res.ok) throw new Error('Failed to update entry')
    const updated: Entry = await res.json()
    setEntries(prev => prev.map(e => e.id === id ? updated : e))
    return updated
  }

  async function deleteEntry(id: string) {
    const res = await fetch(`/api/entries/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error('Failed to delete entry')
    setEntries(prev => prev.filter(e => e.id !== id))
  }

  return { entries, loading, error, addEntry, updateEntry, deleteEntry, refetch: fetchEntries }
}
