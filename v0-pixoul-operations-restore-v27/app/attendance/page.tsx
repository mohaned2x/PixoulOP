import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MainLayout } from "@/components/layout/main-layout"
import type { Profile } from "@/lib/types"
import { AttendanceCard } from "@/components/attendance/attendance-card"
import { ClockInForm } from "@/components/attendance/clock-in-form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, Users, Calendar, TrendingUp } from "lucide-react"
import { format } from "date-fns"
import { AttendanceDaySheet } from "@/components/attendance/attendance-day-sheet"
import { BackLink } from "@/components/navigation/back-link"

export default async function AttendancePage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  const { data: attendanceRecords } = await supabase
    .from("attendance")
    .select(`
      *,
      user:profiles(full_name, email)
    `)
    .order("clock_in", { ascending: false })
    .limit(50)

  const { data: todayAttendance } = await supabase
    .from("attendance")
    .select(`
      *,
      user:profiles(full_name, email)
    `)
    .gte("clock_in", format(new Date(), "yyyy-MM-dd"))
    .order("clock_in", { ascending: false })

  const totalPresent = todayAttendance?.filter((record) => record.status === "present").length || 0
  const totalLate = todayAttendance?.filter((record) => record.status === "late").length || 0
  const totalAbsent = todayAttendance?.filter((record) => record.status === "absent").length || 0
  const totalOnBreak = todayAttendance?.filter((record) => record.status === "on_break").length || 0

  return (
    <MainLayout user={profile as Profile}>
      <div className="p-6">
        <BackLink />
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Attendance</h1>
          <p className="text-muted-foreground">Track time and attendance for your team.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Present Today</CardTitle>
              <Users className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{totalPresent}</div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Late</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{totalLate}</div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">On Break</CardTitle>
              <Calendar className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{totalOnBreak}</div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Absent</CardTitle>
              <TrendingUp className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{totalAbsent}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="today" className="space-y-6">
          <TabsList className="bg-muted">
            <TabsTrigger value="today">Today</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="clock-in">Clock In</TabsTrigger>
          </TabsList>

          <TabsContent value="today" className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <Input
                placeholder="Search employees..."
                className="bg-background border-border text-foreground max-w-sm"
              />
              <Select>
                <SelectTrigger className="bg-background border-border text-foreground w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="present">Present</SelectItem>
                  <SelectItem value="late">Late</SelectItem>
                  <SelectItem value="absent">Absent</SelectItem>
                  <SelectItem value="on_break">On Break</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {todayAttendance?.map((record) => (
                <AttendanceCard key={record.id} record={record} />
              ))}
            </div>
            <AttendanceDaySheet
              currentUser={profile as Profile}
              today={format(new Date(), "yyyy-MM-dd")}
              access={{ owner_id: (profile as any)?.id, shared_users: [], shared_roles: [] }}
            />

            {!todayAttendance?.length && (
              <div className="text-center py-12">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No attendance records today</h3>
                <p className="text-muted-foreground">Attendance records will appear here once employees clock in.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <Input
                placeholder="Search employees..."
                className="bg-background border-border text-foreground max-w-sm"
              />
              <Input type="date" className="bg-background border-border text-foreground w-[180px]" />
              <Select>
                <SelectTrigger className="bg-background border-border text-foreground w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="present">Present</SelectItem>
                  <SelectItem value="late">Late</SelectItem>
                  <SelectItem value="absent">Absent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {attendanceRecords?.map((record) => (
                <AttendanceCard key={record.id} record={record} />
              ))}
            </div>

            {!attendanceRecords?.length && (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No attendance history</h3>
                <p className="text-muted-foreground">Historical attendance records will appear here.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="clock-in" className="space-y-6">
            <div className="max-w-md mx-auto">
              <ClockInForm
                onClockIn={(data) => {
                  console.log("[v0] Clock in data:", data)
                }}
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}
