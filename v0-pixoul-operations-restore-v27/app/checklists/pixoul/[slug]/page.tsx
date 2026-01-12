"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Trash2, Plus as PlusIcon, CheckSquare, Square } from "lucide-react"
import type { Profile } from "@/lib/types"

type Slug =
  | "daily-opening-parashift"
  | "daily-closing-parashift"
  | "weekly-maintenance-parashift"
  | "monthly-maintenance-parashift"
  | "maintenance-issue-logbook-parashift"
  | "daily-handover-logbook-parashift"

const TITLES: Record<Slug, string> = {
  "daily-opening-parashift": "Daily Opening Checklist – Parashift",
  "daily-closing-parashift": "Daily Closing Checklist – Parashift",
  "weekly-maintenance-parashift": "Weekly Maintenance Checklist – Parashift",
  "monthly-maintenance-parashift": "Monthly Maintenance Checklist – Parashift",
  "maintenance-issue-logbook-parashift": "Maintenance Issue Logbook – Parashift",
  "daily-handover-logbook-parashift": "Daily Handover Logbook – Parashift",
}

export default function PixoulChecklistPage({ params }: { params: { slug: Slug } }) {
  const slug = params.slug
  const title = TITLES[slug]
  const router = useRouter()
  const [profile, setProfile] = React.useState<Profile | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [printReady, setPrintReady] = React.useState(false)
  const printRef = React.useRef<HTMLDivElement>(null)
  const today = new Date()
  const todayDayIndex = today.getDate() - 1
  const [selectedDay, setSelectedDay] = React.useState<number>(Math.min(Math.max(todayDayIndex, 0), 30))
  const [selectedWeekDay, setSelectedWeekDay] = React.useState<number>(0)
  const [selectedMonthIndex, setSelectedMonthIndex] = React.useState<number>(today.getMonth())
  const [dense, setDense] = React.useState<boolean>(true)

  // Shared header fields
  const [branchLocation, setBranchLocation] = React.useState("PIXoul Gaming, Abu Dhabi, UAE")
  const [monthYear, setMonthYear] = React.useState("")
  const [year, setYear] = React.useState<string>(new Date().getFullYear().toString())
  const [machineId, setMachineId] = React.useState("")
  const [operatorName, setOperatorName] = React.useState("")
  const [operatorSignature, setOperatorSignature] = React.useState("")

  React.useEffect(() => {
    ;(async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push("/auth/login")
        return
      }
      const { data: prof } = await supabase.from("profiles").select("*").eq("id", user.id).single()
      setProfile(prof as any)
    })()
  }, [router])

  // Table state per template
  const [openingRows] = React.useState<string[]>([
    "Turn on the main power supply.",
    "Turn on the tablet.",
    "Check handover log for updates.",
    "UNIT 1 – Power on simulator per Operator’s Guide.",
    "UNIT 1 – Launch the game; verify headset audio.",
    "UNIT 1 – Check LED lights operational.",
    "UNIT 1 – Emergency Stop Button operational.",
    "UNIT 2 – Power on simulator per Operator’s Guide.",
    "UNIT 2 – Launch the game; verify headset audio.",
    "UNIT 2 – Check LED lights operational.",
    "UNIT 2 – Emergency Stop Button operational.",
    "Check theming lights and signage.",
    "Record errors/abnormalities in malfunction log.",
  ])
  const [openingChecks, setOpeningChecks] = React.useState<Record<number, Record<number, boolean>>>(() => ({}))

  const [closingRows] = React.useState<string[]>([
    "UNIT 1 – Turn off simulator as per Operator’s Guide.",
    "UNIT 1 – Switch off all monitors and displays.",
    "UNIT 2 – Turn off simulator as per Operator’s Guide.",
    "UNIT 2 – Switch off all monitors and displays.",
    "Switch off the main power supply.",
    "Plug all gadgets on chargers.",
    "Inform head office for lost-and-found.",
    "Replenish consumables/collaterals.",
    "Log and hand over notes to next shift.",
    "Send necessary reports.",
    "Clean game area, counters and floors.",
    "Close booth/doors and place DO NOT ENTER signage.",
  ])
  const [closingChecks, setClosingChecks] = React.useState<Record<number, Record<number, boolean>>>(() => ({}))

  const [weeklyActivities] = React.useState<string[]>([
    "Tightening screws – entire platform.",
    "LED lights – all simulator LEDs operational.",
    "Headsets/controllers paired and responding.",
    "HDMI mirror screen speakers functioning.",
    "Blow out dust from electromechanical unit.",
    "Integrity of load-bearing/suspended structures.",
    "Check moisture on motorized components/wires.",
    "Check clamps and connections condition.",
    "Cooling fans operational; air outlets unblocked.",
    "Lubricate joints (per guide).",
    "Emergency Stop Button operational.",
  ])
  const [weeklyChecks, setWeeklyChecks] = React.useState<Record<number, Record<number, boolean>>>(() => ({}))

  const [monthlyActivities] = React.useState<string[]>([
    "Check differential/mechanical protections.",
    "Inspect for tears/abrasions; replace parts if needed.",
    "Verify positioning/external condition; adjust.",
    "Spray metallic components with anti-rust.",
    "Lubricate gears, joints and components.",
    "Check geared motor oil level.",
    "Inspect rubber seals; replace if necessary.",
  ])
  const [monthlyChecks, setMonthlyChecks] = React.useState<Record<number, Record<number, boolean>>>(() => ({}))

  const [issueRows, setIssueRows] = React.useState<Array<{ date: string; time: string; machineId: string; issue: string; action: string; status: string; fixedBy: string; sign: string }>>([
    { date: "", time: "", machineId: "", issue: "", action: "", status: "", fixedBy: "", sign: "" },
  ])

  const [handoverRows, setHandoverRows] = React.useState<Array<{ date: number; technician: string; operator: string; units: boolean[]; comments: string }>>(
    Array.from({ length: 31 }, (_, i) => ({ date: i + 1, technician: "", operator: "", units: [false, false, false, false], comments: "" }))
  )

  function setGridCheck(setter: any, rowIndex: number, colIndex: number) {
    setter((prev: any) => ({
      ...prev,
      [rowIndex]: { ...(prev[rowIndex] || {}), [colIndex]: !(prev?.[rowIndex]?.[colIndex] || false) },
    }))
  }

  function setColumnForAllRows(setter: any, colIndex: number, value: boolean) {
    setter((prev: any) => {
      const next: any = { ...prev }
      const rows =
        slug === "daily-opening-parashift" ? openingRows.length :
        slug === "daily-closing-parashift" ? closingRows.length :
        slug === "weekly-maintenance-parashift" ? weeklyActivities.length :
        slug === "monthly-maintenance-parashift" ? monthlyActivities.length : 0
      for (let r = 0; r < rows; r++) {
        next[r] = { ...(next[r] || {}), [colIndex]: value }
      }
      return next
    })
  }

  async function upsertFormId(name: string, schema: any) {
    const supabase = createClient()
    const { data: existing } = await supabase.from("forms").select("id").eq("name", name).maybeSingle()
    if (existing?.id) return existing.id as string
    const { data: inserted, error } = await supabase
      .from("forms")
      .insert([{ name, description: schema.description || name, category: "Pixoul Parashift", fields: schema, is_active: true }])
      .select("id")
      .single()
    if (error) throw error
    return inserted!.id as string
  }

  async function handleSave() {
    if (!profile) return
    setSaving(true)
    try {
      const schema = { version: 1, slug, title, branchLocation, monthYear, year, machineId }
      const formId = await upsertFormId(title, schema)
      const data: any = {
        header: { branchLocation, monthYear, year, machineId, operatorName, operatorSignature },
      }
      if (slug === "daily-opening-parashift") data.grid = openingChecks
      if (slug === "daily-closing-parashift") data.grid = closingChecks
      if (slug === "weekly-maintenance-parashift") data.grid = weeklyChecks
      if (slug === "monthly-maintenance-parashift") data.grid = monthlyChecks
      if (slug === "maintenance-issue-logbook-parashift") data.rows = issueRows
      if (slug === "daily-handover-logbook-parashift") data.rows = handoverRows

      const supabase = createClient()
      const { error } = await supabase.from("form_submissions").insert([
        { form_id: formId, submitted_by: (profile as any)?.id, data },
      ])
      if (error) throw error
      setPrintReady(true)
      alert("Saved.")
    } catch (e) {
      console.error(e)
      alert("Failed to save.")
    } finally {
      setSaving(false)
    }
  }

  function handleReset() {
    setOpeningChecks({})
    setClosingChecks({})
    setWeeklyChecks({})
    setMonthlyChecks({})
    setIssueRows([{ date: "", time: "", machineId: "", issue: "", action: "", status: "", fixedBy: "", sign: "" }])
    setHandoverRows(Array.from({ length: 31 }, (_, i) => ({ date: i + 1, technician: "", operator: "", units: [false, false, false, false], comments: "" })))
  }

  function downloadPdf() {
    const markup = printRef.current?.innerHTML || ""
    const w = window.open("", "_blank")
    if (!w) return
    w.document.write(`<!doctype html><html><head><meta charset='utf-8'><title>${title}</title>
      <style>
        body { font-family: Arial, sans-serif; color: #0A0A0A; }
        h1 { text-align:center; margin: 0 0 12px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #c9ced6; padding: 6px; }
        thead th { background: #eaf6fb; }
        .meta { margin-bottom: 8px; font-size: 12px; }
        .logo { display:flex; align-items:center; justify-content:space-between; margin-bottom: 8px; }
      </style></head><body>`)
    w.document.write(markup)
    w.document.write("</body></html>")
    w.document.close()
    w.focus()
    w.print()
  }

  function DaysHeader() {
    return (
      <tr>
        <th className="sticky left-0 z-10 bg-secondary/60 backdrop-blur text-xs tracking-wide uppercase text-foreground border border-border px-3 py-2 text-left">Date</th>
        {Array.from({ length: 31 }, (_, i) => (
          <th
            key={i + 1}
            className="text-center text-xs font-medium border border-border px-2 py-2 whitespace-nowrap"
          >
            {i + 1}
          </th>
        ))}
      </tr>
    )
  }

  function cleanText(s: string) {
    return s
      .replace(/Operator�?Ts/g, "Operator's")
      .replace(/�?"/g, ' –')
      .replace(/�?/g, '–')
      .replace(/�/g, '–')
  }

  const safeTitle = cleanText(title)

  return (
    <MainLayout user={profile as any}>
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <Link href=" /checklists\ className=\text-sm text-muted-foreground hover:underline\>? Back to Checklists</Link>
        <Card className="pixoul-glow">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-col gap-2 w-full">
              <CardTitle className="heading text-2xl">{title}</CardTitle>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <div className="rounded-md border px-2 py-1 bg-secondary/30">Tip: On mobile, choose a day/month and toggle rows.</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={()=>setDense(d=>!d)}>{dense ? "Comfortable" : "Compact"}</Button>
              <Button variant="outline" onClick={handleReset}>Clear</Button>
              <Button variant="outline" onClick={downloadPdf} disabled={!printReady}>Download as PDF</Button>
              <Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Meta fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {slug.includes("daily-") && (
                <>
                  <div>
                    <div className="text-xs text-muted-foreground">Branch Location</div>
                    <input className="w-full bg-background border border-border rounded-md px-3 py-2" value={branchLocation} onChange={e=>setBranchLocation(e.target.value)} />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Month & Year</div>
                    <input className="w-full bg-background border border-border rounded-md px-3 py-2" value={monthYear} onChange={e=>setMonthYear(e.target.value)} />
                  </div>
                </>
              )}
              {slug.includes("maintenance") && (
                <>
                  <div>
                    <div className="text-xs text-muted-foreground">Year</div>
                    <input className="w-full bg-background border border-border rounded-md px-3 py-2" value={year} onChange={e=>setYear(e.target.value)} />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Machine ID</div>
                    <input className="w-full bg-background border border-border rounded-md px-3 py-2" value={machineId} onChange={e=>setMachineId(e.target.value)} />
                  </div>
                </>
              )}
            </div>

            {/* Tables */}
            <div className="overflow-x-auto rounded-lg border border-border bg-card/70 backdrop-blur-sm" ref={printRef}>
              <div className="p-3 hidden print:block">
                <div className="logo"><img src="/pixoul-logo.svg" alt="Pixoul" height={18}/><span style={{fontSize:12}}>Generated: {new Date().toLocaleString()}</span></div>
                <h1>{safeTitle}</h1>
              </div>
              {slug === "maintenance-issue-logbook-parashift" && (
                <table className={`min-w-[1000px] w-full ${dense ? 'text-xs' : 'text-sm'} border-separate border-spacing-0`}>
                  <thead>
                    <tr>
                      <th className="border border-border bg-secondary/60 backdrop-blur px-3 py-2 text-left text-xs uppercase tracking-wide">Date</th>
                      <th className="border border-border bg-secondary/60 backdrop-blur px-3 py-2 text-left text-xs uppercase tracking-wide">Time (Start & End)</th>
                      <th className="border border-border bg-secondary/60 backdrop-blur px-3 py-2 text-left text-xs uppercase tracking-wide">Machine ID</th>
                      <th className="border border-border bg-secondary/60 backdrop-blur px-3 py-2 text-left text-xs uppercase tracking-wide">Issue</th>
                      <th className="border border-border bg-secondary/60 backdrop-blur px-3 py-2 text-left text-xs uppercase tracking-wide">Action Taken</th>
                      <th className="border border-border bg-secondary/60 backdrop-blur px-3 py-2 text-left text-xs uppercase tracking-wide">Status</th>
                      <th className="border border-border bg-secondary/60 backdrop-blur px-3 py-2 text-left text-xs uppercase tracking-wide">Fixed By</th>
                      <th className="border border-border bg-secondary/60 backdrop-blur px-3 py-2 text-left text-xs uppercase tracking-wide">Sign</th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr:nth-child(even)]:bg-secondary/20">
                    {issueRows.map((r, i) => (
                      <tr key={i}>
                        <td className="border border-border p-2"><input type="date" className="w-full bg-background border border-border rounded px-2 py-1" value={r.date} onChange={e=>setIssueRows(prev=>prev.map((x,idx)=>idx===i?{...x,date:e.target.value}:x))} /></td>
                        <td className="border border-border p-2"><input className="w-full bg-background border border-border rounded px-2 py-1" placeholder="HH:MM - HH:MM" value={r.time} onChange={e=>setIssueRows(prev=>prev.map((x,idx)=>idx===i?{...x,time:e.target.value}:x))} /></td>
                        <td className="border border-border p-2"><input className="w-full bg-background border border-border rounded px-2 py-1" value={r.machineId} onChange={e=>setIssueRows(prev=>prev.map((x,idx)=>idx===i?{...x,machineId:e.target.value}:x))} /></td>
                        <td className="border border-border p-2"><input className="w-full bg-background border border-border rounded px-2 py-1" value={r.issue} onChange={e=>setIssueRows(prev=>prev.map((x,idx)=>idx===i?{...x,issue:e.target.value}:x))} /></td>
                        <td className="border border-border p-2"><input className="w-full bg-background border border-border rounded px-2 py-1" value={r.action} onChange={e=>setIssueRows(prev=>prev.map((x,idx)=>idx===i?{...x,action:e.target.value}:x))} /></td>
                        <td className="border border-border p-2"><input className="w-full bg-background border border-border rounded px-2 py-1" value={r.status} onChange={e=>setIssueRows(prev=>prev.map((x,idx)=>idx===i?{...x,status:e.target.value}:x))} /></td>
                        <td className="border border-border p-2"><input className="w-full bg-background border border-border rounded px-2 py-1" value={r.fixedBy} onChange={e=>setIssueRows(prev=>prev.map((x,idx)=>idx===i?{...x,fixedBy:e.target.value}:x))} /></td>
                        <td className="border border-border p-2"><input className="w-full bg-background border border-border rounded px-2 py-1" value={r.sign} onChange={e=>setIssueRows(prev=>prev.map((x,idx)=>idx===i?{...x,sign:e.target.value}:x))} /></td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={8} className="p-2">
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" onClick={()=>setIssueRows(prev=>[...prev,{ date:"", time:"", machineId:"", issue:"", action:"", status:"", fixedBy:"", sign:"" }])}><PlusIcon className="w-4 h-4 mr-1"/>Add Row</Button>
                          {issueRows.length>1 && (<Button variant="outline" size="sm" onClick={()=>setIssueRows(prev=>prev.slice(0,-1))}><Trash2 className="w-4 h-4 mr-1"/>Remove Last</Button>)}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}

              {slug === "daily-handover-logbook-parashift" && (
                <table className={`min-w-[980px] w-full ${dense ? 'text-xs' : 'text-sm'}`}>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Technician</th>
                      <th>Game Operator</th>
                      <th>Unit 1</th>
                      <th>Unit 2</th>
                      <th>Unit 3</th>
                      <th>Unit 4</th>
                      <th>Comments</th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr:nth-child(even)]:bg-secondary/20">
                    {handoverRows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="text-center">{row.date}</td>
                        <td><input className="w-full bg-background border border-border rounded px-2 py-1" value={row.technician} onChange={e=>setHandoverRows(prev=>prev.map((x,i)=>i===idx?{...x,technician:e.target.value}:x))} /></td>
                        <td><input className="w-full bg-background border border-border rounded px-2 py-1" value={row.operator} onChange={e=>setHandoverRows(prev=>prev.map((x,i)=>i===idx?{...x,operator:e.target.value}:x))} /></td>
                        {row.units.map((u, j) => (
                          <td key={j} className="text-center"><input type="checkbox" checked={u} onChange={()=>setHandoverRows(prev=>prev.map((x,i)=>i===idx?{...x,units:x.units.map((v,k)=>k===j?!v:v)}:x))} /></td>
                        ))}
                        <td><input className="w-full bg-background border border-border rounded px-2 py-1" value={row.comments} onChange={e=>setHandoverRows(prev=>prev.map((x,i)=>i===idx?{...x,comments:e.target.value}:x))} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {slug === "daily-opening-parashift" && (
                <table className={`min-w-[1200px] w-full ${dense ? 'text-xs' : 'text-sm'}`}>
                  <thead>
                    <DaysHeader />
                  </thead>
                  <tbody>
                    {openingRows.map((row, rIndex) => (
                      <tr key={rIndex}>
                        <td className="sticky left-0 z-10 w-[420px] bg-secondary/50 backdrop-blur border border-border px-3 py-2 align-top">{cleanText(row)}</td>
                        {Array.from({ length: 31 }, (_, cIndex) => (
                          <td key={cIndex} className={`border border-border p-2 text-center align-middle ${cIndex === (new Date().getDate()-1) ? 'bg-primary/10' : ''}`}>
                            <input type="checkbox" className="w-4 h-4" checked={!!openingChecks?.[rIndex]?.[cIndex]} onChange={()=>setGridCheck(setOpeningChecks, rIndex, cIndex)} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {slug === "daily-closing-parashift" && (
                <table className={`min-w-[1200px] w-full ${dense ? 'text-xs' : 'text-sm'}`}>
                  <thead>
                    <DaysHeader />
                  </thead>
                  <tbody>
                    {closingRows.map((row, rIndex) => (
                      <tr key={rIndex}>
                        <td className="sticky left-0 z-10 w-[420px] bg-secondary/50 backdrop-blur border border-border px-3 py-2 align-top">{cleanText(row)}</td>
                        {Array.from({ length: 31 }, (_, cIndex) => (
                          <td key={cIndex} className={`border border-border p-2 text-center align-middle ${cIndex === (new Date().getDate()-1) ? 'bg-primary/10' : ''}`}>
                            <input type="checkbox" className="w-4 h-4" checked={!!closingChecks?.[rIndex]?.[cIndex]} onChange={()=>setGridCheck(setClosingChecks, rIndex, cIndex)} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {slug === "weekly-maintenance-parashift" && (
                <table className={`min-w-[900px] w-full ${dense ? 'text-xs' : 'text-sm'}`}>
                  <thead>
                    <tr>
                      <th className="sticky left-0 z-10 bg-secondary/60 backdrop-blur text-xs tracking-wide uppercase text-foreground border border-border px-3 py-2 text-left">Activity</th>
                      {Array.from({ length: 7 }, (_, i) => (<th key={i} className="text-center">Day {i + 1}</th>))}
                    </tr>
                  </thead>
                  <tbody>
                    {weeklyActivities.map((row, rIndex) => (
                      <tr key={rIndex}>
                        <td className="sticky left-0 z-10 w-[420px] bg-secondary/50 backdrop-blur border border-border px-3 py-2 align-top">{cleanText(row)}</td>
                        {Array.from({ length: 7 }, (_, cIndex) => (
                          <td key={cIndex} className="border border-border p-2 text-center align-middle"><input type="checkbox" className="w-4 h-4" checked={!!weeklyChecks?.[rIndex]?.[cIndex]} onChange={()=>setGridCheck(setWeeklyChecks, rIndex, cIndex)} /></td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {slug === "monthly-maintenance-parashift" && (
                <table className={`min-w-[1100px] w-full ${dense ? 'text-xs' : 'text-sm'}`}>
                  <thead>
                    <tr>
                      <th className="sticky left-0 z-10 bg-secondary/60 backdrop-blur text-xs tracking-wide uppercase text-foreground border border-border px-3 py-2 text-left">Activity</th>
                      {[
                        "January","February","March","April","May","June","July","August","September","October","November","December",
                      ].map((m) => (<th key={m} className="text-center">{m}</th>))}
                    </tr>
                  </thead>
                  <tbody>
                    {monthlyActivities.map((row, rIndex) => (
                      <tr key={rIndex}>
                        <td className="sticky left-0 z-10 w-[420px] bg-secondary/50 backdrop-blur border border-border px-3 py-2 align-top">{cleanText(row)}</td>
                        {Array.from({ length: 12 }, (_, cIndex) => (
                          <td key={cIndex} className="border border-border p-2 text-center align-middle"><input type="checkbox" className="w-4 h-4" checked={!!monthlyChecks?.[rIndex]?.[cIndex]} onChange={()=>setGridCheck(setMonthlyChecks, rIndex, cIndex)} /></td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <div className="text-xs text-muted-foreground">Operator&apos;s Name</div>
                <input className="w-full bg-background border border-border rounded-md px-3 py-2" value={operatorName} onChange={e=>setOperatorName(e.target.value)} />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Operator&apos;s Signature</div>
                <input className="w-full bg-background border border-border rounded-md px-3 py-2" value={operatorSignature} onChange={e=>setOperatorSignature(e.target.value)} />
              </div>
              <div className="text-sm text-muted-foreground flex items-end">Timestamp: {new Date().toLocaleString()}</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
