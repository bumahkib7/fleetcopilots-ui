// ============================================================================
// Master Data Layout - Unified Master Data Management
// ============================================================================

"use client";

import { StammdatenTabs } from "@/components/stammdaten/StammdatenTabs";
import { Database } from "lucide-react";
import { useTranslations } from "next-intl";

export default function MasterDataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("masterdata");

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b px-6 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Database className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">
            {t("description")}
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <StammdatenTabs />

      {/* Content Area */}
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}
