"use client"

import { useState } from "react"

import { t } from "@workspace/i18n"
import { Badge } from "@workspace/ui/components/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { HistoryIcon, TrophyIcon } from "@workspace/ui/components/icons"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { FeatureBoundary } from "@/components/feature-error"
import { useExerciseHistory, useExercises, useSessionHistory } from "@/features/sport"

function SessionList() {
  const { data } = useSessionHistory()

  if (!data.sessions.length) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border p-14 text-center">
        <HistoryIcon className="size-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">{t("sport.history.empty")}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {data.sessions.map((s) => (
        <div key={s.id} className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
          <div>
            <p className="text-sm font-medium">{new Date(s.startedAt).toLocaleDateString()}</p>
            {s.completedAt && (
              <p className="text-xs text-muted-foreground">
                {Math.round((new Date(s.completedAt).getTime() - new Date(s.startedAt).getTime()) / 60000)} min
              </p>
            )}
          </div>
          <Badge variant="secondary">{s.status}</Badge>
        </div>
      ))}
    </div>
  )
}

function ExerciseHistoryTable({ exerciseId }: { exerciseId: string }) {
  const { data, isLoading } = useExerciseHistory(exerciseId)

  if (isLoading) return <Skeleton className="h-32 rounded-xl" />
  if (!data) return null

  const { sets, pr } = data

  return (
    <div className="space-y-4">
      {pr && (pr.maxWeightKg || pr.maxReps) ? (
        <div className="flex items-center gap-3 rounded-lg bg-muted px-4 py-3">
          <TrophyIcon className="size-5 text-yellow-500" />
          <div>
            <p className="text-xs font-medium text-muted-foreground">{t("sport.history.pr")}</p>
            <p className="text-sm font-bold">
              {pr.maxWeightKg ? `${pr.maxWeightKg}kg` : "—"} · {pr.maxReps ?? "—"} {t("sport.history.reps")}
            </p>
          </div>
        </div>
      ) : null}
      {sets.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("sport.history.empty")}</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-2 text-left font-medium text-muted-foreground">{t("sport.history.date")}</th>
              <th className="pb-2 text-right font-medium text-muted-foreground">{t("sport.history.weight")}</th>
              <th className="pb-2 text-right font-medium text-muted-foreground">{t("sport.history.reps")}</th>
            </tr>
          </thead>
          <tbody>
            {sets.map((row, i) => (
              <tr key={i} className="border-b border-border/40 last:border-0">
                <td className="py-2">{row.completedAt ? new Date(row.completedAt).toLocaleDateString() : "—"}</td>
                <td className="py-2 text-right">{row.weightKg ? `${row.weightKg}kg` : "—"}</td>
                <td className="py-2 text-right">{row.reps}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function ProgressionSection() {
  const { data } = useExercises()
  const [selectedId, setSelectedId] = useState("")

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium">{t("sport.history.selectExercise")}</label>
        <select className="h-9 w-full max-w-xs rounded-md border border-input bg-background px-3 text-sm" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
          <option value="">—</option>
          {data.exercises.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
      </div>
      {selectedId && <ExerciseHistoryTable exerciseId={selectedId} />}
    </div>
  )
}

export function HistoryPanel() {
  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("sport.tab.history")}</CardTitle>
        </CardHeader>
        <CardContent>
          <FeatureBoundary skeleton={<div className="flex flex-col gap-2">{[1,2,3].map((i) => <Skeleton key={i} className="h-14 rounded-lg" />)}</div>}>
            <SessionList />
          </FeatureBoundary>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <TrophyIcon className="size-4" />
            {t("sport.history.pr")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <FeatureBoundary skeleton={<Skeleton className="h-32 rounded-xl" />}>
            <ProgressionSection />
          </FeatureBoundary>
        </CardContent>
      </Card>
    </div>
  )
}
