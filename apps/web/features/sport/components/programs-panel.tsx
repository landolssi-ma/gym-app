"use client"

import { Suspense, useState } from "react"

import { t } from "@workspace/i18n"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@workspace/ui/components/dialog"
import { DumbbellIcon, PlusIcon, Trash2Icon } from "@workspace/ui/components/icons"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { FeatureBoundary } from "@/components/feature-error"
import { useProgramActions, usePrograms } from "@/features/sport"
import type { Program } from "@/features/sport"
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog"

const MUSCLE_GROUPS = ["Glutes", "Quadriceps", "Hamstrings", "Calves", "Back", "Chest", "Shoulders", "Biceps", "Triceps", "Abs", "Cardio"] as const

function ProgramForm({ initial, onSave, onCancel }: { initial?: { name: string; durationWeeks?: number | null }; onSave: (data: { name: string; durationWeeks?: number }) => Promise<void>; onCancel: () => void }) {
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

function DayEditor({ programId, onClose }: { programId: string; onClose: () => void }) {
  const { data } = usePrograms()
  const program = data.programs.find((p) => p.id === programId)
  const actions = useProgramActions()
  const [dayName, setDayName] = useState("")
  const [isRest, setIsRest] = useState(false)
  const [selectedGroups, setSelectedGroups] = useState<string[]>([])

  if (!program) return null

  async function addDay() {
    if (!dayName.trim()) return
    // selectedGroups values come from the MUSCLE_GROUPS const array; cast is safe
    await actions.addDay.mutateAsync({ id: programId, name: dayName.trim(), isRest, muscleGroups: (isRest ? [] : selectedGroups) as Parameters<typeof actions.addDay.mutateAsync>[0]["muscleGroups"], position: 0 })
    setDayName("")
    setIsRest(false)
    setSelectedGroups([])
  }

  const toggleGroup = (g: string) =>
    setSelectedGroups((prev) => prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        {((program as unknown as { days?: { id: string; name: string; isRest: boolean; muscleGroups: string[] }[] }).days ?? []).map((day) => (
          <div key={day.id} className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{day.name}</span>
              {day.isRest ? (
                <Badge variant="secondary">Rest</Badge>
              ) : day.muscleGroups.map((g) => <Badge key={g} variant="secondary" className="text-xs">{g}</Badge>)}
            </div>
            <Button size="sm" variant="ghost" onClick={() => actions.removeDay.mutate({ id: programId, dayId: day.id })}>
              <Trash2Icon className="size-4" />
            </Button>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3 rounded-lg border border-dashed border-border p-3">
        <Input placeholder={t("sport.programs.dayName")} value={dayName} onChange={(e) => setDayName(e.target.value)} />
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
      <Button variant="outline" onClick={onClose}>{t("sport.programs.cancel")}</Button>
    </div>
  )
}

function ProgramCard({ program }: { program: Program }) {
  const actions = useProgramActions()
  const [editOpen, setEditOpen] = useState(false)
  const [daysOpen, setDaysOpen] = useState(false)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-base">{program.name}</CardTitle>
        <div className="flex items-center gap-1">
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
        {program.durationWeeks && <p className="mb-3 text-sm text-muted-foreground">{program.durationWeeks} weeks</p>}
        <Button size="sm" variant="secondary" onClick={() => setDaysOpen(!daysOpen)} className="mb-3">
          <CalendarIcon className="mr-1 size-4" />
          {daysOpen ? "Close schedule" : "Edit schedule"}
        </Button>
        {daysOpen && <DayEditor programId={program.id} onClose={() => setDaysOpen(false)} />}
      </CardContent>
    </Card>
  )
}

// shortcut: CalendarIcon inline to avoid a separate import overhead
function CalendarIcon({ className }: { className?: string }) {
  return <DumbbellIcon className={className} />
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
