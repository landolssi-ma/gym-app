"use client"

import Image from "next/image"
import { Suspense, useState } from "react"

import { t } from "@workspace/i18n"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@workspace/ui/components/dialog"
import { CalendarDaysIcon, ChevronDownIcon, ChevronUpIcon, CopyIcon, DumbbellIcon, LightbulbIcon, PencilIcon, PlusIcon, Trash2Icon } from "@workspace/ui/components/icons"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Textarea } from "@workspace/ui/components/textarea"

import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog"
import { FeatureBoundary } from "@/components/feature-error"
import { useExercises, useProgram, useProgramActions, usePrograms } from "@/features/sport"
import type { Exercise, Program } from "@/features/sport"

const MUSCLE_GROUPS = ["Glutes", "Quadriceps", "Hamstrings", "Calves", "Back", "Chest", "Shoulders", "Biceps", "Triceps", "Abs", "Cardio"] as const
type MuscleGroup = typeof MUSCLE_GROUPS[number]

const CATEGORY_IMAGE_MAP: Record<string, string> = {
  Abs: "/sport-categories/abs.jpg",
  Calves: "/sport-categories/legs.jpg",
  Cardio: "/sport-categories/cardio.jpg",
  Chest: "/sport-categories/upper-body.jpg",
  Glutes: "/sport-categories/legs.jpg",
  Hamstrings: "/sport-categories/legs.jpg",
  Quadriceps: "/sport-categories/legs.jpg",
  Back: "/sport-categories/upper-body.jpg",
  Shoulders: "/sport-categories/upper-body.jpg",
  Biceps: "/sport-categories/upper-body.jpg",
  Triceps: "/sport-categories/upper-body.jpg",
  default: "/sport-categories/default.jpg",
}

function getCategoryImage(summary: string[]): string {
  return CATEGORY_IMAGE_MAP[summary[0] ?? ""] ?? CATEGORY_IMAGE_MAP.default!
}

const FR_DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"] as const

const UPPER = new Set(["Back", "Chest", "Shoulders", "Biceps", "Triceps"])
const LOWER = new Set(["Glutes", "Hamstrings", "Quadriceps", "Calves"])

function BodyDiagram({ muscleGroup, isRest }: { muscleGroup?: string; isRest: boolean }) {
  if (isRest || !muscleGroup) {
    return (
      <svg viewBox="0 0 32 60" className="h-10 w-8" aria-hidden>
        <circle cx="16" cy="5" r="4" className="fill-slate-200 dark:fill-slate-700" />
        <rect x="10" y="11" width="12" height="13" rx="2" className="fill-slate-200 dark:fill-slate-700" />
        <rect x="4" y="11" width="5" height="10" rx="2.5" className="fill-slate-200 dark:fill-slate-700" />
        <rect x="23" y="11" width="5" height="10" rx="2.5" className="fill-slate-200 dark:fill-slate-700" />
        <rect x="10" y="26" width="5.5" height="14" rx="2.5" className="fill-slate-200 dark:fill-slate-700" />
        <rect x="16.5" y="26" width="5.5" height="14" rx="2.5" className="fill-slate-200 dark:fill-slate-700" />
        <rect x="10" y="42" width="5.5" height="14" rx="2.5" className="fill-slate-200 dark:fill-slate-700" />
        <rect x="16.5" y="42" width="5.5" height="14" rx="2.5" className="fill-slate-200 dark:fill-slate-700" />
      </svg>
    )
  }
  const isUpper = UPPER.has(muscleGroup)
  const isLower = LOWER.has(muscleGroup)
  const isCore = muscleGroup === "Abs"
  const isFull = muscleGroup === "Cardio"
  const active = "fill-emerald-500 dark:fill-emerald-400"
  const dim = "fill-slate-200 dark:fill-slate-700"
  return (
    <svg viewBox="0 0 32 60" className="h-10 w-8" aria-hidden>
      <circle cx="16" cy="5" r="4" className={dim} />
      <rect x="10" y="11" width="12" height="13" rx="2" className={isUpper || isCore || isFull ? active : dim} />
      <rect x="4" y="11" width="5" height="10" rx="2.5" className={isUpper || isFull ? active : dim} />
      <rect x="23" y="11" width="5" height="10" rx="2.5" className={isUpper || isFull ? active : dim} />
      <rect x="10" y="26" width="5.5" height="14" rx="2.5" className={isLower || isFull ? active : dim} />
      <rect x="16.5" y="26" width="5.5" height="14" rx="2.5" className={isLower || isFull ? active : dim} />
      <rect x="10" y="42" width="5.5" height="14" rx="2.5" className={isLower || isFull ? active : dim} />
      <rect x="16.5" y="42" width="5.5" height="14" rx="2.5" className={isLower || isFull ? active : dim} />
    </svg>
  )
}

function ProgramForm({ initial, onSave, onCancel }: {
  initial?: { name: string; description?: string | null; durationWeeks?: number | null }
  onSave: (data: { name: string; description?: string; durationWeeks?: number }) => Promise<void>
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? "")
  const [desc, setDesc] = useState(initial?.description ?? "")
  const [weeks, setWeeks] = useState(initial?.durationWeeks?.toString() ?? "")
  const [pending, setPending] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setPending(true)
    await onSave({
      name: name.trim(),
      description: desc.trim() || undefined,
      durationWeeks: weeks ? parseInt(weeks, 10) : undefined,
    })
    setPending(false)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label>{t("sport.programs.nameLabel")}</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>{t("sport.programs.descriptionLabel")}</Label>
        <Textarea
          value={desc ?? ""}
          onChange={(e) => setDesc(e.target.value)}
          placeholder={t("sport.programs.descriptionPlaceholder")}
          maxLength={500}
          rows={3}
        />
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

type Day = { id: string; name: string; isRest: boolean; muscleGroups: string[]; exerciseIds: string[]; position: number }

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
          {!day.isRest && day.exerciseIds.length > 0 && (
            <Badge variant="secondary" className="gap-1 text-xs">
              <DumbbellIcon className="size-2.5" />
              {day.exerciseIds.length}
            </Badge>
          )}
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

function DayEditRow({ programId, day, exercises, onDone }: { programId: string; day: Day; exercises: Exercise[]; onDone: () => void }) {
  const actions = useProgramActions()
  const [name, setName] = useState(day.name)
  const [isRest, setIsRest] = useState(day.isRest)
  const [selectedGroups, setSelectedGroups] = useState<string[]>(day.muscleGroups)
  const [selectedExerciseIds, setSelectedExerciseIds] = useState<string[]>(day.exerciseIds)
  const [pending, setPending] = useState(false)

  const toggleGroup = (g: string) =>
    setSelectedGroups((prev) => prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g])

  const toggleExercise = (id: string) =>
    setSelectedExerciseIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])

  const filteredExercises = exercises.filter((e) => selectedGroups.includes(e.muscleGroup))

  async function save() {
    if (!name.trim()) return
    setPending(true)
    await actions.updateDay.mutateAsync({
      id: programId, dayId: day.id,
      name: name.trim(), isRest,
      muscleGroups: (isRest ? [] : selectedGroups) as MuscleGroup[],
      exerciseIds: isRest ? [] : selectedExerciseIds,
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
        <>
          <div className="flex flex-wrap gap-1.5">
            {MUSCLE_GROUPS.map((g) => (
              <button key={g} type="button" onClick={() => toggleGroup(g)}
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${selectedGroups.includes(g) ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/50"}`}>
                {g}
              </button>
            ))}
          </div>
          {filteredExercises.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">{t("sport.programs.selectExercises")}</span>
              <div className="flex flex-wrap gap-1.5">
                {filteredExercises.map((e) => (
                  <button key={e.id} type="button" onClick={() => toggleExercise(e.id)}
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${selectedExerciseIds.includes(e.id) ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/50"}`}>
                    {e.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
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
  const { data: exerciseData } = useExercises()
  const actions = useProgramActions()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [dayName, setDayName] = useState("")
  const [isRest, setIsRest] = useState(false)
  const [selectedGroups, setSelectedGroups] = useState<string[]>([])
  const [selectedExerciseIds, setSelectedExerciseIds] = useState<string[]>([])

  const days: Day[] = [...((data as { days?: Day[] }).days ?? [])].sort((a, b) => a.position - b.position)
  const allExercises: Exercise[] = (exerciseData as { exercises?: Exercise[] }).exercises ?? []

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
      exerciseIds: isRest ? [] : selectedExerciseIds,
      position: days.length,
    })
    setDayName("")
    setIsRest(false)
    setSelectedGroups([])
    setSelectedExerciseIds([])
  }

  const toggleGroup = (g: string) =>
    setSelectedGroups((prev) => prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g])

  const toggleExercise = (id: string) =>
    setSelectedExerciseIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])

  const filteredExercisesForForm = allExercises.filter((e) => selectedGroups.includes(e.muscleGroup))

  return (
    <div className="flex flex-col gap-3 max-h-96 overflow-y-auto pr-1">
      {!days.length && (
        <p className="py-4 text-center text-sm text-muted-foreground">{t("sport.programs.noDays")}</p>
      )}
      {days.map((day, idx) =>
        editingId === day.id
          ? <DayEditRow key={day.id} programId={programId} day={day} exercises={allExercises} onDone={() => setEditingId(null)} />
          : <DayRow key={day.id} programId={programId} day={day} isFirst={idx === 0} isLast={idx === days.length - 1} onMove={moveDay} onEdit={() => setEditingId(day.id)} />
      )}
      <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border p-3">
        <Input placeholder={t("sport.programs.dayName")} value={dayName} onChange={(e) => setDayName(e.target.value)} maxLength={60} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={isRest} onChange={(e) => setIsRest(e.target.checked)} />
          {t("sport.programs.restDay")}
        </label>
        {!isRest && (
          <>
            <div className="flex flex-wrap gap-1.5">
              {MUSCLE_GROUPS.map((g) => (
                <button key={g} type="button" onClick={() => toggleGroup(g)}
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${selectedGroups.includes(g) ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/50"}`}>
                  {g}
                </button>
              ))}
            </div>
            {filteredExercisesForForm.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">{t("sport.programs.selectExercises")}</span>
                <div className="flex flex-wrap gap-1.5">
                  {filteredExercisesForForm.map((e) => (
                    <button key={e.id} type="button" onClick={() => toggleExercise(e.id)}
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${selectedExerciseIds.includes(e.id) ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/50"}`}>
                      {e.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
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
  const muscleGroupsSummary = (program as unknown as { muscleGroupsSummary?: string[] }).muscleGroupsSummary ?? []
  const description = (program as unknown as { description?: string | null }).description
  const imageSrc = getCategoryImage(muscleGroupsSummary)

  return (
    <Card className="overflow-hidden">
      <div className="flex">
        <div className="relative shrink-0 w-28 sm:w-36">
          <Image src={imageSrc} alt={program.name} fill className="object-cover" sizes="144px" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Card body */}
          <div className="flex min-w-0 flex-1 flex-col p-4 pb-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold leading-tight">{program.name}</h3>
              <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
                <DialogTrigger asChild>
                  <Button size="icon" variant="ghost" className="size-7 shrink-0" aria-label={t("sport.programs.editSchedule")}>
                    <CalendarDaysIcon className="size-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader><DialogTitle>{program.name}</DialogTitle></DialogHeader>
                  <Suspense fallback={<div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 rounded-lg" />)}</div>}>
                    <ScheduleDialogContent programId={program.id} />
                  </Suspense>
                </DialogContent>
              </Dialog>
            </div>

            {/* Stats row */}
            <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDaysIcon className="size-3" />
              {program.durationWeeks && (
                <><span>{program.durationWeeks} {t("sport.programs.weeksUnit")}</span><span className="mx-0.5 opacity-40">|</span></>
              )}
              <span>{t("sport.programs.daysCount", { count: dayCount })}</span>
            </div>

            {/* Muscle group badges */}
            {muscleGroupsSummary.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {muscleGroupsSummary.slice(0, 4).map((g) => (
                  <Badge key={g} variant="secondary" className="text-xs">{g}</Badge>
                ))}
                {muscleGroupsSummary.length > 4 && (
                  <Badge variant="secondary" className="text-xs">+{muscleGroupsSummary.length - 4}</Badge>
                )}
              </div>
            )}

            {description && (
              <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2">{description}</p>
            )}
          </div>

          {/* Bottom action bar */}
          <div className="flex items-stretch border-t border-border">
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="ghost" className="h-9 flex-1 gap-1.5 rounded-none text-xs">
                  <PencilIcon className="size-3" />
                  {t("sport.programs.edit")}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>{program.name}</DialogTitle></DialogHeader>
                <ProgramForm
                  initial={program as unknown as { name: string; description?: string | null; durationWeeks?: number | null }}
                  onSave={async (data) => { await actions.update.mutateAsync({ id: program.id, ...data }); setEditOpen(false) }}
                  onCancel={() => setEditOpen(false)}
                />
              </DialogContent>
            </Dialog>
            <div className="w-px bg-border" />
            <Button size="sm" variant="ghost" className="h-9 flex-1 gap-1.5 rounded-none text-xs" onClick={() => actions.duplicate.mutate(program.id)}>
              <CopyIcon className="size-3" />
              {t("sport.programs.duplicate")}
            </Button>
            <div className="w-px bg-border" />
            <ConfirmDeleteDialog
              trigger={t("sport.programs.delete")}
              title={t("sport.programs.deleteTitle")}
              body={t("sport.programs.deleteBody")}
              confirmLabel={program.name}
              value={program.name}
              onConfirm={async () => { await actions.remove.mutateAsync(program.id) }}
            />
          </div>
        </div>
      </div>
    </Card>
  )
}

function WeeklyScheduleContent({ programId }: { programId: string }) {
  const { data } = useProgram(programId)
  const days: Day[] = [...((data as { days?: Day[] }).days ?? [])].sort((a, b) => a.position - b.position)
  const slots = Array.from({ length: 7 }, (_, i) => days[i] ?? null)

  return (
    <div className="grid grid-cols-7 gap-1">
      {slots.map((day, i) => {
        const isRest = !day || day.isRest || day.muscleGroups.length === 0
        const group = day?.muscleGroups[0]
        return (
          <div key={i} className="flex flex-col items-center gap-1.5 rounded-lg border border-border bg-muted/30 py-2.5 px-1 text-center">
            <span className="text-xs font-semibold">{FR_DAYS[i]}</span>
            <Badge variant="secondary" className="max-w-full truncate px-1.5 text-xs">
              {isRest ? t("sport.programs.restDay").slice(0, 4) : (group?.slice(0, 7) ?? "—")}
            </Badge>
            <BodyDiagram muscleGroup={group} isRest={isRest} />
          </div>
        )
      })}
    </div>
  )
}

function WeeklyScheduleWidget({ firstProgramId }: { firstProgramId: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-sm">{t("sport.programs.weeklySchedule")}</CardTitle>
        <a href="#programs-list" className="text-xs text-muted-foreground hover:text-foreground">{t("sport.programs.seeAll")} →</a>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<Skeleton className="h-16 rounded-lg" />}>
          <WeeklyScheduleContent programId={firstProgramId} />
        </Suspense>
      </CardContent>
    </Card>
  )
}

function MotivationalCard() {
  return (
    <Card className="border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950">
      <CardContent className="flex items-start gap-3 pt-4">
        <div className="rounded-full bg-emerald-100 p-2 dark:bg-emerald-900">
          <DumbbellIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-100">{t("sport.programs.motivationalTitle")}</p>
          <p className="mt-0.5 text-xs text-emerald-700 dark:text-emerald-300">{t("sport.programs.motivationalBody")}</p>
          <a href="#programs-list" className="mt-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-300">{t("sport.programs.motivationalCta")} →</a>
        </div>
      </CardContent>
    </Card>
  )
}

function DailyTipSection() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3">
      <LightbulbIcon className="mt-0.5 size-4 shrink-0 text-amber-500" />
      <div>
        <p className="text-sm font-medium">{t("sport.programs.dailyTipTitle")}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{t("sport.programs.dailyTip")}</p>
      </div>
    </div>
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
            <ProgramForm onSave={async (d) => { await actions.create.mutateAsync(d); setCreateOpen(false) }} onCancel={() => setCreateOpen(false)} />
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
            <ProgramForm onSave={async (d) => { await actions.create.mutateAsync(d); setCreateOpen(false) }} onCancel={() => setCreateOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
      <div className="flex flex-col gap-4">
        {data.programs.map((p) => <ProgramCard key={p.id} program={p} />)}
      </div>
    </div>
  )
}

function ProgramsPanelContent() {
  const { data } = usePrograms()
  const firstProgramId = data.programs[0]?.id

  return (
    <div className="space-y-4">
      <MotivationalCard />
      <DailyTipSection />
      {firstProgramId && <WeeklyScheduleWidget firstProgramId={firstProgramId} />}
      <div id="programs-list"><ProgramsList /></div>
    </div>
  )
}

export function ProgramsPanel() {
  return (
    <FeatureBoundary skeleton={<div className="space-y-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}</div>}>
      <ProgramsPanelContent />
    </FeatureBoundary>
  )
}
