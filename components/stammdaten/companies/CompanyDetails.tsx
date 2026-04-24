// ============================================================================
// CompanyDetails - Display company information
// ============================================================================

"use client";

import { Building2, MapPin, CreditCard, Settings, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import type { Company } from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// CompanyDetails Component
// ----------------------------------------------------------------------------

interface CompanyDetailsProps {
  company: Company;
  locale?: "de" | "en";
}

export function CompanyDetails({ company, locale = "de" }: CompanyDetailsProps) {
  const t = useTranslations();

  const formatAddress = (address: Company["address"]) => {
    if (!address) return t("stammdaten.companies.noData");
    return `${address.street} ${address.houseNumber}, ${address.postalCode} ${address.city}, ${address.country}`;
  };

  return (
    <div className="space-y-6">
      {/* Company Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            <CardTitle>{t("stammdaten.companies.companyInfo")}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t("stammdaten.companies.name")}</p>
              <p className="text-base font-semibold">{company.name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t("stammdaten.companies.legalForm")}</p>
              <p className="text-base">
                {company.legalForm ? t(`stammdaten.companies.legalForms.${company.legalForm}`) : t("stammdaten.companies.noData")}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t("stammdaten.companies.taxId")}</p>
              <p className="text-base">{company.taxId || t("stammdaten.companies.noData")}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t("stammdaten.companies.vatId")}</p>
              <p className="text-base">{company.vatId || t("stammdaten.companies.noData")}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Addresses */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            <CardTitle>{t("stammdaten.companies.headquarters")}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{t("stammdaten.companies.headquarters")}</p>
            <p className="text-base">{formatAddress(company.address)}</p>
          </div>
          {company.billingAddress && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">{t("stammdaten.companies.billingAddress")}</p>
              <p className="text-base">{formatAddress(company.billingAddress)}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bank Details */}
      {company.bankDetails && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              <CardTitle>{t("stammdaten.companies.bankDetails")}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t("stammdaten.companies.iban")}</p>
                <p className="text-base font-mono">{company.bankDetails.iban}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t("stammdaten.companies.bic")}</p>
                <p className="text-base font-mono">{company.bankDetails.bic}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t("stammdaten.companies.bankName")}</p>
                <p className="text-base">{company.bankDetails.bankName}</p>
              </div>
              {company.bankDetails.accountHolder && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {t("stammdaten.companies.accountHolder")}
                  </p>
                  <p className="text-base">{company.bankDetails.accountHolder}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Settings */}
      {company.settings && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              <CardTitle>{t("stammdaten.companies.settings")}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t("stammdaten.companies.currency")}</p>
                <p className="text-base">{company.settings.currency || t("stammdaten.companies.noData")}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t("stammdaten.companies.timezone")}</p>
                <p className="text-base">{company.settings.timezone || t("stammdaten.companies.noData")}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t("stammdaten.companies.language")}</p>
                <p className="text-base">{company.settings.language || t("stammdaten.companies.noData")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Contacts */}
      {company.contacts && company.contacts.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              <CardTitle>{t("stammdaten.companies.contacts")}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {company.contacts.map((contact, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between p-4 border rounded-lg"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{contact.name}</p>
                      {contact.isPrimary && (
                        <Badge variant="secondary">{t("stammdaten.companies.contactsSection.primary")}</Badge>
                      )}
                    </div>
                    {contact.position && (
                      <p className="text-sm text-muted-foreground">{contact.position}</p>
                    )}
                    <div className="flex flex-col gap-1 text-sm">
                      <p>
                        {t("stammdaten.companies.contactsSection.email")}: <span className="font-medium">{contact.email}</span>
                      </p>
                      <p>
                        {t("stammdaten.companies.contactsSection.phone")}: <span className="font-medium">{contact.phone}</span>
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
