import { t } from "@workspace/i18n"

import { AppShell } from "@/components/shell/app-shell"
import { DashboardPanel } from "@/features/sport"

export default function DashboardPage() {
  return (
    <AppShell title={t("app.dashboardTitle")}>
      <DashboardPanel />
    </AppShell>
  )
}
