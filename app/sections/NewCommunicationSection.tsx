'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { HiOutlineMail, HiOutlineDocumentText, HiOutlineRefresh, HiOutlineArrowRight } from 'react-icons/hi'

const COORDINATOR_AGENT_ID = '69a36ead3dad68d04a05e756'

export interface DraftData {
  emailSubject: string
  emailBody: string
  communicationType: string
  appointmentCreated: boolean
  appointmentDate: string
  appointmentTime: string
  appointmentStatus: string
  summary: string
  customerName: string
  customerEmail: string
}

interface NewCommunicationSectionProps {
  onDraftGenerated: (draft: DraftData) => void
  callAgent: (message: string, agentId: string) => Promise<any>
  loading: boolean
  setLoading: (loading: boolean) => void
  showSample: boolean
}

const COMM_TYPES = ['Estimate', 'Confirmation', 'Follow-up'] as const

export default function NewCommunicationSection({
  onDraftGenerated,
  callAgent,
  loading,
  setLoading,
  showSample,
}: NewCommunicationSectionProps) {
  const [commType, setCommType] = useState<string>('Estimate')
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    serviceAddress: '',
    serviceDescription: '',
    estimatedCost: '',
    appointmentDate: '',
    appointmentTime: '',
    followUpDate: '',
  })
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  React.useEffect(() => {
    if (showSample) {
      setFormData({
        customerName: 'Sarah Johnson',
        customerEmail: 'sarah.johnson@email.com',
        customerPhone: '(555) 123-4567',
        serviceAddress: '142 Oak Lane, Springfield, IL 62704',
        serviceDescription: 'Kitchen sink faucet replacement and under-sink pipe inspection. Customer reports slow drain and minor leak around the base of the faucet.',
        estimatedCost: '350',
        appointmentDate: '2026-03-05',
        appointmentTime: '10:00',
        followUpDate: '2026-03-10',
      })
      setCommType('Estimate')
    } else {
      setFormData({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        serviceAddress: '',
        serviceDescription: '',
        estimatedCost: '',
        appointmentDate: '',
        appointmentTime: '',
        followUpDate: '',
      })
    }
  }, [showSample])

  const handleGenerate = async () => {
    if (!formData.customerName || !formData.customerEmail || !formData.serviceDescription) {
      setStatusMessage({ type: 'error', text: 'Please fill in customer name, email, and service description.' })
      return
    }

    setStatusMessage(null)
    setLoading(true)

    const messageParts = [
      `Communication type: ${commType}`,
      `Customer name: ${formData.customerName}`,
      `Customer email: ${formData.customerEmail}`,
    ]
    if (formData.customerPhone) messageParts.push(`Phone: ${formData.customerPhone}`)
    if (formData.serviceAddress) messageParts.push(`Service address: ${formData.serviceAddress}`)
    messageParts.push(`Service description: ${formData.serviceDescription}`)
    if (commType === 'Estimate' && formData.estimatedCost) {
      messageParts.push(`Estimated cost: $${formData.estimatedCost}`)
    }
    if ((commType === 'Confirmation' || commType === 'Estimate') && formData.appointmentDate) {
      messageParts.push(`Appointment date: ${formData.appointmentDate}`)
      if (formData.appointmentTime) messageParts.push(`Appointment time: ${formData.appointmentTime}`)
    }
    if ((commType === 'Follow-up' || commType === 'Confirmation') && formData.followUpDate) {
      messageParts.push(`Follow-up date: ${formData.followUpDate}`)
    }

    try {
      const result = await callAgent(messageParts.join('\n'), COORDINATOR_AGENT_ID)

      if (result?.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          try { data = JSON.parse(data) } catch { /* use as-is */ }
        }

        const draft: DraftData = {
          emailSubject: data?.email_subject ?? `${commType} - ${formData.customerName}`,
          emailBody: data?.email_body ?? '',
          communicationType: data?.communication_type ?? commType,
          appointmentCreated: data?.appointment_created ?? false,
          appointmentDate: data?.appointment_date ?? formData.appointmentDate ?? '',
          appointmentTime: data?.appointment_time ?? formData.appointmentTime ?? '',
          appointmentStatus: data?.appointment_status ?? 'N/A',
          summary: data?.summary ?? '',
          customerName: formData.customerName,
          customerEmail: formData.customerEmail,
        }

        onDraftGenerated(draft)
        setStatusMessage({ type: 'success', text: 'Draft generated successfully! Redirecting to review...' })
      } else {
        setStatusMessage({ type: 'error', text: result?.error ?? 'Failed to generate communication. Please try again.' })
      }
    } catch {
      setStatusMessage({ type: 'error', text: 'An unexpected error occurred. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-foreground font-sans">New Communication</h1>
        <p className="text-sm text-muted-foreground mt-1">Generate professional emails for your customers</p>
      </div>

      {statusMessage && (
        <div className={`p-3 rounded-lg text-sm ${statusMessage.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
          {statusMessage.text}
        </div>
      )}

      <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-md">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <HiOutlineDocumentText className="h-4 w-4 text-primary" />
            Communication Type
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            {COMM_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => setCommType(type)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${commType === type ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}
              >
                {type}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-md">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <HiOutlineMail className="h-4 w-4 text-primary" />
            Customer Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Customer Name *</Label>
              <Input id="name" placeholder="John Doe" value={formData.customerName} onChange={(e) => setFormData(prev => ({ ...prev, customerName: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="email">Customer Email *</Label>
              <Input id="email" type="email" placeholder="john@example.com" value={formData.customerEmail} onChange={(e) => setFormData(prev => ({ ...prev, customerEmail: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="phone">Phone (optional)</Label>
              <Input id="phone" type="tel" placeholder="(555) 123-4567" value={formData.customerPhone} onChange={(e) => setFormData(prev => ({ ...prev, customerPhone: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="address">Service Address (optional)</Label>
              <Input id="address" placeholder="123 Main St, City, State" value={formData.serviceAddress} onChange={(e) => setFormData(prev => ({ ...prev, serviceAddress: e.target.value }))} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-md">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold">Service Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="service">Service Description *</Label>
            <Textarea id="service" placeholder="Describe the service being provided..." rows={4} value={formData.serviceDescription} onChange={(e) => setFormData(prev => ({ ...prev, serviceDescription: e.target.value }))} />
          </div>

          {commType === 'Estimate' && (
            <div className="max-w-xs">
              <Label htmlFor="cost">Estimated Cost ($)</Label>
              <Input id="cost" type="number" placeholder="0.00" value={formData.estimatedCost} onChange={(e) => setFormData(prev => ({ ...prev, estimatedCost: e.target.value }))} />
            </div>
          )}

          {(commType === 'Confirmation' || commType === 'Estimate') && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="appt-date">Appointment Date</Label>
                <Input id="appt-date" type="date" value={formData.appointmentDate} onChange={(e) => setFormData(prev => ({ ...prev, appointmentDate: e.target.value }))} />
              </div>
              <div>
                <Label htmlFor="appt-time">Appointment Time</Label>
                <Input id="appt-time" type="time" value={formData.appointmentTime} onChange={(e) => setFormData(prev => ({ ...prev, appointmentTime: e.target.value }))} />
              </div>
            </div>
          )}

          {(commType === 'Follow-up' || commType === 'Confirmation') && (
            <div className="max-w-xs">
              <Label htmlFor="follow-up">Follow-up Date</Label>
              <Input id="follow-up" type="date" value={formData.followUpDate} onChange={(e) => setFormData(prev => ({ ...prev, followUpDate: e.target.value }))} />
            </div>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-md">
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center gap-3">
              <HiOutlineRefresh className="h-5 w-5 text-primary animate-spin" />
              <p className="text-sm font-medium text-foreground">Generating your communication...</p>
            </div>
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </CardContent>
        </Card>
      ) : (
        <Button onClick={handleGenerate} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12 text-base font-medium" disabled={loading}>
          <HiOutlineArrowRight className="mr-2 h-5 w-5" />
          Generate Communication
        </Button>
      )}
    </div>
  )
}
