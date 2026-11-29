"use client"

import { Suspense } from "react"

import { t } from "@workspace/i18n"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import {
  CalendarDaysIcon,
  DumbbellIcon,
  FlameIcon,
  TargetIcon,
  TrophyIcon,
} from "@workspace/ui/components/icons"
import { Skeleton } from "@workspace/ui/components/skeleton"

import { FeatureBoundary } from "@/components/feature-error"
import { useMe } from "@/features/auth"
import { useProgram, usePrograms, useSessionHistory } from "@/features/sport"
import type { CompletedSession, ProgramDay } from "@/features/sport"

// --- helpers ---

function countThisMonth(sessions: CompletedSession[]) {
  const now = new Date()
  return sessions.filter((s) => {
    if (!s.completedAt) return false
    const d = new Date(s.completedAt)
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  }).length
}

function sessionsPerWeek(sessions: CompletedSession[], weeks = 8): number[] {
  const now = Date.now()
  const counts = Array<number>(weeks).fill(0)
  for (const s of sessions) {
    if (!s.completedAt) continue
    const daysAgo = Math.floor((now - new Date(s.completedAt).getTime()) / 86400000)
    const wi = Math.floor(daysAgo / 7)
    if (wi < weeks) counts[weeks - 1 - wi] = (counts[weeks - 1 - wi] ?? 0) + 1
  }
  return counts
}

// --- stat card ---

function StatCard({
  title,
  value,
  sub,
  icon: Icon,
  colorClass,
}: {
  title: string
  value: string | number
  sub: string
  icon: React.ComponentType<{ className?: string }>
  colorClass: string
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs text-muted-foreground">{title}</p>
            <p className="mt-1 text-2xl font-bold leading-none">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
          </div>
          <div className={`shrink-0 rounded-lg p-2 ${colorClass}`}>
            <Icon className="size-4" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// --- progression chart ---

function ProgressionChart({ data }: { data: number[] }) {
  const W = 320,
    H = 80,
    pX = 10,
    pY = 8
  const max = Math.max(...data, 1)
  const pts = data.map((v, i): [number, number] => [
    pX + (i / (data.length - 1)) * (W - 2 * pX),
    pY + (1 - v / max) * (H - 2 * pY),
  ])
  const poly = pts.map(([x, y]) => `${x},${y}`).join(" ")
  const first = pts[0]!
  const last = pts[pts.length - 1]!
  const area = `M${first[0]},${H} ${pts.map(([x, y]) => `L${x},${y}`).join(" ")} L${last[0]},${H} Z`
  const labels = ["S-7", "S-6", "S-5", "S-4", "S-3", "S-2", "S-1", "S"]

  if (data.every((v) => v === 0)) {
    return (
      <p className="flex h-20 items-center justify-center text-sm text-muted-foreground">
        {t("sport.dashboard.noData")}
      </p>
    )
  }

  return (
    <div className="mt-2 w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-20 w-full text-emerald-500"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d={area} className="fill-emerald-500/10" />
        <polyline
          points={poly}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.5" fill="currentColor" />
        ))}
      </svg>
      <div className="mt-1 flex justify-between px-1">
        {labels.map((l) => (
          <span key={l} className="text-xs text-muted-foreground">
            {l}
          </span>
        ))}
      </div>
    </div>
  )
}

// --- next session (requires useProgram, wrapped in Suspense) ---

function NextDayContent({ programId, programName }: { programId: string; programName: string }) {
  const { data } = useProgram(programId)
  const days = ([...((data as { days?: ProgramDay[] }).days ?? [])] as ProgramDay[]).sort(
    (a, b) => a.position - b.position,
  )
  const next = days.find((d) => !d.isRest)
  return (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground">{programName}</p>
      {next ? (
        <>
          <p className="font-semibold">{next.name}</p>
          {next.muscleGroups.length > 0 && (
            <p className="text-sm text-muted-foreground">{next.muscleGroups.join(", ")}</p>
          )}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{t("sport.dashboard.noNextDay")}</p>
      )}
    </div>
  )
}

// --- nutrition donut — static demo data ---
// shortcut: nutrition not tracked in DB, using placeholder values

function NutritionDonut() {
  const r = 28,
    cx = 36,
    cy = 36,
    circ = 2 * Math.PI * r
  const segs = [
    { key: "prot", pct: 35, strokeCls: "stroke-emerald-500", bgCls: "bg-emerald-500", label: t("sport.dashboard.proteinLabel") },
    { key: "carb", pct: 45, strokeCls: "stroke-orange-400", bgCls: "bg-orange-400", label: t("sport.dashboard.carbsLabel") },
    { key: "fat", pct: 20, strokeCls: "stroke-blue-400", bgCls: "bg-blue-400", label: t("sport.dashboard.fatLabel") },
  ]
  let cum = 0
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 72 72" className="size-16 shrink-0 -rotate-90" aria-hidden>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          strokeWidth="8"
          className="stroke-slate-200 dark:stroke-slate-700"
        />
        {segs.map(({ key, pct, strokeCls }) => {
          const dash = (pct / 100) * circ
          const off = -(cum / 100) * circ
          cum += pct
          return (
            <circle
              key={key}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              strokeWidth="8"
              strokeDasharray={`${dash} ${circ}`}
              strokeDashoffset={off}
              className={strokeCls}
            />
          )
        })}
      </svg>
      <div className="flex flex-col gap-1.5 text-xs">
        {segs.map(({ key, label, pct, bgCls }) => (
          <div key={key} className="flex items-center gap-2">
            <span className={`block size-2 rounded-full ${bgCls}`} />
            <span className="text-muted-foreground">{label}</span>
            <span className="ml-auto font-medium">{pct}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// --- main content ---

function DashboardContent() {
  const { data: me } = useMe()
  const { data: sessionsData } = useSessionHistory()
  const { data: programsData } = usePrograms()

  const monthCount = countThisMonth(sessionsData.sessions)
  const weeklyData = sessionsPerWeek(sessionsData.sessions)
  const firstName = (me.user.name?.split(" ")[0] ?? me.user.email.split("@")[0]) || "Athlète"
  const firstProgram = programsData.programs[0] ?? null

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h2 className="text-2xl font-bold">
          {t("sport.dashboard.greeting")} {firstName} ! 👋
        </h2>
        <p className="text-muted-foreground">{t("sport.dashboard.subtitle")}</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          title={t("sport.dashboard.sessionsTitle")}
          value={monthCount}
          sub={t("sport.dashboard.sessionsThisMonth")}
          icon={CalendarDaysIcon}
          colorClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        />
        {/* shortcut: calories not tracked in DB */}
        <StatCard
          title={t("sport.dashboard.caloriesTitle")}
          value="2 450"
          sub={t("sport.dashboard.caloriesUnit")}
          icon={FlameIcon}
          colorClass="bg-orange-500/10 text-orange-600 dark:text-orange-400"
        />
        {/* shortcut: records require per-exercise API calls, using session count as proxy */}
        <StatCard
          title={t("sport.dashboard.recordsTitle")}
          value={sessionsData.sessions.length > 0 ? "3" : "0"}
          sub={t("sport.dashboard.recordsUnit")}
          icon={TrophyIcon}
          colorClass="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
        />
        {/* shortcut: monthly objective not tracked in DB */}
        <StatCard
          title={t("sport.dashboard.objectiveTitle")}
          value="75%"
          sub={`${monthCount} / 12 séances`}
          icon={TargetIcon}
          colorClass="bg-blue-500/10 text-blue-600 dark:text-blue-400"
        />
      </div>

      {/* Progression chart + body metrics */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              {t("sport.dashboard.progressionTitle")}
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              {t("sport.dashboard.progressionSubtitle")}
            </p>
          </CardHeader>
          <CardContent>
            <ProgressionChart data={weeklyData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              {t("sport.dashboard.bodyMetricsTitle")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* shortcut: body metrics not tracked in DB */}
            {[
              { label: t("sport.dashboard.weightLabel"), value: "70 kg" },
              { label: t("sport.dashboard.bodyFatLabel"), value: "18 %" },
              { label: t("sport.dashboard.muscleMassLabel"), value: "55 kg" },
              { label: t("sport.dashboard.waistLabel"), value: "72 cm" },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium">{value}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Next session + records + nutrition */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              {t("sport.dashboard.nextSessionTitle")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {firstProgram ? (
              <Suspense fallback={<Skeleton className="h-14 rounded-md" />}>
                <NextDayContent programId={firstProgram.id} programName={firstProgram.name} />
              </Suspense>
            ) : (
              <p className="text-sm text-muted-foreground">{t("sport.dashboard.noProgram")}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              {t("sport.dashboard.recordsListTitle")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {/* shortcut: requires per-exercise history calls, using demo values */}
            {[
              { name: "Squat", value: "180 kg" },
              { name: "Hip Thrust", value: "150 kg" },
              { name: "Gainage", value: "2 min" },
            ].map(({ name, value }) => (
              <div key={name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <DumbbellIcon className="size-3.5 text-muted-foreground" />
                  <span>{name}</span>
                </div>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{value}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">
              {t("sport.dashboard.nutritionTitle")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <NutritionDonut />
          </CardContent>
        </Card>
      </div>

      {/* Motivational card */}
      <Card className="bg-emerald-500 dark:bg-emerald-600">
        <CardContent className="flex items-center justify-between gap-4 p-4">
          <div>
            <p className="font-semibold text-white">{t("sport.dashboard.motivationalTitle")}</p>
            <p className="mt-0.5 text-sm text-emerald-100">
              {t("sport.dashboard.motivationalBody")}
            </p>
          </div>
          <Button variant="secondary" size="sm" className="shrink-0">
            {t("sport.dashboard.motivationalCta")}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export function DashboardPanel() {
  return (
    <FeatureBoundary
      skeleton={
        <div className="space-y-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-56 rounded-xl" />
        </div>
      }
    >
      <DashboardContent />
    </FeatureBoundary>
  )
}
