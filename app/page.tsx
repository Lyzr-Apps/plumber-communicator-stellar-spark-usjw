'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  HiOutlineHome, HiOutlinePlusCircle, HiOutlineClipboardList,
  HiOutlineCalendar, HiOutlineCog, HiOutlineMail,
  HiOutlineMenu, HiOutlineX
} from 'react-icons/hi'

import DashboardSection from './sections/DashboardSection'
import NewCommunicationSection from './sections/NewCommunicationSection'
import ReviewSection from './sections/ReviewSection'
import HistorySection from './sections/HistorySection'
import CalendarSettingsSection from './sections/CalendarSettingsSection'

import type { CommunicationRecord, AppointmentRecord } from './sections/DashboardSection'
import type { DraftData } from './sections/NewCommunicationSection'

const THEME_VARS = {
  '--background': '160 35% 96%',
  '--foreground': '160 35% 8%',
  '--card': '160 30% 99%',
  '--card-foreground': '160 35% 8%',
  '--popover': '160 30% 99%',
  '--popover-foreground': '160 35% 8%',
  '--primary': '160 85% 35%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '160 30% 93%',
  '--secondary-foreground': '160 35% 12%',
  '--accent': '45 95% 50%',
  '--accent-foreground': '160 35% 8%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 100%',
  '--muted': '160 25% 90%',
  '--muted-foreground': '160 25% 40%',
  '--border': '160 28% 88%',
  '--input': '160 25% 85%',
  '--ring': '160 85% 35%',
  '--radius': '0.875rem',
} as React.CSSProperties

const AGENTS = [
  { id: '69a36ead3dad68d04a05e756', name: 'Communication Coordinator', role: 'Orchestrates drafting and scheduling' },
  { id: '69a36ec529fc9c9afefea962', name: 'Email Sender', role: 'Sends emails via Gmail' },
  { id: '69a36ec53b5e8b913b82c648', name: 'Reminder Agent', role: 'Automated follow-up reminders' },
  { id: '69a36e8bce2839b4041a40e4', name: 'Email Drafter', role: 'Crafts professional email content' },
  { id: '69a36e9bc46cc1fb2b57043a', name: 'Appointment Scheduler', role: 'Manages calendar events' },
]

type Section = 'dashboard' | 'new-communication' | 'review' | 'history' | 'calendar' | 'settings'

const NAV_ITEMS: { id: Section; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <HiOutlineHome className="h-5 w-5" /> },
  { id: 'new-communication', label: 'New Communication', icon: <HiOutlinePlusCircle className="h-5 w-5" /> },
  { id: 'history', label: 'History', icon: <HiOutlineClipboardList className="h-5 w-5" /> },
  { id: 'calendar', label: 'Calendar', icon: <HiOutlineCalendar className="h-5 w-5" /> },
  { id: 'settings', label: 'Settings', icon: <HiOutlineCog className="h-5 w-5" /> },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [activeSection, setActiveSection] = useState<Section>('dashboard')
  const [showSample, setShowSample] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const [communications, setCommunications] = useState<CommunicationRecord[]>([])
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([])
  const [currentDraft, setCurrentDraft] = useState<DraftData | null>(null)

  const handleCallAgent = useCallback(async (message: string, agentId: string) => {
    setActiveAgentId(agentId)
    try {
      const result = await callAIAgent(message, agentId)
      return result
    } finally {
      setActiveAgentId(null)
    }
  }, [])

  const handleDraftGenerated = useCallback((draft: DraftData) => {
    setCurrentDraft(draft)
    setActiveSection('review')
  }, [])

  const handleSendSuccess = useCallback((comm: CommunicationRecord, appt?: AppointmentRecord) => {
    setCommunications(prev => [comm, ...prev])
    if (appt) {
      setAppointments(prev => [appt, ...prev])
    }
    setCurrentDraft(null)
  }, [])

  const handleNavigate = useCallback((section: string) => {
    setActiveSection(section as Section)
    setSidebarOpen(false)
  }, [])

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardSection communications={communications} appointments={appointments} onNavigate={handleNavigate} showSample={showSample} />
      case 'new-communication':
        return <NewCommunicationSection onDraftGenerated={handleDraftGenerated} callAgent={handleCallAgent} loading={loading} setLoading={setLoading} showSample={showSample} />
      case 'review':
        return <ReviewSection draft={currentDraft} callAgent={handleCallAgent} onSendSuccess={handleSendSuccess} onCancel={() => setActiveSection('new-communication')} loading={loading} setLoading={setLoading} />
      case 'history':
        return <HistorySection communications={communications} showSample={showSample} />
      case 'calendar':
        return <CalendarSettingsSection mode="calendar" appointments={appointments} showSample={showSample} />
      case 'settings':
        return <CalendarSettingsSection mode="settings" appointments={appointments} showSample={showSample} />
      default:
        return <DashboardSection communications={communications} appointments={appointments} onNavigate={handleNavigate} showSample={showSample} />
    }
  }

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans">
        <div className="flex h-screen overflow-hidden">

          {sidebarOpen && (
            <div className="fixed inset-0 bg-black/30 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
          )}

          <aside className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-card border-r border-border flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
            <div className="p-5 border-b border-border">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <HiOutlineMail className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-base font-bold text-foreground">PlumbComm</h1>
                  <p className="text-[10px] text-muted-foreground">Customer Communications</p>
                </div>
              </div>
            </div>

            <nav className="flex-1 p-3">
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${activeSection === item.id ? 'bg-primary text-primary-foreground shadow-sm' : 'text-foreground hover:bg-secondary'}`}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                ))}
              </div>
            </nav>

            <div className="p-4 border-t border-border">
              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-2">Agents</p>
              <ScrollArea className="h-[120px]">
                <div className="space-y-1.5">
                  {AGENTS.map((agent) => (
                    <div key={agent.id} className="flex items-center gap-2 px-2 py-1">
                      <span className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-emerald-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-foreground truncate">{agent.name}</p>
                        <p className="text-[9px] text-muted-foreground truncate">{agent.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </aside>

          <main className="flex-1 flex flex-col min-w-0">
            <header className="h-14 border-b border-border bg-card/80 backdrop-blur-sm flex items-center justify-between px-4 md:px-6 flex-shrink-0">
              <div className="flex items-center gap-3">
                <button className="md:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
                  {sidebarOpen ? <HiOutlineX className="h-5 w-5" /> : <HiOutlineMenu className="h-5 w-5" />}
                </button>
                <h2 className="text-sm font-semibold text-foreground capitalize">
                  {activeSection === 'new-communication' ? 'New Communication' : activeSection}
                </h2>
                {activeAgentId && (
                  <Badge variant="outline" className="text-[10px] animate-pulse bg-emerald-50 text-emerald-700 border-emerald-200">
                    Agent Processing...
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch id="sample-toggle" checked={showSample} onCheckedChange={setShowSample} />
              </div>
            </header>

            <div className="flex-1 overflow-y-auto">
              <div className="p-4 md:p-6 lg:p-8 max-w-5xl mx-auto">
                {renderSection()}
              </div>
            </div>
          </main>

        </div>
      </div>
    </ErrorBoundary>
  )
}
