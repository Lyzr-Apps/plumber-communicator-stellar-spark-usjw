'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { HiOutlineMail, HiOutlineClock, HiOutlineCalendar, HiOutlinePlus } from 'react-icons/hi'

export interface CommunicationRecord {
  id: string
  customerName: string
  customerEmail: string
  subject: string
  type: 'Estimate' | 'Confirmation' | 'Follow-up'
  status: 'Sent' | 'Pending' | 'Scheduled'
  dateSent: string
  body: string
}

export interface AppointmentRecord {
  id: string
  customerName: string
  service: string
  date: string
  time: string
  status: string
}

interface DashboardSectionProps {
  communications: CommunicationRecord[]
  appointments: AppointmentRecord[]
  onNavigate: (section: string) => void
  showSample: boolean
}

const SAMPLE_COMMUNICATIONS: CommunicationRecord[] = [
  { id: '1', customerName: 'Sarah Johnson', customerEmail: 'sarah@example.com', subject: 'Plumbing Repair Estimate', type: 'Estimate', status: 'Sent', dateSent: '2026-02-27', body: 'Dear Sarah, thank you for contacting us...' },
  { id: '2', customerName: 'Mike Roberts', customerEmail: 'mike@example.com', subject: 'Appointment Confirmation - Feb 28', type: 'Confirmation', status: 'Sent', dateSent: '2026-02-26', body: 'Hi Mike, this is to confirm your appointment...' },
  { id: '3', customerName: 'Lisa Chen', customerEmail: 'lisa@example.com', subject: 'Follow-up: Kitchen Remodel', type: 'Follow-up', status: 'Pending', dateSent: '2026-02-25', body: 'Hi Lisa, just following up on our conversation...' },
  { id: '4', customerName: 'Tom Williams', customerEmail: 'tom@example.com', subject: 'Water Heater Installation Quote', type: 'Estimate', status: 'Scheduled', dateSent: '2026-02-28', body: 'Dear Tom, here is your estimate...' },
]

const SAMPLE_APPOINTMENTS: AppointmentRecord[] = [
  { id: '1', customerName: 'Mike Roberts', service: 'Pipe Repair', date: '2026-02-28', time: '10:00 AM', status: 'Confirmed' },
  { id: '2', customerName: 'Anna Lopez', service: 'Drain Cleaning', date: '2026-02-28', time: '2:00 PM', status: 'Confirmed' },
  { id: '3', customerName: 'James Park', service: 'Water Heater Inspection', date: '2026-03-01', time: '9:00 AM', status: 'Pending' },
]

function getStatusColor(status: string) {
  switch (status) {
    case 'Sent': return 'bg-emerald-100 text-emerald-700'
    case 'Pending': return 'bg-amber-100 text-amber-700'
    case 'Scheduled': return 'bg-blue-100 text-blue-700'
    case 'Confirmed': return 'bg-emerald-100 text-emerald-700'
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

export default function DashboardSection({ communications, appointments, onNavigate, showSample }: DashboardSectionProps) {
  const displayComms = showSample ? SAMPLE_COMMUNICATIONS : communications
  const displayAppts = showSample ? SAMPLE_APPOINTMENTS : appointments

  const emailsSent = displayComms.filter(c => c.status === 'Sent').length
  const pendingFollowUps = displayComms.filter(c => c.status === 'Pending').length
  const todayAppts = displayAppts.filter(a => a.date === '2026-02-28').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-sans">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Overview of your customer communications</p>
        </div>
        <Button onClick={() => onNavigate('new-communication')} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <HiOutlinePlus className="mr-2 h-4 w-4" />
          New Communication
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-sm">
          <CardContent className="pt-6 pb-4 px-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <HiOutlineMail className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{emailsSent}</p>
                <p className="text-xs text-muted-foreground">Emails Sent</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-sm">
          <CardContent className="pt-6 pb-4 px-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <HiOutlineClock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{pendingFollowUps}</p>
                <p className="text-xs text-muted-foreground">Pending Follow-ups</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-sm">
          <CardContent className="pt-6 pb-4 px-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-sky-100 flex items-center justify-center">
                <HiOutlineCalendar className="h-5 w-5 text-sky-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{todayAppts}</p>
                <p className="text-xs text-muted-foreground">Appointments Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <HiOutlineCalendar className="h-4 w-4 text-primary" />
              Upcoming Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {displayAppts.length === 0 ? (
              <div className="text-center py-8">
                <HiOutlineCalendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No upcoming appointments</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => onNavigate('calendar')}>
                  View Calendar
                </Button>
              </div>
            ) : (
              <ScrollArea className="h-[240px]">
                <div className="space-y-3">
                  {displayAppts.map((appt) => (
                    <div key={appt.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary/80 transition-colors">
                      <div>
                        <p className="text-sm font-medium text-foreground">{appt.customerName}</p>
                        <p className="text-xs text-muted-foreground">{appt.service}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-medium text-foreground">{appt.date}</p>
                        <p className="text-xs text-muted-foreground">{appt.time}</p>
                        <span className={`inline-block mt-1 px-2 py-0.5 text-[10px] font-medium rounded-full ${getStatusColor(appt.status)}`}>
                          {appt.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <HiOutlineMail className="h-4 w-4 text-primary" />
              Recent Communications
            </CardTitle>
          </CardHeader>
          <CardContent>
            {displayComms.length === 0 ? (
              <div className="text-center py-8">
                <HiOutlineMail className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No communications yet</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => onNavigate('new-communication')}>
                  Create First Communication
                </Button>
              </div>
            ) : (
              <ScrollArea className="h-[240px]">
                <div className="space-y-3">
                  {displayComms.slice(0, 5).map((comm) => (
                    <div key={comm.id} className="p-3 rounded-lg bg-secondary/50 hover:bg-secondary/80 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground truncate">{comm.customerName}</p>
                          <p className="text-xs text-muted-foreground truncate">{comm.subject}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${getTypeColor(comm.type)}`}>
                            {comm.type}
                          </span>
                          <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${getStatusColor(comm.status)}`}>
                            {comm.status}
                          </span>
                        </div>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-1">{comm.dateSent}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
