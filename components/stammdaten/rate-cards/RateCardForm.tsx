// ============================================================================
// RateCardForm - Rate card creation and editing form
// ============================================================================

"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Add24Regular, Delete24Regular, Save24Regular } from "@fluentui/react-icons";
import { useTranslations } from "next-intl";
import type { CreateRateCardRequest } from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// Component Props
// ----------------------------------------------------------------------------

interface RateCardFormProps {
  locale: "de" | "en";
  initialData?: CreateRateCardRequest;
  onSubmit: (data: CreateRateCardRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function RateCardForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting,
}: RateCardFormProps) {
  const t = useTranslations("stammdaten.rateCards.form");

  const { register, control, handleSubmit } = useForm<CreateRateCardRequest>({
    defaultValues: initialData ?? {
      rateCardCode: "",
      rateCardName: "",
      description: null,
      customerId: null,
      effectiveFrom: new Date().toISOString().split("T")[0],
      effectiveTo: null,
      currencyCode: "EUR",
      priority: 100,
      lines: [],
    } as any,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "lines",
  });

  const handleAddLine = () => {
    append({
      serviceType: "STANDARD",
      calculationType: "PER_KM",
      vehicleType: null,
      originZoneId: null,
      destinationZoneId: null,
      minValue: null,
      baseRate: 0,
      includedUnits: null,
      additionalRate: null,
      surchargePercentage: 0,
      fuelSurchargeApplicable: true,
      tollPassThrough: true,
      weekendSurcharge: 0,
      holidaySurcharge: 0,
      nightSurcharge: 0,
      conditions: null,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-6">
      {/* General Information */}
      <Card>
        <CardHeader>
          <CardTitle>{t("generalInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="rateCardCode">{t("code")}</Label>
              <Input id="rateCardCode" {...register("rateCardCode")} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rateCardName">{t("name")}</Label>
              <Input id="rateCardName" {...register("rateCardName")} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="effectiveFrom">{t("effectiveFrom")}</Label>
              <Input id="effectiveFrom" type="date" {...register("effectiveFrom")} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="effectiveTo">{t("effectiveTo")}</Label>
              <Input id="effectiveTo" type="date" {...register("effectiveTo")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="currencyCode">{t("currency")}</Label>
              <Input id="currencyCode" {...register("currencyCode")} defaultValue="EUR" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">{t("priority")}</Label>
              <Input
                id="priority"
                type="number"
                {...register("priority", { valueAsNumber: true })}
                defaultValue={100}
              />
            </div>

            <div className="col-span-2 space-y-2">
              <Label htmlFor="description">{t("description")}</Label>
              <Textarea id="description" {...register("description")} rows={3} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rate Lines */}
      <Card>
        <CardHeader>
          <CardTitle>{t("rateLines")}</CardTitle>
          <CardDescription>
            {fields.length === 0 ? t("addLine") : `${fields.length} Zeile(n)`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {fields.map((field, index) => (
            <Card key={field.id} className="border-2">
              <CardContent className="pt-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">Zeile {index + 1}</h4>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(index)}
                  >
                    <Delete24Regular className="w-4 h-4 text-red-600" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>{t("serviceType")}</Label>
                    <Input {...register(`lines.${index}.serviceType`)} />
                  </div>

                  <div className="space-y-2">
                    <Label>{t("calculationType")}</Label>
                    <Input {...register(`lines.${index}.calculationType`)} />
                  </div>

                  <div className="space-y-2">
                    <Label>{t("baseRate")}</Label>
                    <Input
                      type="number"
                      step="0.01"
                      {...register(`lines.${index}.baseRate`, { valueAsNumber: true })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>{t("weekendSurcharge")}</Label>
                    <Input
                      type="number"
                      step="0.01"
                      {...register(`lines.${index}.weekendSurcharge`, { valueAsNumber: true })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>{t("holidaySurcharge")}</Label>
                    <Input
                      type="number"
                      step="0.01"
                      {...register(`lines.${index}.holidaySurcharge`, { valueAsNumber: true })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>{t("nightSurcharge")}</Label>
                    <Input
                      type="number"
                      step="0.01"
                      {...register(`lines.${index}.nightSurcharge`, { valueAsNumber: true })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          <Button type="button" variant="outline" onClick={handleAddLine} className="w-full">
            <Add24Regular className="mr-2 h-4 w-4" />
            {t("addLine")}
          </Button>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          <Save24Regular className="mr-2 h-4 w-4" />
          {t("save")}
        </Button>
      </div>
    </form>
  );
}
