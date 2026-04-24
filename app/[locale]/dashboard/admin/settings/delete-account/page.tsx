"use client";

// ============================================================================
// DSGVO Art. 17 - Account Deletion Page (Right to be Forgotten)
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslations } from "next-intl";
import { useRequestAccountDeletion, useGenerateDeleteCode } from "@/lib/api/hooks/use-compliance";
import { useAuthStore } from "@/stores/auth-store";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { TrashIcon, AlertTriangleIcon, Loader2Icon, MailIcon } from "lucide-react";

export default function DeleteAccountPage() {
  const t = useTranslations("compliance.deleteAccount");
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const [step, setStep] = useState<"initial" | "code-sent" | "confirm">("initial");
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmationCode, setConfirmationCode] = useState("");
  const [reason, setReason] = useState("");

  const generateCode = useGenerateDeleteCode();
  const requestDeletion = useRequestAccountDeletion();

  const handleRequestCode = async () => {
    try {
      await generateCode.mutateAsync();
      setStep("code-sent");
      toast.success(t("codeSent"), {
        description: t("codeSentMessage"),
        icon: <MailIcon className="h-4 w-4" />,
      });
    } catch (error) {
      toast.error(t("codeError"), {
        description: t("codeErrorMessage"),
      });
    }
  };

  const handleOpenConfirmDialog = () => {
    if (!confirmationCode.trim()) {
      toast.error(t("codeRequired"));
      return;
    }
    setShowConfirmDialog(true);
  };

  const handleConfirmDeletion = async () => {
    try {
      const deletionData: { confirmationCode: string; reason?: string } = {
        confirmationCode: confirmationCode.trim(),
      };
      if (reason.trim()) {
        deletionData.reason = reason.trim();
      }

      const result = await requestDeletion.mutateAsync(deletionData);

      toast.success(t("deletionScheduled"), {
        description: t("deletionScheduledMessage", {
          date: result.scheduledDeletionDate
            ? new Date(result.scheduledDeletionDate).toLocaleDateString()
            : t("soon"),
        }),
        duration: 8000,
      });

      setShowConfirmDialog(false);

      // Wait 2 seconds then logout and redirect
      setTimeout(() => {
        logout();
        router.push("/");
      }, 2000);
    } catch (error) {
      toast.error(t("deletionError"), {
        description: t("deletionErrorMessage"),
      });
      setShowConfirmDialog(false);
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
          <h1 className="text-3xl font-bold tracking-tight text-destructive">
            {t("title")}
          </h1>
          <p className="mt-1 text-muted-foreground">{t("subtitle")}</p>
        </div>

        <Card className="card-depth border-destructive/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <TrashIcon className="h-5 w-5" />
              {t("cardTitle")}
            </CardTitle>
            <CardDescription>{t("cardDescription")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Critical Warning */}
            <div className="p-4 bg-destructive/10 rounded-lg border border-destructive/50">
              <div className="flex gap-3">
                <AlertTriangleIcon className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-destructive">
                    {t("warning.title")}
                  </p>
                  <ul className="text-sm text-destructive/90 space-y-1 list-disc list-inside">
                    <li>{t("warning.permanent")}</li>
                    <li>{t("warning.dataLoss")}</li>
                    <li>{t("warning.noRecover")}</li>
                    <li>{t("warning.immediate")}</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Invoice Retention Notice (§147 AO - German Tax Code) */}
            <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
              <p className="text-sm text-blue-900 dark:text-blue-100">
                <strong>{t("retention.title")}</strong>
                <br />
                {t("retention.message")}
              </p>
            </div>

            {/* Step 1: Initial Request */}
            {step === "initial" && (
              <div className="space-y-4">
                <div>
                  <Label className="text-base font-semibold">{t("step1.title")}</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {t("step1.description")}
                  </p>
                </div>

                <Button
                  onClick={handleRequestCode}
                  disabled={generateCode.isPending}
                  variant="destructive"
                  className="w-full gap-2"
                  size="lg"
                >
                  {generateCode.isPending ? (
                    <>
                      <Loader2Icon className="h-4 w-4 animate-spin" />
                      {t("step1.sending")}
                    </>
                  ) : (
                    <>
                      <MailIcon className="h-4 w-4" />
                      {t("step1.button")}
                    </>
                  )}
                </Button>
              </div>
            )}

            {/* Step 2: Code Received */}
            {step === "code-sent" && (
              <div className="space-y-4">
                <div>
                  <Label className="text-base font-semibold">{t("step2.title")}</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {t("step2.description")}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="code">{t("step2.codeLabel")}</Label>
                  <Input
                    id="code"
                    type="text"
                    value={confirmationCode}
                    onChange={(e) => setConfirmationCode(e.target.value)}
                    placeholder={t("step2.codePlaceholder")}
                    className="font-mono text-center text-lg tracking-widest"
                    maxLength={6}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reason">{t("step2.reasonLabel")}</Label>
                  <Input
                    id="reason"
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={t("step2.reasonPlaceholder")}
                  />
                  <p className="text-xs text-muted-foreground">
                    {t("step2.reasonHint")}
                  </p>
                </div>

                <Button
                  onClick={handleOpenConfirmDialog}
                  disabled={!confirmationCode.trim()}
                  variant="destructive"
                  className="w-full gap-2"
                  size="lg"
                >
                  <TrashIcon className="h-4 w-4" />
                  {t("step2.button")}
                </Button>

                <Button
                  onClick={() => setStep("initial")}
                  variant="ghost"
                  className="w-full"
                >
                  {t("step2.backButton")}
                </Button>
              </div>
            )}

            {/* Account Info */}
            <div className="pt-4 border-t">
              <p className="text-sm">
                <span className="text-muted-foreground">{t("currentAccount")} </span>
                <strong>{user?.email}</strong>
              </p>
            </div>

            {/* Legal Footer */}
            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground">
                {t("legalFooter")}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Final Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangleIcon className="h-5 w-5" />
              {t("dialog.title")}
            </DialogTitle>
            <DialogDescription>{t("dialog.description")}</DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-4">
            <p className="text-sm font-medium">{t("dialog.confirmMessage")}</p>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>{t("dialog.point1")}</li>
              <li>{t("dialog.point2")}</li>
              <li>{t("dialog.point3")}</li>
            </ul>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={requestDeletion.isPending}
            >
              {t("dialog.cancelButton")}
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDeletion}
              disabled={requestDeletion.isPending}
              className="gap-2"
            >
              {requestDeletion.isPending ? (
                <>
                  <Loader2Icon className="h-4 w-4 animate-spin" />
                  {t("dialog.processing")}
                </>
              ) : (
                <>
                  <TrashIcon className="h-4 w-4" />
                  {t("dialog.confirmButton")}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
