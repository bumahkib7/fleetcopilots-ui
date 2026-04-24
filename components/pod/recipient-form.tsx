"use client";

// ============================================================================
// Recipient Form Component - Collect recipient details for POD
// ============================================================================

import { useState, useCallback, useEffect } from "react";
import { MapPin, User, FileText, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RecipientRelation, GeoLocation } from "@/types/pod";

interface RecipientFormProps {
  onSubmit: (data: RecipientFormData) => void;
  onCancel?: () => void;
  initialData?: Partial<RecipientFormData> | undefined;
}

export interface RecipientFormData {
  recipientName: string;
  recipientRelation: RecipientRelation | null;
  notes: string;
  gpsLocation: GeoLocation | null;
}

const RECIPIENT_RELATIONS: RecipientRelation[] = [
  "customer",
  "authorized_person",
  "neighbor",
  "reception",
  "other",
];

export function RecipientForm({ onSubmit, onCancel, initialData }: RecipientFormProps) {
  const t = useTranslations("pod.recipient");

  const [recipientName, setRecipientName] = useState(initialData?.recipientName ?? "");
  const [recipientRelation, setRecipientRelation] = useState<RecipientRelation | null>(
    initialData?.recipientRelation ?? null
  );
  const [notes, setNotes] = useState(initialData?.notes ?? "");
  const [gpsLocation, setGpsLocation] = useState<GeoLocation | null>(
    initialData?.gpsLocation ?? null
  );
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isLoadingGps, setIsLoadingGps] = useState(false);
  const [errors, setErrors] = useState<{ recipientName?: string }>({});

  // Auto-capture GPS on mount
  useEffect(() => {
    if (!gpsLocation && !gpsError) {
      captureGps();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Capture GPS coordinates
  const captureGps = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError(t("gpsNotSupported"));
      return;
    }

    setIsLoadingGps(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location: GeoLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        if (position.coords.altitude !== null) {
          location.altitude = position.coords.altitude;
        }
        setGpsLocation(location);
        setIsLoadingGps(false);
      },
      (error) => {
        setGpsError(t("gpsError"));
        setIsLoadingGps(false);
        console.error("GPS error:", error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, [t]);

  // Validate form
  const validate = useCallback((): boolean => {
    const newErrors: { recipientName?: string } = {};

    if (!recipientName.trim()) {
      newErrors.recipientName = t("nameRequired");
    } else if (recipientName.trim().length < 2) {
      newErrors.recipientName = t("nameTooShort");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [recipientName, t]);

  // Handle submit
  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      if (!validate()) {
        return;
      }

      onSubmit({
        recipientName: recipientName.trim(),
        recipientRelation,
        notes: notes.trim(),
        gpsLocation,
      });
    },
    [validate, onSubmit, recipientName, recipientRelation, notes, gpsLocation]
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Recipient Name - Required */}
      <div>
        <label htmlFor="recipientName" className="mb-2 block text-sm font-medium text-gray-700">
          {t("name")} <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <User className="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="recipientName"
            type="text"
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder={t("namePlaceholder")}
            className={`block w-full rounded-lg border ${
              errors.recipientName ? "border-red-500" : "border-gray-300"
            } py-3 pl-10 pr-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500`}
            autoFocus
          />
        </div>
        {errors.recipientName && (
          <p className="mt-1 text-sm text-red-600">{errors.recipientName}</p>
        )}
      </div>

      {/* Recipient Relation - Optional */}
      <div>
        <label htmlFor="recipientRelation" className="mb-2 block text-sm font-medium text-gray-700">
          {t("relation")}
        </label>
        <select
          id="recipientRelation"
          value={recipientRelation ?? ""}
          onChange={(e) =>
            setRecipientRelation(
              e.target.value ? (e.target.value as RecipientRelation) : null
            )
          }
          className="block w-full rounded-lg border border-gray-300 py-3 pl-3 pr-10 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">{t("relationPlaceholder")}</option>
          {RECIPIENT_RELATIONS.map((relation) => (
            <option key={relation} value={relation}>
              {t(`relations.${relation}`)}
            </option>
          ))}
        </select>
      </div>

      {/* Notes - Optional */}
      <div>
        <label htmlFor="notes" className="mb-2 block text-sm font-medium text-gray-700">
          {t("notes")}
        </label>
        <div className="relative">
          <div className="pointer-events-none absolute left-0 top-0 flex pt-3 pl-3">
            <FileText className="h-5 w-5 text-gray-400" />
          </div>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t("notesPlaceholder")}
            rows={3}
            maxLength={500}
            className="block w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <p className="mt-1 text-xs text-gray-500">
          {notes.length}/500
        </p>
      </div>

      {/* GPS Location Status */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          {t("gpsLocation")}
        </label>
        <div
          className={`flex items-center gap-3 rounded-lg border ${
            gpsLocation ? "border-green-300 bg-green-50" : "border-gray-300 bg-gray-50"
          } p-3`}
        >
          <MapPin
            className={`h-5 w-5 ${gpsLocation ? "text-green-600" : "text-gray-400"}`}
          />
          <div className="flex-1">
            {isLoadingGps && <p className="text-sm text-gray-600">{t("capturingGps")}</p>}
            {gpsLocation && !isLoadingGps && (
              <p className="text-sm text-green-700">
                {t("gpsSuccess")}: {gpsLocation.latitude.toFixed(6)}, {gpsLocation.longitude.toFixed(6)}
              </p>
            )}
            {gpsError && !isLoadingGps && (
              <p className="text-sm text-red-600">{gpsError}</p>
            )}
            {!gpsLocation && !gpsError && !isLoadingGps && (
              <p className="text-sm text-gray-600">{t("gpsNotCaptured")}</p>
            )}
          </div>
          {!isLoadingGps && (
            <button
              type="button"
              onClick={captureGps}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              {gpsLocation ? t("recapture") : t("capture")}
            </button>
          )}
        </div>
        {gpsError && (
          <p className="mt-1 text-xs text-gray-500">
            {t("gpsOptional")}
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-700 hover:bg-gray-50"
          >
            {t("cancel")}
          </button>
        )}
        <button
          type="submit"
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Check className="h-5 w-5" />
          {t("submit")}
        </button>
      </div>

      {/* Required Fields Note */}
      <p className="text-center text-xs text-gray-500">
        <span className="text-red-500">*</span> {t("requiredFields")}
      </p>
    </form>
  );
}
