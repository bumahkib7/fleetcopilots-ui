"use client";

// ============================================================================
// DSGVO Art. 15 - Data Export Page
// ============================================================================

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import { useRequestDataExport, useDataExportStatus } from "@/lib/api/hooks/use-compliance";
import { toast } from "sonner";
import { DownloadIcon, FileTextIcon, Loader2Icon, CheckCircleIcon, AlertCircleIcon } from "lucide-react";

export default function DataExportPage() {
  const t = useTranslations("compliance.dataExport");
  const [exportId, setExportId] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<"json" | "csv" | "pdf">("json");

  const requestExport = useRequestDataExport();
  const { data: exportStatus } = useDataExportStatus(exportId ?? "", !!exportId);

  const [options, setOptions] = useState({
    includePersonalData: true,
    includeRouteHistory: true,
    includeTelematicsData: true,
    includeInvoices: true,
  });

  const handleToggle = (key: keyof typeof options) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleExport = async () => {
    try {
      const result = await requestExport.mutateAsync({
        ...options,
        format: selectedFormat,
      });

      setExportId(result.exportId);
      toast.success(t("requestSuccess"), {
        description: t("processingMessage"),
      });
    } catch (error) {
      toast.error(t("requestError"), {
        description: t("requestErrorMessage"),
      });
    }
  };

  const handleDownload = () => {
    if (exportStatus?.downloadUrl) {
      window.open(exportStatus.downloadUrl, "_blank");
      toast.success(t("downloadStarted"));
    }
  };

  const getStatusBadge = () => {
    if (!exportStatus) return null;

    switch (exportStatus.status) {
      case "processing":
        return (
          <Badge variant="secondary" className="gap-1">
            <Loader2Icon className="h-3 w-3 animate-spin" />
            {t("status.processing")}
          </Badge>
        );
      case "completed":
        return (
          <Badge variant="secondary" className="gap-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
            <CheckCircleIcon className="h-3 w-3" />
            {t("status.completed")}
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive" className="gap-1">
            <AlertCircleIcon className="h-3 w-3" />
            {t("status.failed")}
          </Badge>
        );
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
          <p className="mt-1 text-muted-foreground">{t("subtitle")}</p>
        </div>

        <Card className="card-depth">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileTextIcon className="h-5 w-5" />
              {t("cardTitle")}
            </CardTitle>
            <CardDescription>{t("cardDescription")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Legal Notice */}
            <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
              <p className="text-sm text-blue-900 dark:text-blue-100">
                {t("legalNotice")}
              </p>
            </div>

            {/* Data Selection */}
            <div className="space-y-4">
              <Label className="text-base font-semibold">{t("selectData")}</Label>

              <div className="space-y-3">
                {[
                  { key: "includePersonalData" as const, label: t("options.personalData"), description: t("options.personalDataDesc") },
                  { key: "includeRouteHistory" as const, label: t("options.routeHistory"), description: t("options.routeHistoryDesc") },
                  { key: "includeTelematicsData" as const, label: t("options.telematicsData"), description: t("options.telematicsDataDesc") },
                  { key: "includeInvoices" as const, label: t("options.invoices"), description: t("options.invoicesDesc") },
                ].map((option) => (
                  <div
                    key={option.key}
                    className="flex items-start gap-3 p-3 rounded-lg border hover:bg-accent cursor-pointer transition-colors"
                    onClick={() => handleToggle(option.key)}
                  >
                    <input
                      type="checkbox"
                      checked={options[option.key]}
                      onChange={() => handleToggle(option.key)}
                      className="mt-1 h-4 w-4 rounded border-gray-300"
                    />
                    <div className="flex-1">
                      <Label className="cursor-pointer">{option.label}</Label>
                      <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Format Selection */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">{t("selectFormat")}</Label>
              <div className="flex gap-2">
                {(["json", "csv", "pdf"] as const).map((format) => (
                  <Button
                    key={format}
                    variant={selectedFormat === format ? "default" : "outline"}
                    onClick={() => setSelectedFormat(format)}
                    className="flex-1"
                  >
                    {format.toUpperCase()}
                  </Button>
                ))}
              </div>
            </div>

            {/* Export Status */}
            {exportStatus && (
              <div className="p-4 rounded-lg border space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{t("exportStatus")}</span>
                  {getStatusBadge()}
                </div>

                {exportStatus.status === "completed" && exportStatus.downloadUrl && (
                  <Button onClick={handleDownload} className="w-full gap-2">
                    <DownloadIcon className="h-4 w-4" />
                    {t("downloadButton")}
                  </Button>
                )}

                {exportStatus.expiresAt && (
                  <p className="text-xs text-muted-foreground">
                    {t("expiresAt", { date: new Date(exportStatus.expiresAt).toLocaleString() })}
                  </p>
                )}
              </div>
            )}

            {/* Request Button */}
            <Button
              onClick={handleExport}
              disabled={requestExport.isPending || exportStatus?.status === "processing"}
              className="w-full gap-2"
              size="lg"
            >
              {requestExport.isPending ? (
                <>
                  <Loader2Icon className="h-4 w-4 animate-spin" />
                  {t("requesting")}
                </>
              ) : (
                <>
                  <FileTextIcon className="h-4 w-4" />
                  {t("requestButton")}
                </>
              )}
            </Button>

            {/* Legal Footer */}
            <div className="pt-4 border-t">
              <p className="text-xs text-muted-foreground">
                {t("legalFooter")}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
