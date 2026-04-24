// ============================================================================
// Article Groups List Page - Stammdaten > Artikelgruppen
// ============================================================================

"use client";

import { ArticleGroupTable } from "@/components/stammdaten/article-groups/ArticleGroupTable";
import { useParams } from "next/navigation";

export default function ArticleGroupsPage() {
  const params = useParams();
  const locale = (params.locale as string) || "de";

  return (
    <div className="space-y-6">
      <ArticleGroupTable locale={locale as "de" | "en"} />
    </div>
  );
}
