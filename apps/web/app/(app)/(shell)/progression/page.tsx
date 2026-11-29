import type { Metadata } from "next"

import { t } from "@workspace/i18n"

import { AppShell } from "@/components/shell/app-shell"
import { ProgressionPanel } from "@/features/progression"

export const metadata: Metadata = { title: t("nav.progression") }

export default function ProgressionPage() {
  return (
    <AppShell title={t("nav.progression")}>
      <ProgressionPanel />
    </AppShell>
  )
}
