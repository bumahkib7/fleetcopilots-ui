"use client";

// ============================================================================
// POD Wizard Page - 3-step proof of delivery capture
// ============================================================================

import { useState, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Camera, PenTool, User, CheckCircle, WifiOff, AlertCircle } from "lucide-react";
import { PhotoCapture } from "@/components/pod/photo-capture";
import { SignaturePad } from "@/components/pod/signature-pad";
import { RecipientForm, type RecipientFormData } from "@/components/pod/recipient-form";
import { useSubmitPod, usePodAutoSync, useQueueStats } from "@/lib/api/hooks/use-pod";
import type { PodStep, PodSubmitRequest } from "@/types/pod";
import { isOnline } from "@/lib/offline/pod-queue";
import { toast } from "sonner";

interface PodWizardState {
  photo: string | null;
  signature: string | null;
  recipientData: RecipientFormData | null;
}

const STEPS: PodStep[] = ["photo", "signature", "recipient"];

export default function PodPage({
  params,
}: {
  params: Promise<{ deliveryId: string; locale: string }>;
}) {
  const resolvedParams = use(params);
  const { deliveryId } = resolvedParams;
  const router = useRouter();
  const t = useTranslations("pod");

  const [currentStep, setCurrentStep] = useState<PodStep>("photo");
  const [wizardState, setWizardState] = useState<PodWizardState>({
    photo: null,
    signature: null,
    recipientData: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [online, setOnline] = useState(isOnline());

  const submitPod = useSubmitPod();
  const { data: queueStats } = useQueueStats();

  // Auto-sync queued PODs
  usePodAutoSync();

  // Monitor online status
  useState(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  });

  // Get current step index
  const currentStepIndex = STEPS.indexOf(currentStep);

  // Navigate to next step
  const nextStep = useCallback(() => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < STEPS.length) {
      setCurrentStep(STEPS[nextIndex] as PodStep);
    }
  }, [currentStepIndex]);

  // Navigate to previous step
  const previousStep = useCallback(() => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(STEPS[prevIndex] as PodStep);
    }
  }, [currentStepIndex]);

  // Handle photo capture
  const handlePhotoCapture = useCallback(
    (photoBase64: string) => {
      setWizardState((prev) => ({ ...prev, photo: photoBase64 }));
      nextStep();
    },
    [nextStep]
  );

  // Handle signature capture
  const handleSignatureCapture = useCallback(
    (signatureBase64: string) => {
      setWizardState((prev) => ({ ...prev, signature: signatureBase64 }));
      nextStep();
    },
    [nextStep]
  );

  // Handle final submission
  const handleRecipientSubmit = useCallback(
    async (recipientData: RecipientFormData) => {
      if (!wizardState.photo || !wizardState.signature) {
        toast.error(t("errors.missingData"));
        return;
      }

      setIsSubmitting(true);

      const podData: PodSubmitRequest = {
        deliveryId,
        photo: wizardState.photo,
        signature: wizardState.signature,
        recipientName: recipientData.recipientName,
        recipientRelation: recipientData.recipientRelation || undefined,
        notes: recipientData.notes || undefined,
        latitude: recipientData.gpsLocation?.latitude ?? 0,
        longitude: recipientData.gpsLocation?.longitude ?? 0,
        timestamp: new Date().toISOString(),
      };

      try {
        await submitPod.mutateAsync(podData);

        // Success - show confirmation
        toast.success(online ? t("success.submitted") : t("success.queued"));

        // Navigate back or to success page
        setTimeout(() => {
          router.push(`/${resolvedParams.locale}/execution/routes`);
        }, 1500);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);

        // Check if it's an offline queue error
        if (errorMessage.startsWith("offline:")) {
          toast.success(t("success.queued"));
          setTimeout(() => {
            router.push(`/${resolvedParams.locale}/execution/routes`);
          }, 1500);
        } else {
          toast.error(t("errors.submission"));
          setIsSubmitting(false);
        }
      }
    },
    [wizardState, deliveryId, submitPod, router, t, online, resolvedParams.locale]
  );

  // Render step content
  const renderStepContent = () => {
    switch (currentStep) {
      case "photo":
        return (
          <PhotoCapture
            value={wizardState.photo}
            onCapture={handlePhotoCapture}
            onCancel={() => router.back()}
          />
        );

      case "signature":
        return (
          <SignaturePad
            value={wizardState.signature}
            onCapture={handleSignatureCapture}
            onCancel={previousStep}
          />
        );

      case "recipient":
        return (
          <RecipientForm
            initialData={wizardState.recipientData || undefined}
            onSubmit={handleRecipientSubmit}
            onCancel={previousStep}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="text-sm font-medium">{t("back")}</span>
            </button>

            {/* Online/Offline Indicator */}
            <div className="flex items-center gap-2">
              {!online && (
                <div className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                  <WifiOff className="h-3 w-3" />
                  {t("offline")}
                </div>
              )}
              {queueStats && queueStats.pending > 0 && (
                <div className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
                  {queueStats.pending} {t("queued")}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-6">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => {
              const isActive = currentStep === step;
              const isCompleted = currentStepIndex > index;

              return (
                <div key={step} className="flex flex-1 items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${
                        isCompleted
                          ? "bg-green-600 text-white"
                          : isActive
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle className="h-6 w-6" />
                      ) : step === "photo" ? (
                        <Camera className="h-5 w-5" />
                      ) : step === "signature" ? (
                        <PenTool className="h-5 w-5" />
                      ) : (
                        <User className="h-5 w-5" />
                      )}
                    </div>
                    <span
                      className={`mt-2 text-xs font-medium ${
                        isActive ? "text-blue-600" : isCompleted ? "text-green-600" : "text-gray-600"
                      }`}
                    >
                      {t(`steps.${step}`)}
                    </span>
                  </div>

                  {/* Connector Line */}
                  {index < STEPS.length - 1 && (
                    <div
                      className={`mx-2 h-0.5 flex-1 ${
                        isCompleted ? "bg-green-600" : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="rounded-lg bg-white p-6 shadow-sm">
          {/* Step Title */}
          <h1 className="mb-2 text-2xl font-bold text-gray-900">
            {t(`titles.${currentStep}`)}
          </h1>
          <p className="mb-6 text-gray-600">{t(`descriptions.${currentStep}`)}</p>

          {/* Step Content */}
          {renderStepContent()}
        </div>

        {/* Help Text */}
        {!online && (
          <div className="mt-4 flex items-start gap-3 rounded-lg bg-amber-50 p-4">
            <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
            <div className="text-sm text-amber-800">
              <p className="font-medium">{t("offlineMode.title")}</p>
              <p className="mt-1">{t("offlineMode.description")}</p>
            </div>
          </div>
        )}
      </div>

      {/* Loading Overlay */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="rounded-lg bg-white p-6 text-center shadow-xl">
            <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
            <p className="text-lg font-medium text-gray-900">{t("submitting")}</p>
          </div>
        </div>
      )}
    </div>
  );
}
