// ============================================================================
// CustomerDetails - Customer detail view
// ============================================================================

"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Edit24Regular } from "@fluentui/react-icons";
import { useRouter } from "next/navigation";
import { CustomerHistory } from "./CustomerHistory";
import type { Customer } from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// CustomerDetails Component
// ----------------------------------------------------------------------------

interface CustomerDetailsProps {
  customer: Customer;
  locale?: "de" | "en";
}

export function CustomerDetails({ customer, locale = "de" }: CustomerDetailsProps) {
  const router = useRouter();
  const t = useTranslations("stammdaten.customers.details");
  const tTypes = useTranslations("stammdaten.customers.types");
  const tStatuses = useTranslations("stammdaten.customers.statuses");
  const tPaymentTerms = useTranslations("stammdaten.customers.paymentTermsOptions");
  const tContactTypes = useTranslations("stammdaten.customers.contactTypes");

  const formatter = new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-US", {
    style: "currency",
    currency: "EUR",
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{t("title")}</h2>
        <Button
          onClick={() =>
            router.push(`/${locale}/dashboard/masterdata/customers/${customer.id}/edit`)
          }
        >
          <Edit24Regular className="mr-2" />
          {t("edit")}
        </Button>
      </div>

      {/* General Information */}
      <Card>
        <CardHeader>
          <CardTitle>{t("generalInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">{t("customerNumber")}</p>
              <p className="font-medium">{customer.customerNumber}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t("type")}</p>
              <Badge variant="outline">{tTypes(customer.type)}</Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">{t("name")}</p>
              <p className="font-medium">{customer.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t("status")}</p>
              <Badge
                variant={
                  customer.status === "ACTIVE"
                    ? "default"
                    : customer.status === "BLOCKED"
                    ? "destructive"
                    : "secondary"
                }
              >
                {tStatuses(customer.status)}
              </Badge>
            </div>
          </div>

          {customer.type === "BUSINESS" && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">{t("companyName")}</p>
                <p className="font-medium">{customer.companyName || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("taxId")}</p>
                <p className="font-medium">{customer.taxId || "-"}</p>
              </div>
            </div>
          )}

          {customer.type === "PRIVATE" && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">{t("firstName")}</p>
                <p className="font-medium">{customer.firstName || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("lastName")}</p>
                <p className="font-medium">{customer.lastName || "-"}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Address Information */}
      <Card>
        <CardHeader>
          <CardTitle>{t("addressInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-2">{t("mainAddress")}</p>
            <div className="text-sm">
              <p>{customer.address.street}</p>
              <p>
                {customer.address.postalCode} {customer.address.city}
              </p>
              {customer.address.state && <p>{customer.address.state}</p>}
              <p>{customer.address.country}</p>
            </div>
          </div>

          {customer.billingAddress && (
            <>
              <Separator />
              <div>
                <p className="text-sm font-medium mb-2">{t("billingAddress")}</p>
                <div className="text-sm">
                  <p>{customer.billingAddress.street}</p>
                  <p>
                    {customer.billingAddress.postalCode} {customer.billingAddress.city}
                  </p>
                  {customer.billingAddress.state && <p>{customer.billingAddress.state}</p>}
                  <p>{customer.billingAddress.country}</p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle>{t("contactInfo")}</CardTitle>
        </CardHeader>
        <CardContent>
          {customer.contacts && customer.contacts.length > 0 ? (
            <div className="space-y-4">
              {customer.contacts.map((contact, index) => (
                <div key={contact.id || index}>
                  {index > 0 && <Separator className="my-4" />}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">{t("contactName")}</p>
                      <p className="font-medium">{contact.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t("contactType")}</p>
                      <Badge variant="outline">{tContactTypes(contact.type)}</Badge>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t("contactEmail")}</p>
                      <p className="font-medium">{contact.email || "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t("contactPhone")}</p>
                      <p className="font-medium">{contact.phone || "-"}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{t("noContacts")}</p>
          )}
        </CardContent>
      </Card>

      {/* Payment Information */}
      <Card>
        <CardHeader>
          <CardTitle>{t("paymentInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">{t("paymentTerms")}</p>
              <p className="font-medium">{tPaymentTerms(customer.paymentTerms)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t("creditLimit")}</p>
              <p className="font-medium">{formatter.format(customer.creditLimit)}</p>
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">{t("portalAccess")}</p>
            <Badge variant={customer.portalAccess ? "default" : "secondary"}>
              {customer.portalAccess ? t("enabled") : t("disabled")}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Order History and Balance */}
      <CustomerHistory customerId={customer.id} locale={locale} />
    </div>
  );
}
