// ============================================================================
// CarrierForm - Create/Edit carrier form
// ============================================================================

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Carrier, CreateCarrierRequest, ServiceType, Qualification } from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// CarrierForm Component
// ----------------------------------------------------------------------------

interface CarrierFormProps {
  carrier?: Carrier;
  onSubmit: (data: CreateCarrierRequest) => void;
  onCancel: () => void;
}

export function CarrierForm({ carrier, onSubmit, onCancel }: CarrierFormProps) {
  const t = useTranslations("stammdaten.carriers.form");
  const tSections = useTranslations("stammdaten.carriers.form.sections");
  const tFields = useTranslations("stammdaten.carriers.form.fields");
  const tActions = useTranslations("stammdaten.carriers.actions");
  const tServiceTypes = useTranslations("stammdaten.carriers.serviceTypes");
  const tQualifications = useTranslations("stammdaten.carriers.qualifications");

  const { register, handleSubmit, watch, setValue } = useForm<CreateCarrierRequest>({
    defaultValues: carrier || {
      serviceTypes: [],
      regions: [],
      qualifications: [],
      contacts: [],
    },
  });

  const [selectedServices, setSelectedServices] = useState<ServiceType[]>(carrier?.serviceTypes || []);
  const [selectedQualifications, setSelectedQualifications] = useState<Qualification[]>(
    carrier?.qualifications || []
  );
  const [regionsText, setRegionsText] = useState(carrier?.regions?.join(", ") || "");

  const serviceTypes: ServiceType[] = [
    "FULL_TRUCK_LOAD",
    "PART_LOAD",
    "EXPRESS",
    "SPECIAL_TRANSPORT",
    "REFRIGERATED",
    "HAZMAT",
  ];

  const qualificationTypes: Qualification[] = [
    "ADR",
    "HACCP",
    "GDP",
    "ANIMAL_TRANSPORT",
    "ISO_9001",
    "ISO_14001",
  ];

  const toggleService = (service: ServiceType) => {
    const updated = selectedServices.includes(service)
      ? selectedServices.filter((s) => s !== service)
      : [...selectedServices, service];
    setSelectedServices(updated);
    setValue("serviceTypes", updated);
  };

  const toggleQualification = (qual: Qualification) => {
    const updated = selectedQualifications.includes(qual)
      ? selectedQualifications.filter((q) => q !== qual)
      : [...selectedQualifications, qual];
    setSelectedQualifications(updated);
    setValue("qualifications", updated);
  };

  const handleFormSubmit = (data: CreateCarrierRequest) => {
    const regions = regionsText.split(",").map((r) => r.trim()).filter(Boolean);
    onSubmit({
      ...data,
      serviceTypes: selectedServices,
      qualifications: selectedQualifications,
      regions,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>{tSections("basicInfo")}</CardTitle>
          <CardDescription>{tSections("basicInfoDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="carrierCode">{tFields("carrierCode")}</Label>
              <Input id="carrierCode" {...register("carrierCode", { required: true })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="companyName">{tFields("companyName")}</Label>
              <Input id="companyName" {...register("companyName", { required: true })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="taxId">{tFields("taxId")}</Label>
              <Input id="taxId" {...register("taxId")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="vatId">{tFields("vatId")}</Label>
              <Input id="vatId" {...register("vatId")} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Address */}
      <Card>
        <CardHeader>
          <CardTitle>{tSections("address")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="street">{tFields("street")}</Label>
            <Input id="street" {...register("address.street")} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="postalCode">{tFields("postalCode")}</Label>
              <Input id="postalCode" {...register("address.postalCode")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">{tFields("city")}</Label>
              <Input id="city" {...register("address.city")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">{tFields("country")}</Label>
              <Input id="country" {...register("address.country")} defaultValue="DE" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Services */}
      <Card>
        <CardHeader>
          <CardTitle>{tSections("services")}</CardTitle>
          <CardDescription>{tSections("servicesDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {serviceTypes.map((service) => (
              <div key={service} className="flex items-center space-x-2">
                <Checkbox
                  id={`service-${service}`}
                  checked={selectedServices.includes(service)}
                  onCheckedChange={() => toggleService(service)}
                />
                <Label htmlFor={`service-${service}`} className="cursor-pointer">
                  {tServiceTypes(service)}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Regions */}
      <Card>
        <CardHeader>
          <CardTitle>{tSections("regions")}</CardTitle>
          <CardDescription>{tSections("regionsDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Nord, Süd, Ost, West, EU, International"
            value={regionsText}
            onChange={(e) => setRegionsText(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Rate Card */}
      <Card>
        <CardHeader>
          <CardTitle>{tSections("rateCard")}</CardTitle>
          <CardDescription>{tSections("rateCardDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="perKm">{tFields("perKm")}</Label>
              <Input id="perKm" type="number" step="0.01" {...register("rateCard.perKm")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="perHour">{tFields("perHour")}</Label>
              <Input id="perHour" type="number" step="0.01" {...register("rateCard.perHour")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="baseRate">{tFields("baseRate")}</Label>
              <Input id="baseRate" type="number" step="0.01" {...register("rateCard.baseRate")} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Insurance */}
      <Card>
        <CardHeader>
          <CardTitle>{tSections("insurance")}</CardTitle>
          <CardDescription>{tSections("insuranceDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="liabilityCoverage">{tFields("liabilityCoverage")}</Label>
              <Input
                id="liabilityCoverage"
                type="number"
                step="1000"
                {...register("insurance.liabilityCoverage")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiryDate">{tFields("expiryDate")}</Label>
              <Input id="expiryDate" type="date" {...register("insurance.expiryDate")} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="provider">{tFields("provider")}</Label>
              <Input id="provider" {...register("insurance.provider")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="policyNumber">{tFields("policyNumber")}</Label>
              <Input id="policyNumber" {...register("insurance.policyNumber")} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Qualifications */}
      <Card>
        <CardHeader>
          <CardTitle>{tSections("qualifications")}</CardTitle>
          <CardDescription>{tSections("qualificationsDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {qualificationTypes.map((qual) => (
              <div key={qual} className="flex items-center space-x-2">
                <Checkbox
                  id={`qual-${qual}`}
                  checked={selectedQualifications.includes(qual)}
                  onCheckedChange={() => toggleQualification(qual)}
                />
                <Label htmlFor={`qual-${qual}`} className="cursor-pointer">
                  {tQualifications(qual)}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          {tActions("cancel")}
        </Button>
        <Button type="submit">{tActions("save")}</Button>
      </div>
    </form>
  );
}
