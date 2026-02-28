'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  HiOutlineCalendar, HiOutlineChevronLeft, HiOutlineChevronRight,
  HiOutlineClock, HiOutlineRefresh, HiOutlinePlay, HiOutlinePause,
  HiOutlineCog, HiOutlineBell, HiOutlineOfficeBuilding
} from 'react-icons/hi'
import {
  listSchedules, getScheduleLogs, pauseSchedule, resumeSchedule,
  triggerScheduleNow, cronToHuman
} from '@/lib/scheduler'
import type { Schedule, ExecutionLog } from '@/lib/scheduler'
import type { AppointmentRecord } from './DashboardSection'

const REMINDER_SCHEDULE_ID = '69a36ecd25d4d77f732f6144'

interface CalendarSettingsSectionProps {
  mode: 'calendar' | 'settings'
  appointments: AppointmentRecord[]
  showSample: boolean
}

const SAMPLE_APPTS: AppointmentRecord[] = [
  { id: '1', customerName: 'Mike Roberts', service: 'Pipe Repair', date: '2026-02-28', time: '10:00 AM', status: 'Confirmed' },
  { id: '2', customerName: 'Anna Lopez', service: 'Drain Cleaning', date: '2026-02-28', time: '2:00 PM', status: 'Confirmed' },
  { id: '3', customerName: 'James Park', service: 'Water Heater Inspection', date: '2026-03-01', time: '9:00 AM', status: 'Pending' },
  { id: '4', customerName: 'Sarah Johnson', service: 'Faucet Replacement', date: '2026-03-05', time: '10:00 AM', status: 'Pending' },
  { id: '5', customerName: 'David Kim', service: 'Emergency Leak Fix', date: '2026-03-12', time: '8:00 AM', status: 'Confirmed' },
]

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function CalendarView({ appointments, showSample }: { appointments: AppointmentRecord[]; showSample: boolean }) {
  const [currentYear, setCurrentYear] = useState(2026)
  const [currentMonth, setCurrentMonth] = useState(1) // Feb = 1
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const displayAppts = showSample ? SAMPLE_APPTS : appointments
  const daysInMonth = getDaysInMonth(currentYear, currentMonth)
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth)

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1) }
    else setCurrentMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1) }
    else setCurrentMonth(m => m + 1)
  }

  const getDateStr = (day: number) => {
    const m = String(currentMonth + 1).padStart(2, '0')
    const d = String(day).padStart(2, '0')
    return `${currentYear}-${m}-${d}`
  }

  const getApptsForDate = (dateStr: string) => displayAppts.filter(a => a.date === dateStr)

  const selectedAppts = selectedDate ? getApptsForDate(selectedDate) : []

  return (
    <div className="space-y-6">
      <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={prevMonth}>
              <HiOutlineChevronLeft className="h-4 w-4" />
            </Button>
            <CardTitle className="text-base font-semibold">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={nextMonth}>
              <HiOutlineChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1">
            {DAY_NAMES.map(d => (
              <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
            ))}
            {Array.from({ length: firstDay }, (_, i) => (
              <div key={`empty-${i}`} className="h-12" />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1
              const dateStr = getDateStr(day)
              const dayAppts = getApptsForDate(dateStr)
              const isSelected = selectedDate === dateStr
              const hasAppts = dayAppts.length > 0
              return (
                <button
                  key={day}
                  onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                  className={`h-12 rounded-lg text-sm relative transition-all flex flex-col items-center justify-center ${isSelected ? 'bg-primary text-primary-foreground shadow-sm' : hasAppts ? 'bg-emerald-50 hover:bg-emerald-100 text-foreground' : 'hover:bg-secondary text-foreground'}`}
                >
                  {day}
                  {hasAppts && (
                    <div className={`flex gap-0.5 mt-0.5 ${isSelected ? '' : ''}`}>
                      {dayAppts.slice(0, 3).map((_, idx) => (
                        <div key={idx} className={`h-1 w-1 rounded-full ${isSelected ? 'bg-primary-foreground' : 'bg-primary'}`} />
                      ))}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {selectedDate && (
        <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Appointments for {selectedDate}</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedAppts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No appointments on this date</p>
            ) : (
              <div className="space-y-3">
                {selectedAppts.map(appt => (
                  <div key={appt.id} className="p-3 rounded-lg bg-secondary/50">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">{appt.customerName}</p>
                        <p className="text-xs text-muted-foreground">{appt.service}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-medium">{appt.time}</p>
                        <span className={`inline-block mt-1 px-2 py-0.5 text-[10px] font-medium rounded-full ${appt.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                          {appt.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function SettingsView() {
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [logs, setLogs] = useState<ExecutionLog[]>([])
  const [scheduleLoading, setScheduleLoading] = useState(true)
  const [logsLoading, setLogsLoading] = useState(false)
  const [toggling, setToggling] = useState(false)
  const [triggering, setTriggering] = useState(false)
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [scheduleId, setScheduleId] = useState(REMINDER_SCHEDULE_ID)

  const [notifyEmail, setNotifyEmail] = useState(true)
  const [notifySms, setNotifySms] = useState(false)
  const [businessName, setBusinessName] = useState('PlumbComm Plumbing Services')
  const [businessPhone, setBusinessPhone] = useState('(555) 987-6543')

  const loadSchedules = async () => {
    setScheduleLoading(true)
    try {
      const result = await listSchedules()
      if (result.success && Array.isArray(result.schedules)) {
        setSchedules(result.schedules)
        const found = result.schedules.find(s => s.id === scheduleId)
        if (found) setSchedule(found)
        else if (result.schedules.length > 0) {
          setSchedule(result.schedules[0])
          setScheduleId(result.schedules[0].id)
        }
      }
    } catch { /* ignore */ }
    setScheduleLoading(false)
  }

  const loadLogs = async () => {
    if (!scheduleId) return
    setLogsLoading(true)
    try {
      const result = await getScheduleLogs(scheduleId, { limit: 10 })
      if (result.success && Array.isArray(result.executions)) {
        setLogs(result.executions)
      }
    } catch { /* ignore */ }
    setLogsLoading(false)
  }

  useEffect(() => {
    loadSchedules()
  }, [])

  useEffect(() => {
    if (scheduleId) loadLogs()
  }, [scheduleId])

  const handleToggle = async () => {
    if (!schedule) return
    setToggling(true)
    setStatusMsg(null)
    try {
      if (schedule.is_active) {
        await pauseSchedule(scheduleId)
      } else {
        await resumeSchedule(scheduleId)
      }
      await loadSchedules()
      setStatusMsg({ type: 'success', text: schedule.is_active ? 'Schedule paused successfully' : 'Schedule activated successfully' })
    } catch {
      setStatusMsg({ type: 'error', text: 'Failed to toggle schedule' })
    }
    setToggling(false)
  }

  const handleTriggerNow = async () => {
    if (!scheduleId) return
    setTriggering(true)
    setStatusMsg(null)
    try {
      const result = await triggerScheduleNow(scheduleId)
      if (result.success) {
        setStatusMsg({ type: 'success', text: 'Reminder triggered successfully! Check logs for results.' })
        setTimeout(() => loadLogs(), 5000)
      } else {
        setStatusMsg({ type: 'error', text: result.error ?? 'Failed to trigger reminder' })
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Failed to trigger reminder' })
    }
    setTriggering(false)
  }

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div className={`p-3 rounded-lg text-sm ${statusMsg.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
          {statusMsg.text}
        </div>
      )}

      <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <HiOutlineClock className="h-4 w-4 text-primary" />
            Reminder Schedule
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {scheduleLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                <div>
                  <p className="text-sm font-medium text-foreground">Automatic Reminders</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {schedule?.cron_expression ? cronToHuman(schedule.cron_expression) : 'Daily at 8:00 AM'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Timezone: {schedule?.timezone ?? 'America/New_York'}
                  </p>
                  {schedule?.next_run_time && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Next run: {schedule.next_run_time}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${schedule?.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {schedule?.is_active ? 'Active' : 'Paused'}
                  </span>
                  <Switch
                    checked={schedule?.is_active ?? false}
                    onCheckedChange={handleToggle}
                    disabled={toggling}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleTriggerNow} disabled={triggering} className="flex-1">
                  {triggering ? (
                    <><HiOutlineRefresh className="mr-1 h-3 w-3 animate-spin" /> Running...</>
                  ) : (
                    <><HiOutlinePlay className="mr-1 h-3 w-3" /> Trigger Now</>
                  )}
                </Button>
                <Button variant="outline" size="sm" onClick={() => { loadSchedules(); loadLogs() }} className="flex-1">
                  <HiOutlineRefresh className="mr-1 h-3 w-3" /> Refresh
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <HiOutlineRefresh className="h-4 w-4 text-primary" />
            Run History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {logsLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : logs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No execution logs yet</p>
          ) : (
            <ScrollArea className="h-[200px]">
              <div className="space-y-2">
                {logs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-2 rounded-md bg-secondary/30 text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${log.success ? 'bg-emerald-500' : 'bg-red-500'}`} />
                      <span className="text-muted-foreground">{log.executed_at ? new Date(log.executed_at).toLocaleString() : 'Unknown'}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${log.success ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {log.success ? 'Success' : 'Failed'}
                    </span>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Separator />

      <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <HiOutlineBell className="h-4 w-4 text-primary" />
            Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Email Notifications</p>
              <p className="text-xs text-muted-foreground">Receive email alerts for new communications</p>
            </div>
            <Switch checked={notifyEmail} onCheckedChange={setNotifyEmail} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">SMS Notifications</p>
              <p className="text-xs text-muted-foreground">Receive SMS alerts for urgent items</p>
            </div>
            <Switch checked={notifySms} onCheckedChange={setNotifySms} />
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <HiOutlineOfficeBuilding className="h-4 w-4 text-primary" />
            Business Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label htmlFor="biz-name">Business Name</Label>
            <Input id="biz-name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="biz-phone">Business Phone</Label>
            <Input id="biz-phone" value={businessPhone} onChange={(e) => setBusinessPhone(e.target.value)} />
          </div>
          <Button variant="outline" size="sm" className="mt-2">Save Changes</Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default function CalendarSettingsSection({ mode, appointments, showSample }: CalendarSettingsSectionProps) {
  if (mode === 'settings') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-sans">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage schedules, notifications, and business profile</p>
        </div>
        <SettingsView />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground font-sans">Calendar</h1>
        <p className="text-sm text-muted-foreground mt-1">View and manage your appointments</p>
      </div>
      <CalendarView appointments={appointments} showSample={showSample} />
    </div>
  )
}
