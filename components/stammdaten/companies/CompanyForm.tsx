// ============================================================================
// CompanyForm - Company CRUD form
// ============================================================================

"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCreateCompany, useUpdateCompany } from "@/hooks/use-companies";
import { useTranslations } from "next-intl";
import type {
  Company,
  CreateCompanyRequest,
  UpdateCompanyRequest,
  LegalForm,
  Address,
  BankDetails,
  CompanySettings,
} from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// CompanyForm Component
// ----------------------------------------------------------------------------

interface CompanyFormProps {
  company?: Company;
  locale?: "de" | "en";
}

type FormData = {
  name: string;
  taxId?: string;
  vatId?: string;
  legalForm?: LegalForm;
  address?: Address;
  billingAddress?: Address;
  bankDetails?: BankDetails;
  settings?: CompanySettings;
};

export function CompanyForm({ company, locale = "de" }: CompanyFormProps) {
  const router = useRouter();
  const t = useTranslations();
  const isEdit = !!company;
  const [hasBillingAddress, setHasBillingAddress] = useState(!!company?.billingAddress);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: company
      ? ({
          name: company.name,
          taxId: company.taxId || undefined,
          vatId: company.vatId || undefined,
          legalForm: company.legalForm || undefined,
          address: company.address || undefined,
          billingAddress: company.billingAddress || undefined,
          bankDetails: company.bankDetails || undefined,
          settings: company.settings || undefined,
        } as FormData)
      : ({
          name: "",
          taxId: undefined,
          vatId: undefined,
          legalForm: undefined,
          address: undefined,
          billingAddress: undefined,
          bankDetails: undefined,
          settings: {
            currency: "EUR",
            timezone: "Europe/Berlin",
            language: "de",
          },
        } as unknown as FormData),
  });

  const createMutation = useCreateCompany();
  const updateMutation = useUpdateCompany();

  const onSubmit = async (data: FormData) => {
    try {
      const payload = {
        ...data,
        billingAddress: hasBillingAddress ? data.billingAddress : undefined,
      };

      if (isEdit) {
        await updateMutation.mutateAsync({
          id: company.id,
          data: payload as UpdateCompanyRequest,
        });
      } else {
        await createMutation.mutateAsync(payload as CreateCompanyRequest);
      }
      router.push(`/${locale}/dashboard/masterdata/companies`);
    } catch (error) {
      console.error("Failed to save company:", error);
    }
  };

  const legalForm = watch("legalForm");
  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Company Info */}
      <Card>
        <CardHeader>
          <CardTitle>{t("stammdaten.companies.companyInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t("stammdaten.companies.name")}</Label>
              <Input
                id="name"
                {...register("name", { required: true })}
                disabled={isPending}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{t("stammdaten.companies.requiredField")}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="legalForm">{t("stammdaten.companies.legalForm")}</Label>
              <Select
                value={legalForm}
                onValueChange={(value) => setValue("legalForm", value as LegalForm)}
                disabled={isPending}
              >
                <SelectTrigger id="legalForm">
                  <SelectValue placeholder={t("stammdaten.companies.selectLegalForm")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GMBH">{t("stammdaten.companies.legalForms.GMBH")}</SelectItem>
                  <SelectItem value="AG">{t("stammdaten.companies.legalForms.AG")}</SelectItem>
                  <SelectItem value="KG">{t("stammdaten.companies.legalForms.KG")}</SelectItem>
                  <SelectItem value="OHG">{t("stammdaten.companies.legalForms.OHG")}</SelectItem>
                  <SelectItem value="GMBH_CO_KG">{t("stammdaten.companies.legalForms.GMBH_CO_KG")}</SelectItem>
                  <SelectItem value="UG">{t("stammdaten.companies.legalForms.UG")}</SelectItem>
                  <SelectItem value="EINZELUNTERNEHMEN">{t("stammdaten.companies.legalForms.EINZELUNTERNEHMEN")}</SelectItem>
                  <SelectItem value="GBMBH">{t("stammdaten.companies.legalForms.GBMBH")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="taxId">{t("stammdaten.companies.taxId")}</Label>
              <Input
                id="taxId"
                placeholder={t("stammdaten.companies.taxIdPlaceholder")}
                {...register("taxId")}
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vatId">{t("stammdaten.companies.vatId")}</Label>
              <Input
                id="vatId"
                placeholder={t("stammdaten.companies.vatIdPlaceholder")}
                {...register("vatId")}
                disabled={isPending}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Headquarters Address */}
      <Card>
        <CardHeader>
          <CardTitle>{t("stammdaten.companies.headquarters")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="address.street">{t("stammdaten.companies.street")}</Label>
              <Input
                id="address.street"
                {...register("address.street")}
                disabled={isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address.houseNumber">{t("stammdaten.companies.houseNumber")}</Label>
              <Input
                id="address.houseNumber"
                {...register("address.houseNumber")}
                disabled={isPending}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="address.postalCode">{t("stammdaten.companies.postalCode")}</Label>
              <Input
                id="address.postalCode"
                {...register("address.postalCode")}
                disabled={isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address.city">{t("stammdaten.companies.city")}</Label>
              <Input
                id="address.city"
                {...register("address.city")}
                disabled={isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address.country">{t("stammdaten.companies.country")}</Label>
              <Input
                id="address.country"
                {...register("address.country")}
                disabled={isPending}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Billing Address */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Checkbox
              id="hasBillingAddress"
              checked={hasBillingAddress}
              onCheckedChange={(checked) => setHasBillingAddress(checked as boolean)}
            />
            <Label htmlFor="hasBillingAddress" className="cursor-pointer">
              {t("stammdaten.companies.billingAddressLabel")}
            </Label>
          </div>
        </CardHeader>
        {hasBillingAddress && (
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 space-y-2">
                <Label htmlFor="billingAddress.street">{t("stammdaten.companies.street")}</Label>
                <Input
                  id="billingAddress.street"
                  {...register("billingAddress.street")}
                  disabled={isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="billingAddress.houseNumber">{t("stammdaten.companies.houseNumber")}</Label>
                <Input
                  id="billingAddress.houseNumber"
                  {...register("billingAddress.houseNumber")}
                  disabled={isPending}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="billingAddress.postalCode">{t("stammdaten.companies.postalCode")}</Label>
                <Input
                  id="billingAddress.postalCode"
                  {...register("billingAddress.postalCode")}
                  disabled={isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="billingAddress.city">{t("stammdaten.companies.city")}</Label>
                <Input
                  id="billingAddress.city"
                  {...register("billingAddress.city")}
                  disabled={isPending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="billingAddress.country">{t("stammdaten.companies.country")}</Label>
                <Input
                  id="billingAddress.country"
                  {...register("billingAddress.country")}
                  disabled={isPending}
                />
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Bank Details */}
      <Card>
        <CardHeader>
          <CardTitle>{t("stammdaten.companies.bankDetails")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bankDetails.iban">{t("stammdaten.companies.iban")}</Label>
              <Input
                id="bankDetails.iban"
                placeholder={t("stammdaten.companies.ibanPlaceholder")}
                {...register("bankDetails.iban")}
                disabled={isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bankDetails.bic">{t("stammdaten.companies.bic")}</Label>
              <Input
                id="bankDetails.bic"
                placeholder={t("stammdaten.companies.bicPlaceholder")}
                {...register("bankDetails.bic")}
                disabled={isPending}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bankDetails.bankName">{t("stammdaten.companies.bankName")}</Label>
              <Input
                id="bankDetails.bankName"
                {...register("bankDetails.bankName")}
                disabled={isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bankDetails.accountHolder">{t("stammdaten.companies.accountHolder")}</Label>
              <Input
                id="bankDetails.accountHolder"
                {...register("bankDetails.accountHolder")}
                disabled={isPending}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>{t("stammdaten.companies.settings")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="settings.currency">{t("stammdaten.companies.currency")}</Label>
              <Select
                value={watch("settings.currency") || undefined}
                onValueChange={(value) => setValue("settings.currency", value || undefined)}
                disabled={isPending}
              >
                <SelectTrigger id="settings.currency">
                  <SelectValue placeholder={t("stammdaten.companies.selectCurrency")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EUR">EUR (€)</SelectItem>
                  <SelectItem value="USD">USD ($)</SelectItem>
                  <SelectItem value="GBP">GBP (£)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="settings.timezone">{t("stammdaten.companies.timezone")}</Label>
              <Select
                value={watch("settings.timezone") || undefined}
                onValueChange={(value) => setValue("settings.timezone", value || undefined)}
                disabled={isPending}
              >
                <SelectTrigger id="settings.timezone">
                  <SelectValue placeholder={t("stammdaten.companies.selectTimezone")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Europe/Berlin">Europe/Berlin</SelectItem>
                  <SelectItem value="Europe/London">Europe/London</SelectItem>
                  <SelectItem value="America/New_York">America/New_York</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="settings.language">{t("stammdaten.companies.language")}</Label>
              <Select
                value={watch("settings.language") || undefined}
                onValueChange={(value) => setValue("settings.language", value || undefined)}
                disabled={isPending}
              >
                <SelectTrigger id="settings.language">
                  <SelectValue placeholder={t("stammdaten.companies.selectLanguage")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="de">Deutsch</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isPending}
        >
          {t("stammdaten.companies.cancel")}
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? (isEdit ? t("stammdaten.companies.updating") : t("stammdaten.companies.creating")) : t("stammdaten.companies.save")}
        </Button>
      </div>
    </form>
  );
}
