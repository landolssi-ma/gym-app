import type { Metadata } from "next"

import { t } from "@workspace/i18n"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"

import { AppShell } from "@/components/shell/app-shell"
import { ExerciseLibrary } from "@/features/sport/components/exercise-library"
import { HistoryPanel } from "@/features/sport/components/history-panel"
import { ProgramsPanel } from "@/features/sport/components/programs-panel"
import { WorkoutPanel } from "@/features/sport/components/workout-panel"

export const metadata: Metadata = { title: t("sport.pageTitle") }

export default function SportPage() {
  return (
    <AppShell title={t("sport.pageTitle")}>
      <Tabs defaultValue="programs">
        <TabsList className="mb-6">
          <TabsTrigger value="programs">{t("sport.tab.programs")}</TabsTrigger>
          <TabsTrigger value="exercises">{t("sport.tab.exercises")}</TabsTrigger>
          <TabsTrigger value="workout">{t("sport.tab.workout")}</TabsTrigger>
          <TabsTrigger value="history">{t("sport.tab.history")}</TabsTrigger>
        </TabsList>
        <TabsContent value="programs"><ProgramsPanel /></TabsContent>
        <TabsContent value="exercises"><ExerciseLibrary /></TabsContent>
        <TabsContent value="workout"><WorkoutPanel /></TabsContent>
        <TabsContent value="history"><HistoryPanel /></TabsContent>
      </Tabs>
    </AppShell>
  )
}
