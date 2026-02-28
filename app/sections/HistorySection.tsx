'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { HiOutlineSearch, HiOutlineMail, HiOutlineChevronDown, HiOutlineChevronUp } from 'react-icons/hi'
import type { CommunicationRecord } from './DashboardSection'

interface HistorySectionProps {
  communications: CommunicationRecord[]
  showSample: boolean
}

const SAMPLE_COMMS: CommunicationRecord[] = [
  { id: '1', customerName: 'Sarah Johnson', customerEmail: 'sarah@example.com', subject: 'Plumbing Repair Estimate - Kitchen Sink', type: 'Estimate', status: 'Sent', dateSent: '2026-02-27', body: 'Dear Sarah,\n\nThank you for contacting PlumbComm Plumbing Services. After our initial assessment, we are pleased to provide you with the following estimate for your kitchen sink repair:\n\n**Service:** Kitchen sink faucet replacement and pipe inspection\n**Estimated Cost:** $350.00\n**Timeline:** 2-3 hours\n\nPlease let us know if you would like to proceed.\n\nBest regards,\nPlumbComm Team' },
  { id: '2', customerName: 'Mike Roberts', customerEmail: 'mike@example.com', subject: 'Appointment Confirmation - Pipe Repair', type: 'Confirmation', status: 'Sent', dateSent: '2026-02-26', body: 'Hi Mike,\n\nThis is to confirm your appointment for pipe repair:\n\n**Date:** February 28, 2026\n**Time:** 10:00 AM\n**Service:** Pipe Repair\n\nPlease ensure someone is available at the service address.\n\nThank you,\nPlumbComm Team' },
  { id: '3', customerName: 'Lisa Chen', customerEmail: 'lisa@example.com', subject: 'Follow-up: Kitchen Remodel Plumbing', type: 'Follow-up', status: 'Pending', dateSent: '2026-02-25', body: 'Hi Lisa,\n\nJust following up on our conversation about the kitchen remodel plumbing work. We wanted to check if you had any questions about the estimate we provided last week.\n\nWe are available to start the work at your convenience.\n\nBest,\nPlumbComm Team' },
  { id: '4', customerName: 'Tom Williams', customerEmail: 'tom@example.com', subject: 'Water Heater Installation Quote', type: 'Estimate', status: 'Sent', dateSent: '2026-02-24', body: 'Dear Tom,\n\nHere is your estimate for the water heater installation:\n\n**Service:** 50-gallon tank water heater installation\n**Estimated Cost:** $1,200.00\n**Includes:** Removal of old unit, installation, and testing\n\nPlease let us know if you have any questions.\n\nRegards,\nPlumbComm Team' },
  { id: '5', customerName: 'Anna Lopez', customerEmail: 'anna@example.com', subject: 'Drain Cleaning Confirmation', type: 'Confirmation', status: 'Scheduled', dateSent: '2026-02-28', body: 'Hi Anna,\n\nYour drain cleaning appointment has been scheduled:\n\n**Date:** February 28, 2026\n**Time:** 2:00 PM\n\nThank you for choosing PlumbComm!\n\nBest,\nPlumbComm Team' },
]

function getStatusColor(status: string) {
  switch (status) {
    case 'Sent': return 'bg-emerald-100 text-emerald-700'
    case 'Pending': return 'bg-amber-100 text-amber-700'
    case 'Scheduled': return 'bg-blue-100 text-blue-700'
    default: return 'bg-gray-100 text-gray-700'
  }
}

function getTypeColor(type: string) {
  switch (type) {
    case 'Estimate': return 'bg-purple-100 text-purple-700'
    case 'Confirmation': return 'bg-sky-100 text-sky-700'
    case 'Follow-up': return 'bg-orange-100 text-orange-700'
    default: return 'bg-gray-100 text-gray-700'
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

export default function HistorySection({ communications, showSample }: HistorySectionProps) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const displayComms = showSample ? SAMPLE_COMMS : communications

  const filtered = displayComms.filter((comm) => {
    const matchesSearch = !search ||
      comm.customerName.toLowerCase().includes(search.toLowerCase()) ||
      comm.subject.toLowerCase().includes(search.toLowerCase()) ||
      comm.customerEmail.toLowerCase().includes(search.toLowerCase())
    const matchesType = typeFilter === 'all' || comm.type === typeFilter
    const matchesStatus = statusFilter === 'all' || comm.status === statusFilter
    return matchesSearch && matchesType && matchesStatus
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground font-sans">Communication History</h1>
        <p className="text-sm text-muted-foreground mt-1">View and search past communications</p>
      </div>

      <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-sm">
        <CardContent className="pt-5 pb-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search by name, email, or subject..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Estimate">Estimate</SelectItem>
                <SelectItem value="Confirmation">Confirmation</SelectItem>
                <SelectItem value="Follow-up">Follow-up</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Sent">Sent</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Scheduled">Scheduled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-md">
          <CardContent className="py-12 text-center">
            <HiOutlineMail className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No communications found</p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[calc(100vh-320px)]">
          <div className="space-y-3">
            {filtered.map((comm) => (
              <Card key={comm.id} className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="pt-4 pb-3">
                  <button className="w-full text-left" onClick={() => setExpandedId(expandedId === comm.id ? null : comm.id)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-semibold text-foreground">{comm.customerName}</p>
                          <span className="text-xs text-muted-foreground">({comm.customerEmail})</span>
                        </div>
                        <p className="text-sm text-foreground truncate">{comm.subject}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${getTypeColor(comm.type)}`}>{comm.type}</span>
                        <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${getStatusColor(comm.status)}`}>{comm.status}</span>
                        <span className="text-xs text-muted-foreground">{comm.dateSent}</span>
                        {expandedId === comm.id ? <HiOutlineChevronUp className="h-4 w-4 text-muted-foreground" /> : <HiOutlineChevronDown className="h-4 w-4 text-muted-foreground" />}
                      </div>
                    </div>
                  </button>
                  {expandedId === comm.id && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <div className="p-4 rounded-lg bg-secondary/30">
                        {renderMarkdown(comm.body)}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      )}

      <div className="text-center">
        <p className="text-xs text-muted-foreground">{filtered.length} communication{filtered.length !== 1 ? 's' : ''} found</p>
      </div>
    </div>
  )
}
