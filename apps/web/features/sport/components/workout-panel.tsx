"use client"

import { Suspense, useCallback, useEffect, useRef, useState } from "react"

import { t } from "@workspace/i18n"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { TimerIcon } from "@workspace/ui/components/icons"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { FeatureBoundary } from "@/components/feature-error"
import { useExercises, useProgram, usePrograms, useSessionActions } from "@/features/sport"
import type { Exercise, Program } from "@/features/sport"

type SessionSet = { exerciseId?: string; exerciseNameSnapshot: string; weightKg?: number; reps: number; note?: string; setIndex: number }

// Plain client-side countdown using setInterval. No server call needed.
function RestTimer({ seconds, onDone }: { seconds: number; onDone: () => void }) {
  const [remaining, setRemaining] = useState(seconds)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const restart = useCallback(() => {
    setRemaining(seconds)
    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) { clearInterval(intervalRef.current!); onDone(); return 0 }
        return r - 1
      })
    }, 1000)
  }, [seconds, onDone])

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current) }, [])

  return (
    <div className="flex items-center gap-2">
      <TimerIcon className="size-4 text-muted-foreground" />
      {remaining > 0
        ? <span className="font-heading text-sm font-bold">{remaining}s</span>
        : <span className="text-sm font-medium text-primary">{t("sport.workout.restTimerDone")}</span>}
      <Button size="sm" variant="ghost" onClick={restart} className="h-7 px-2 text-xs">{t("sport.workout.restTimer")}</Button>
    </div>
  )
}

type ExerciseRow = { exercise: Exercise; sets: SessionSet[] }

function SetLogger({ exerciseRow, sessionId, onSetLogged }: { exerciseRow: ExerciseRow; sessionId: string; onSetLogged: (set: SessionSet) => void }) {
  const { logSet } = useSessionActions()
  const [weight, setWeight] = useState("")
  const [reps, setReps] = useState(exerciseRow.exercise.defaultReps.toString())
  const [note, setNote] = useState("")
  const [timerActive, setTimerActive] = useState(false)

  async function log() {
    const setIndex = exerciseRow.sets.length
    const set: SessionSet = {
      exerciseId: exerciseRow.exercise.id,
      exerciseNameSnapshot: exerciseRow.exercise.name,
      weightKg: weight ? parseFloat(weight) : undefined,
      reps: parseInt(reps, 10) || 1,
      note: note || undefined,
      setIndex,
    }
    await logSet.mutateAsync({ id: sessionId, ...set })
    onSetLogged(set)
    setTimerActive(true)
    setNote("")
  }

  return (
    <div className="space-y-3">
      {exerciseRow.sets.length > 0 && (
        <div className="flex flex-col gap-1">
          {exerciseRow.sets.map((s, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="secondary" className="text-xs">Set {i + 1}</Badge>
              <span>{s.weightKg ? `${s.weightKg}kg` : "—"} × {s.reps} reps</span>
              {s.note && <span className="italic">"{s.note}"</span>}
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <Label className="text-xs">{t("sport.workout.weightLabel")}</Label>
          <Input className="h-8 w-24 text-sm" type="number" min={0} step={0.5} value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="—" />
        </div>
        <div className="flex flex-col gap-1">
          <Label className="text-xs">{t("sport.workout.repsLabel")}</Label>
          <Input className="h-8 w-20 text-sm" type="number" min={1} value={reps} onChange={(e) => setReps(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1">
          <Label className="text-xs">{t("sport.workout.noteLabel")}</Label>
          <Input className="h-8 w-32 text-sm" value={note} onChange={(e) => setNote(e.target.value)} placeholder="…" />
        </div>
        <Button size="sm" onClick={log} disabled={logSet.isPending}>{t("sport.workout.addSet")}</Button>
      </div>
      {timerActive && (
        <RestTimer seconds={exerciseRow.exercise.defaultRestSeconds} onDone={() => setTimerActive(false)} />
      )}
    </div>
  )
}

function ActiveSession({ sessionId, dayExercises, onComplete, onDiscard }: { sessionId: string; dayExercises: Exercise[]; onComplete: () => void; onDiscard: () => void }) {
  const { complete, discard } = useSessionActions()
  const [rows, setRows] = useState<ExerciseRow[]>(() => dayExercises.map((e) => ({ exercise: e, sets: [] })))

  const addSet = (exerciseId: string, set: SessionSet) =>
    setRows((prev) => prev.map((r) => r.exercise.id === exerciseId ? { ...r, sets: [...r.sets, set] } : r))

  async function finish() {
    await complete.mutateAsync(sessionId)
    onComplete()
  }

  async function drop() {
    await discard.mutateAsync(sessionId)
    onDiscard()
  }

  return (
    <div className="space-y-4">
      {rows.length === 0 && <p className="text-sm text-muted-foreground">{t("sport.workout.noExercises")}</p>}
      {rows.map((row) => (
        <Card key={row.exercise.id}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">{row.exercise.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <SetLogger exerciseRow={row} sessionId={sessionId} onSetLogged={(set) => addSet(row.exercise.id, set)} />
          </CardContent>
        </Card>
      ))}
      <div className="flex gap-3 pt-2">
        <Button onClick={finish} disabled={complete.isPending}>{t("sport.workout.complete")}</Button>
        <Button variant="destructive" onClick={drop} disabled={discard.isPending}>{t("sport.workout.discard")}</Button>
      </div>
    </div>
  )
}

type ProgramDay = { id: string; name: string; isRest: boolean; muscleGroups: string[]; exerciseIds: string[] }

function ProgramDaySelect({ programId, value, onChange }: { programId: string; value: string; onChange: (id: string, muscleGroups: string[], exerciseIds: string[]) => void }) {
  const { data } = useProgram(programId)
  const days: ProgramDay[] = [...((data as { days?: ProgramDay[] }).days ?? [])].sort((a, b) => ((a as unknown as { position: number }).position ?? 0) - ((b as unknown as { position: number }).position ?? 0))
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{t("sport.workout.selectDay")}</Label>
      <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={value}
        onChange={(e) => {
          const day = days.find((d) => d.id === e.target.value)
          onChange(e.target.value, day?.muscleGroups ?? [], day?.exerciseIds ?? [])
        }}>
        <option value="">—</option>
        {days.map((d) => (
          <option key={d.id} value={d.id} disabled={d.isRest}>{d.name}{d.isRest ? " (repos)" : ""}</option>
        ))}
      </select>
    </div>
  )
}

function WorkoutSelector({ onSessionCreated }: { onSessionCreated: (sessionId: string, exercises: Exercise[]) => void }) {
  const { data: programData } = usePrograms()
  const { data: exerciseData } = useExercises()
  const { start } = useSessionActions()
  const [selectedProgramId, setSelectedProgramId] = useState("")
  const [selectedDayId, setSelectedDayId] = useState("")
  const [selectedMuscleGroups, setSelectedMuscleGroups] = useState<string[]>([])
  const [selectedExerciseIds, setSelectedExerciseIds] = useState<string[]>([])

  async function begin() {
    const session = await start.mutateAsync({ programDayId: selectedDayId || undefined })
    const exercises = selectedExerciseIds.length
      ? exerciseData.exercises.filter((e) => selectedExerciseIds.includes(e.id))
      : selectedMuscleGroups.length
        ? exerciseData.exercises.filter((e) => selectedMuscleGroups.includes(e.muscleGroup))
        : exerciseData.exercises.slice(0, 8)
    onSessionCreated(session.id, exercises)
  }

  return (
    <div className="flex flex-col gap-4 max-w-sm">
      <div className="flex flex-col gap-1.5">
        <Label>{t("sport.workout.selectProgram")}</Label>
        <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={selectedProgramId} onChange={(e) => { setSelectedProgramId(e.target.value); setSelectedDayId(""); setSelectedMuscleGroups([]); setSelectedExerciseIds([]) }}>
          <option value="">— {t("sport.workout.freeSession")} —</option>
          {programData.programs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      {selectedProgramId && (
        <Suspense fallback={<Skeleton className="h-9 rounded-md" />}>
          <ProgramDaySelect
            programId={selectedProgramId}
            value={selectedDayId}
            onChange={(id, groups, exIds) => { setSelectedDayId(id); setSelectedMuscleGroups(groups); setSelectedExerciseIds(exIds) }}
          />
        </Suspense>
      )}
      <Button onClick={begin} disabled={start.isPending}>{t("sport.workout.start")}</Button>
    </div>
  )
}

export function WorkoutPanel() {
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [dayExercises, setDayExercises] = useState<Exercise[]>([])

  if (sessionId) {
    return (
      <FeatureBoundary skeleton={<Skeleton className="h-40 rounded-xl" />}>
        <ActiveSession sessionId={sessionId} dayExercises={dayExercises} onComplete={() => setSessionId(null)} onDiscard={() => setSessionId(null)} />
      </FeatureBoundary>
    )
  }

  return (
    <FeatureBoundary skeleton={<Skeleton className="h-40 rounded-xl" />}>
      <WorkoutSelector onSessionCreated={(id, exercises) => { setSessionId(id); setDayExercises(exercises) }} />
    </FeatureBoundary>
  )
}
