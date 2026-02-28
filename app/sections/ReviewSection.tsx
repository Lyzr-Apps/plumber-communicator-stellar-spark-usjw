'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { HiOutlineMail, HiOutlinePencil, HiOutlineCheck, HiOutlineX, HiOutlineCalendar, HiOutlineRefresh } from 'react-icons/hi'
import type { DraftData } from './NewCommunicationSection'
import type { CommunicationRecord, AppointmentRecord } from './DashboardSection'

const EMAIL_SENDER_AGENT_ID = '69a36ec529fc9c9afefea962'

interface ReviewSectionProps {
  draft: DraftData | null
  callAgent: (message: string, agentId: string) => Promise<any>
  onSendSuccess: (comm: CommunicationRecord, appt?: AppointmentRecord) => void
  onCancel: () => void
  loading: boolean
  setLoading: (loading: boolean) => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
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

export default function ReviewSection({ draft, callAgent, onSendSuccess, onCancel, loading, setLoading }: ReviewSectionProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editSubject, setEditSubject] = useState(draft?.emailSubject ?? '')
  const [editBody, setEditBody] = useState(draft?.emailBody ?? '')
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  React.useEffect(() => {
    if (draft) {
      setEditSubject(draft.emailSubject)
      setEditBody(draft.emailBody)
      setIsEditing(false)
      setStatusMessage(null)
    }
  }, [draft])

  if (!draft) {
    return (
      <div className="max-w-3xl mx-auto text-center py-16">
        <HiOutlineMail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-foreground mb-2">No Draft to Review</h2>
        <p className="text-sm text-muted-foreground mb-4">Generate a communication first to review and send it.</p>
        <Button variant="outline" onClick={onCancel}>Go to New Communication</Button>
      </div>
    )
  }

  const handleSend = async () => {
    setStatusMessage(null)
    setLoading(true)

    const message = `Send email to ${draft.customerEmail} with subject: ${editSubject} and body: ${editBody}`

    try {
      const result = await callAgent(message, EMAIL_SENDER_AGENT_ID)

      if (result?.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          try { data = JSON.parse(data) } catch { /* use as-is */ }
        }

        const emailSent = data?.email_sent ?? true
        const errorMsg = data?.error_message

        if (emailSent || !errorMsg) {
          const comm: CommunicationRecord = {
            id: String(Date.now()),
            customerName: draft.customerName,
            customerEmail: draft.customerEmail,
            subject: editSubject,
            type: (draft.communicationType as 'Estimate' | 'Confirmation' | 'Follow-up') || 'Estimate',
            status: 'Sent',
            dateSent: new Date().toISOString().split('T')[0],
            body: editBody,
          }

          let appt: AppointmentRecord | undefined
          if (draft.appointmentCreated && draft.appointmentDate) {
            appt = {
              id: String(Date.now()) + '-appt',
              customerName: draft.customerName,
              service: draft.communicationType,
              date: draft.appointmentDate,
              time: draft.appointmentTime || 'TBD',
              status: draft.appointmentStatus || 'Confirmed',
            }
          }

          onSendSuccess(comm, appt)
          setStatusMessage({ type: 'success', text: `Email sent successfully to ${draft.customerEmail}!` })
        } else {
          setStatusMessage({ type: 'error', text: errorMsg || 'Failed to send email.' })
        }
      } else {
        setStatusMessage({ type: 'error', text: result?.error ?? 'Failed to send email. Please try again.' })
      }
    } catch {
      setStatusMessage({ type: 'error', text: 'An unexpected error occurred while sending.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-foreground font-sans">Review Communication</h1>
        <p className="text-sm text-muted-foreground mt-1">Review and edit before sending to {draft.customerName}</p>
      </div>

      {statusMessage && (
        <div className={`p-3 rounded-lg text-sm ${statusMessage.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
          {statusMessage.text}
        </div>
      )}

      {draft.summary && (
        <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-sm">
          <CardContent className="pt-5 pb-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Summary</p>
            <div className="text-sm text-foreground">{renderMarkdown(draft.summary)}</div>
          </CardContent>
        </Card>
      )}

      <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <HiOutlineMail className="h-4 w-4 text-primary" />
              Email Preview
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">{draft.communicationType}</Badge>
              <Button variant="ghost" size="sm" onClick={() => setIsEditing(!isEditing)}>
                <HiOutlinePencil className="h-4 w-4 mr-1" />
                {isEditing ? 'Preview' : 'Edit'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground">To</Label>
            <p className="text-sm text-foreground">{draft.customerEmail}</p>
          </div>
          <Separator />
          {isEditing ? (
            <>
              <div>
                <Label htmlFor="edit-subject">Subject</Label>
                <Input id="edit-subject" value={editSubject} onChange={(e) => setEditSubject(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="edit-body">Body</Label>
                <Textarea id="edit-body" value={editBody} onChange={(e) => setEditBody(e.target.value)} rows={12} className="font-mono text-sm" />
              </div>
            </>
          ) : (
            <>
              <div>
                <Label className="text-xs text-muted-foreground">Subject</Label>
                <p className="text-sm font-medium text-foreground">{editSubject}</p>
              </div>
              <Separator />
              <div>
                <Label className="text-xs text-muted-foreground">Body</Label>
                <div className="mt-1 p-4 rounded-lg bg-secondary/30 text-foreground">
                  {renderMarkdown(editBody)}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {draft.appointmentCreated && (
        <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <HiOutlineCalendar className="h-4 w-4 text-primary" />
              Appointment Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Date</p>
                <p className="text-sm font-medium text-foreground">{draft.appointmentDate || 'Not set'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Time</p>
                <p className="text-sm font-medium text-foreground">{draft.appointmentTime || 'Not set'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <Badge variant="outline" className="text-xs">{draft.appointmentStatus || 'N/A'}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={onCancel} className="flex-1" disabled={loading}>
          <HiOutlineX className="mr-2 h-4 w-4" />
          Cancel
        </Button>
        <Button onClick={handleSend} className="flex-[2] bg-primary text-primary-foreground hover:bg-primary/90 h-11" disabled={loading}>
          {loading ? (
            <>
              <HiOutlineRefresh className="mr-2 h-4 w-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <HiOutlineCheck className="mr-2 h-4 w-4" />
              Send Email
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
