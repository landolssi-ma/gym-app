"use client"

import { Suspense, useState } from "react"

import { t } from "@workspace/i18n"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@workspace/ui/components/dialog"
import { CalendarDaysIcon, ChevronDownIcon, ChevronUpIcon, DumbbellIcon, PencilIcon, PlusIcon, Trash2Icon } from "@workspace/ui/components/icons"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Skeleton } from "@workspace/ui/components/skeleton"

import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog"
import { FeatureBoundary } from "@/components/feature-error"
import { useProgram, useProgramActions, usePrograms } from "@/features/sport"
import type { Program } from "@/features/sport"

const MUSCLE_GROUPS = ["Glutes", "Quadriceps", "Hamstrings", "Calves", "Back", "Chest", "Shoulders", "Biceps", "Triceps", "Abs", "Cardio"] as const
type MuscleGroup = typeof MUSCLE_GROUPS[number]

function ProgramForm({ initial, onSave, onCancel }: {
  initial?: { name: string; durationWeeks?: number | null }
  onSave: (data: { name: string; durationWeeks?: number }) => Promise<void>
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? "")
  const [weeks, setWeeks] = useState(initial?.durationWeeks?.toString() ?? "")
  const [pending, setPending] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setPending(true)
    await onSave({ name: name.trim(), durationWeeks: weeks ? parseInt(weeks, 10) : undefined })
    setPending(false)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label>{t("sport.programs.nameLabel")}</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>{t("sport.programs.durationLabel")}</Label>
        <Input type="number" min={1} max={52} value={weeks} onChange={(e) => setWeeks(e.target.value)} />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>{t("sport.programs.cancel")}</Button>
        <Button type="submit" disabled={pending || !name.trim()}>{t("sport.programs.save")}</Button>
      </DialogFooter>
    </form>
  )
}

type Day = { id: string; name: string; isRest: boolean; muscleGroups: string[]; position: number }

function DayRow({ programId, day, isFirst, isLast, onMove, onEdit }: {
  programId: string; day: Day; isFirst: boolean; isLast: boolean
  onMove: (dayId: string, dir: "up" | "down") => Promise<void>
  onEdit: () => void
}) {
  const actions = useProgramActions()
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-2">
      <div className="flex flex-col gap-0.5">
        <Button size="icon" variant="ghost" className="size-5" disabled={isFirst} onClick={() => onMove(day.id, "up")} aria-label={t("sport.programs.reorderUp")}>
          <ChevronUpIcon className="size-3" />
        </Button>
        <Button size="icon" variant="ghost" className="size-5" disabled={isLast} onClick={() => onMove(day.id, "down")} aria-label={t("sport.programs.reorderDown")}>
          <ChevronDownIcon className="size-3" />
        </Button>
      </div>
      <div className="min-w-0 flex-1">
        <span className="text-sm font-medium">{day.name}</span>
        <div className="mt-0.5 flex flex-wrap gap-1">
          {day.isRest
            ? <Badge variant="secondary" className="text-xs">{t("sport.programs.restDay")}</Badge>
            : day.muscleGroups.map((g) => <Badge key={g} variant="secondary" className="text-xs">{g}</Badge>)
          }
        </div>
      </div>
      <Button size="icon" variant="ghost" className="size-7 shrink-0" onClick={onEdit} aria-label={t("sport.programs.editDay")}>
        <PencilIcon className="size-3.5" />
      </Button>
      <Button size="icon" variant="ghost" className="size-7 shrink-0" onClick={() => actions.removeDay.mutate({ id: programId, dayId: day.id })} aria-label={t("sport.programs.removeDay")}>
        <Trash2Icon className="size-3.5" />
      </Button>
    </div>
  )
}

function DayEditRow({ programId, day, onDone }: { programId: string; day: Day; onDone: () => void }) {
  const actions = useProgramActions()
  const [name, setName] = useState(day.name)
  const [isRest, setIsRest] = useState(day.isRest)
  const [selectedGroups, setSelectedGroups] = useState<string[]>(day.muscleGroups)
  const [pending, setPending] = useState(false)

  const toggleGroup = (g: string) =>
    setSelectedGroups((prev) => prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g])

  async function save() {
    if (!name.trim()) return
    setPending(true)
    await actions.updateDay.mutateAsync({
      id: programId, dayId: day.id,
      name: name.trim(), isRest,
      muscleGroups: (isRest ? [] : selectedGroups) as MuscleGroup[],
    })
    setPending(false)
    onDone()
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-primary/40 bg-muted/40 px-3 py-3">
      <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isRest} onChange={(e) => setIsRest(e.target.checked)} />
        {t("sport.programs.restDay")}
      </label>
      {!isRest && (
        <div className="flex flex-wrap gap-1.5">
          {MUSCLE_GROUPS.map((g) => (
            <button key={g} type="button" onClick={() => toggleGroup(g)}
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${selectedGroups.includes(g) ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/50"}`}>
              {g}
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <Button size="sm" onClick={save} disabled={pending || !name.trim()}>{t("sport.programs.saveDay")}</Button>
        <Button size="sm" variant="ghost" onClick={onDone}>{t("sport.programs.cancel")}</Button>
      </div>
    </div>
  )
}

function ScheduleDialogContent({ programId }: { programId: string }) {
  const { data } = useProgram(programId)
  const actions = useProgramActions()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [dayName, setDayName] = useState("")
  const [isRest, setIsRest] = useState(false)
  const [selectedGroups, setSelectedGroups] = useState<string[]>([])

  const days: Day[] = [...((data as { days?: Day[] }).days ?? [])].sort((a, b) => a.position - b.position)

  async function moveDay(dayId: string, dir: "up" | "down") {
    const idx = days.findIndex((d) => d.id === dayId)
    const swapIdx = dir === "up" ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= days.length) return
    const a = days[idx]!
    const b = days[swapIdx]!
    await Promise.all([
      actions.updateDay.mutateAsync({ id: programId, dayId: a.id, position: b.position }),
      actions.updateDay.mutateAsync({ id: programId, dayId: b.id, position: a.position }),
    ])
  }

  async function addDay() {
    if (!dayName.trim()) return
    await actions.addDay.mutateAsync({
      id: programId, name: dayName.trim(), isRest,
      muscleGroups: (isRest ? [] : selectedGroups) as MuscleGroup[],
      position: days.length,
    })
    setDayName("")
    setIsRest(false)
    setSelectedGroups([])
  }

  const toggleGroup = (g: string) =>
    setSelectedGroups((prev) => prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g])

  return (
    <div className="flex flex-col gap-3 max-h-drawer overflow-y-auto pr-1">
      {!days.length && (
        <p className="py-4 text-center text-sm text-muted-foreground">{t("sport.programs.noDays")}</p>
      )}
      {days.map((day, idx) =>
        editingId === day.id
          ? <DayEditRow key={day.id} programId={programId} day={day} onDone={() => setEditingId(null)} />
          : <DayRow key={day.id} programId={programId} day={day} isFirst={idx === 0} isLast={idx === days.length - 1} onMove={moveDay} onEdit={() => setEditingId(day.id)} />
      )}
      <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border p-3">
        <Input placeholder={t("sport.programs.dayName")} value={dayName} onChange={(e) => setDayName(e.target.value)} maxLength={60} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={isRest} onChange={(e) => setIsRest(e.target.checked)} />
          {t("sport.programs.restDay")}
        </label>
        {!isRest && (
          <div className="flex flex-wrap gap-1.5">
            {MUSCLE_GROUPS.map((g) => (
              <button key={g} type="button" onClick={() => toggleGroup(g)}
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${selectedGroups.includes(g) ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/50"}`}>
                {g}
              </button>
            ))}
          </div>
        )}
        <Button size="sm" onClick={addDay} disabled={!dayName.trim()}>{t("sport.programs.addDay")}</Button>
      </div>
    </div>
  )
}

function ProgramCard({ program }: { program: Program }) {
  const actions = useProgramActions()
  const [editOpen, setEditOpen] = useState(false)
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const dayCount = (program as unknown as { dayCount?: number }).dayCount ?? 0

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div className="min-w-0">
          <CardTitle className="text-base truncate">{program.name}</CardTitle>
          {program.durationWeeks && (
            <p className="mt-0.5 text-xs text-muted-foreground">{program.durationWeeks} {t("sport.programs.weeksUnit")}</p>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Button size="sm" variant="ghost" onClick={() => actions.duplicate.mutate(program.id)}>{t("sport.programs.duplicate")}</Button>
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">{t("sport.programs.save")}</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{program.name}</DialogTitle></DialogHeader>
              <ProgramForm initial={program} onSave={async (data) => { await actions.update.mutateAsync({ id: program.id, ...data }); setEditOpen(false) }} onCancel={() => setEditOpen(false)} />
            </DialogContent>
          </Dialog>
          <ConfirmDeleteDialog
            trigger={t("sport.programs.delete")}
            title={t("sport.programs.deleteTitle")}
            body={t("sport.programs.deleteBody")}
            confirmLabel={program.name}
            value={program.name}
            onConfirm={async () => { await actions.remove.mutateAsync(program.id) }}
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-3 flex items-center gap-2">
          <Badge variant="secondary" className="gap-1 text-xs">
            <CalendarDaysIcon className="size-3" />
            {t("sport.programs.daysCount", { count: dayCount })}
          </Badge>
        </div>
        <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="secondary">
              <CalendarDaysIcon className="mr-1.5 size-4" />
              {t("sport.programs.editSchedule")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>{program.name}</DialogTitle></DialogHeader>
            <Suspense fallback={<div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 rounded-lg" />)}</div>}>
              <ScheduleDialogContent programId={program.id} />
            </Suspense>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}

function ProgramsList() {
  const { data } = usePrograms()
  const actions = useProgramActions()
  const [createOpen, setCreateOpen] = useState(false)

  if (!data.programs.length) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border p-14 text-center">
        <div className="rounded-full bg-muted p-5"><DumbbellIcon className="size-8 text-muted-foreground" /></div>
        <p className="text-sm text-muted-foreground">{t("sport.programs.empty")}</p>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><PlusIcon className="mr-2 size-4" />{t("sport.programs.new")}</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{t("sport.programs.new")}</DialogTitle></DialogHeader>
            <ProgramForm onSave={async (data) => { await actions.create.mutateAsync(data); setCreateOpen(false) }} onCancel={() => setCreateOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><PlusIcon className="mr-2 size-4" />{t("sport.programs.new")}</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{t("sport.programs.new")}</DialogTitle></DialogHeader>
            <ProgramForm onSave={async (data) => { await actions.create.mutateAsync(data); setCreateOpen(false) }} onCancel={() => setCreateOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.programs.map((p) => <ProgramCard key={p.id} program={p} />)}
      </div>
    </div>
  )
}

export function ProgramsPanel() {
  return (
    <FeatureBoundary skeleton={<div className="space-y-4">{[1, 2].map((i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}</div>}>
      <ProgramsList />
    </FeatureBoundary>
  )
}
