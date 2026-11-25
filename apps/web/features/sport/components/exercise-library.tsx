"use client"

import { useState } from "react"

import { t } from "@workspace/i18n"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@workspace/ui/components/dialog"
import { DumbbellIcon, PlusIcon } from "@workspace/ui/components/icons"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@workspace/ui/components/sheet"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { FeatureBoundary } from "@/components/feature-error"
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog"
import { useExerciseActions, useExercises } from "@/features/sport"
import type { Exercise } from "@/features/sport"

const MUSCLE_GROUPS = ["Glutes", "Quadriceps", "Hamstrings", "Calves", "Back", "Chest", "Shoulders", "Biceps", "Triceps", "Abs", "Cardio"] as const
const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"] as const

type ExerciseFormData = { name: string; muscleGroup: string; difficulty: string; defaultSets: number; defaultReps: number; defaultRestSeconds: number; equipment: string; secondaryMuscles: string[]; demoUrl?: string }

function ExerciseForm({ initial, onSave, onCancel }: { initial?: Partial<ExerciseFormData>; onSave: (data: ExerciseFormData) => Promise<void>; onCancel: () => void }) {
  const [form, setForm] = useState<ExerciseFormData>({
    name: initial?.name ?? "", muscleGroup: initial?.muscleGroup ?? "Glutes",
    difficulty: initial?.difficulty ?? "Beginner", defaultSets: initial?.defaultSets ?? 3,
    defaultReps: initial?.defaultReps ?? 10, defaultRestSeconds: initial?.defaultRestSeconds ?? 60,
    equipment: initial?.equipment ?? "", secondaryMuscles: initial?.secondaryMuscles ?? [], demoUrl: initial?.demoUrl,
  })
  const [pending, setPending] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    setPending(true)
    await onSave(form)
    setPending(false)
  }

  const toggle = (g: string) =>
    setForm((f) => ({ ...f, secondaryMuscles: f.secondaryMuscles.includes(g) ? f.secondaryMuscles.filter((x) => x !== g) : [...f.secondaryMuscles, g] }))

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label>{t("sport.exercises.nameLabel")}</Label>
          <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required maxLength={120} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t("sport.exercises.muscleGroupLabel")}</Label>
          <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={form.muscleGroup} onChange={(e) => setForm((f) => ({ ...f, muscleGroup: e.target.value }))}>
            {MUSCLE_GROUPS.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t("sport.exercises.difficultyLabel")}</Label>
          <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={form.difficulty} onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}>
            {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t("sport.exercises.equipmentLabel")}</Label>
          <Input value={form.equipment} onChange={(e) => setForm((f) => ({ ...f, equipment: e.target.value }))} maxLength={120} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t("sport.exercises.setsLabel")}</Label>
          <Input type="number" min={1} max={20} value={form.defaultSets} onChange={(e) => setForm((f) => ({ ...f, defaultSets: parseInt(e.target.value, 10) || 1 }))} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t("sport.exercises.repsLabel")}</Label>
          <Input type="number" min={1} max={100} value={form.defaultReps} onChange={(e) => setForm((f) => ({ ...f, defaultReps: parseInt(e.target.value, 10) || 1 }))} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t("sport.exercises.restLabel")}</Label>
          <Input type="number" min={0} max={600} value={form.defaultRestSeconds} onChange={(e) => setForm((f) => ({ ...f, defaultRestSeconds: parseInt(e.target.value, 10) || 0 }))} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t("sport.exercises.demoUrlLabel")}</Label>
          <Input type="url" value={form.demoUrl ?? ""} onChange={(e) => setForm((f) => ({ ...f, demoUrl: e.target.value || undefined }))} />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>{t("sport.exercises.secondaryLabel")}</Label>
        <div className="flex flex-wrap gap-1.5">
          {MUSCLE_GROUPS.map((g) => (
            <button key={g} type="button" onClick={() => toggle(g)}
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${form.secondaryMuscles.includes(g) ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/50"}`}>
              {g}
            </button>
          ))}
        </div>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>{t("sport.exercises.cancel")}</Button>
        <Button type="submit" disabled={pending || !form.name.trim()}>{t("sport.exercises.save")}</Button>
      </DialogFooter>
    </form>
  )
}

function ExerciseDetail({ exercise, onClose, onEdit, onDelete }: { exercise: Exercise; onClose: () => void; onEdit?: () => void; onDelete?: () => void }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Badge>{exercise.muscleGroup}</Badge>
        <Badge variant="secondary">{exercise.difficulty}</Badge>
        {exercise.isCustom && <Badge variant="secondary">{t("sport.exercises.customBadge")}</Badge>}
      </div>
      {exercise.secondaryMuscles.length > 0 && (
        <div>
          <p className="mb-1.5 text-xs font-medium text-muted-foreground">{t("sport.exercises.secondaryLabel")}</p>
          <div className="flex flex-wrap gap-1">{exercise.secondaryMuscles.map((m) => <Badge key={m} variant="secondary" className="text-xs">{m}</Badge>)}</div>
        </div>
      )}
      <div className="grid grid-cols-3 gap-3 rounded-lg bg-muted p-3 text-center">
        <div><p className="text-xs text-muted-foreground">{t("sport.exercises.setsLabel")}</p><p className="font-heading text-xl font-bold">{exercise.defaultSets}</p></div>
        <div><p className="text-xs text-muted-foreground">{t("sport.exercises.repsLabel")}</p><p className="font-heading text-xl font-bold">{exercise.defaultReps}</p></div>
        <div><p className="text-xs text-muted-foreground">{t("sport.exercises.restLabel")}</p><p className="font-heading text-xl font-bold">{exercise.defaultRestSeconds}s</p></div>
      </div>
      {exercise.equipment && <p className="text-sm text-muted-foreground">Equipment: {exercise.equipment}</p>}
      {exercise.demoUrl && <a href={exercise.demoUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">View demo</a>}
      {exercise.isCustom && (
        <div className="flex gap-2 pt-2">
          {onEdit && <Button size="sm" variant="outline" onClick={onEdit}>{t("sport.exercises.edit")}</Button>}
          {onDelete && (
            <ConfirmDeleteDialog
              trigger={t("sport.exercises.delete")}
              title={t("sport.exercises.deleteTitle")}
              body={t("sport.exercises.deleteBody")}
              confirmLabel={exercise.name}
              value={exercise.name}
              onConfirm={async () => { onDelete(); onClose() }}
            />
          )}
        </div>
      )}
    </div>
  )
}

function ExerciseGrid({ group }: { group?: string }) {
  const { data } = useExercises(group)
  const actions = useExerciseActions()
  const [selected, setSelected] = useState<Exercise | null>(null)
  const [editing, setEditing] = useState<Exercise | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const exercises = data.exercises

  if (!exercises.length) {
    return <p className="py-10 text-center text-sm text-muted-foreground">{t("sport.exercises.empty")}</p>
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><PlusIcon className="mr-2 size-4" />{t("sport.exercises.new")}</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader><DialogTitle>{t("sport.exercises.new")}</DialogTitle></DialogHeader>
            <ExerciseForm onSave={async (data) => { await actions.create.mutateAsync(data as Parameters<typeof actions.create.mutateAsync>[0]); setCreateOpen(false) }} onCancel={() => setCreateOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {exercises.map((ex) => (
          <Card key={ex.id} className="cursor-pointer transition-shadow hover:shadow-md" onClick={() => setSelected(ex)}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between gap-2 text-sm">
                <span>{ex.name}</span>
                {ex.isCustom && <Badge variant="secondary" className="text-xs">{t("sport.exercises.customBadge")}</Badge>}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1">
                <Badge className="text-xs">{ex.muscleGroup}</Badge>
                <Badge variant="secondary" className="text-xs">{ex.difficulty}</Badge>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{ex.defaultSets}×{ex.defaultReps} · {ex.defaultRestSeconds}s rest</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detail sheet */}
      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent>
          <SheetHeader><SheetTitle>{selected?.name}</SheetTitle></SheetHeader>
          {selected && (
            <div className="mt-4">
              <ExerciseDetail
                exercise={selected}
                onClose={() => setSelected(null)}
                onEdit={selected.isCustom ? () => { setEditing(selected); setSelected(null) } : undefined}
                onDelete={selected.isCustom ? () => actions.remove.mutate(selected.id) : undefined}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>{t("sport.exercises.edit")}</DialogTitle></DialogHeader>
          {editing && (
            <ExerciseForm
              initial={{ ...editing, demoUrl: editing.demoUrl ?? undefined }}
              onSave={async (data) => { await actions.update.mutateAsync({ id: editing.id, ...data } as Parameters<typeof actions.update.mutateAsync>[0]); setEditing(null) }}
              onCancel={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

function ExerciseLibraryContent() {
  const [activeGroup, setActiveGroup] = useState<string | undefined>()

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveGroup(undefined)}
          className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${!activeGroup ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/50"}`}>
          {t("sport.exercises.allGroups")}
        </button>
        {MUSCLE_GROUPS.map((g) => (
          <button key={g} onClick={() => setActiveGroup(activeGroup === g ? undefined : g)}
            className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${activeGroup === g ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/50"}`}>
            {g}
          </button>
        ))}
      </div>
      <FeatureBoundary skeleton={<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3,4,5,6].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>}>
        <ExerciseGrid group={activeGroup} />
      </FeatureBoundary>
    </div>
  )
}

export function ExerciseLibrary() {
  return <ExerciseLibraryContent />
}
