// ============================================================================
// CustomerForm - Customer CRUD form
// ============================================================================

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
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
import { Separator } from "@/components/ui/separator";
import {
  useCreateCustomer,
  useUpdateCustomer,
} from "@/lib/hooks/stammdaten/use-customers";
import type {
  Customer,
  CreateCustomerRequest,
  UpdateCustomerRequest,
  CustomerType,
  PaymentTerms,
  Address,
  CustomerContact,
} from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// Form Type
// ----------------------------------------------------------------------------

type FormData = {
  type: CustomerType;
  name: string;
  companyName?: string;
  taxId?: string;
  firstName?: string;
  lastName?: string;
  // Main address
  street: string;
  city: string;
  postalCode: string;
  country: string;
  state?: string;
  // Billing address
  useDifferentBillingAddress: boolean;
  billingStreet?: string;
  billingCity?: string;
  billingPostalCode?: string;
  billingCountry?: string;
  billingState?: string;
  // Contact
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  // Payment
  paymentTerms: PaymentTerms;
  creditLimit: number;
  portalAccess: boolean;
};

// ----------------------------------------------------------------------------
// CustomerForm Component
// ----------------------------------------------------------------------------

interface CustomerFormProps {
  customer?: Customer;
  locale?: "de" | "en";
}

export function CustomerForm({ customer, locale = "de" }: CustomerFormProps) {
  const router = useRouter();
  const t = useTranslations("stammdaten.customers.form");
  const tTypes = useTranslations("stammdaten.customers.types");
  const tPaymentTerms = useTranslations("stammdaten.customers.paymentTermsOptions");
  const isEdit = !!customer;

  const [useDifferentBilling, setUseDifferentBilling] = useState(
    !!customer?.billingAddress
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: customer
      ? {
          type: customer.type,
          name: customer.name,
          companyName: customer.companyName,
          taxId: customer.taxId,
          firstName: customer.firstName,
          lastName: customer.lastName,
          street: customer.address.street,
          city: customer.address.city,
          postalCode: customer.address.postalCode,
          country: customer.address.country,
          state: customer.address.state,
          useDifferentBillingAddress: !!customer.billingAddress,
          billingStreet: customer.billingAddress?.street,
          billingCity: customer.billingAddress?.city,
          billingPostalCode: customer.billingAddress?.postalCode,
          billingCountry: customer.billingAddress?.country,
          billingState: customer.billingAddress?.state,
          contactName: customer.contacts[0]?.name || "",
          contactEmail: customer.contacts[0]?.email || "",
          contactPhone: customer.contacts[0]?.phone || "",
          paymentTerms: customer.paymentTerms,
          creditLimit: customer.creditLimit,
          portalAccess: customer.portalAccess,
        }
      : {
          type: "BUSINESS",
          name: "",
          street: "",
          city: "",
          postalCode: "",
          country: "Deutschland",
          useDifferentBillingAddress: false,
          contactName: "",
          contactEmail: "",
          contactPhone: "",
          paymentTerms: "NET_30",
          creditLimit: 10000,
          portalAccess: false,
        },
  });

  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();

  const customerType = watch("type");
  const portalAccess = watch("portalAccess");

  const onSubmit = async (data: FormData) => {
    try {
      const address: Address = {
        street: data.street,
        city: data.city,
        postalCode: data.postalCode,
        country: data.country,
        state: data.state,
      };

      const billingAddress: Address | undefined = useDifferentBilling
        ? {
            street: data.billingStreet || "",
            city: data.billingCity || "",
            postalCode: data.billingPostalCode || "",
            country: data.billingCountry || "",
            state: data.billingState,
          }
        : undefined;

      const contacts: Omit<CustomerContact, "id">[] = [
        {
          type: "GENERAL",
          name: data.contactName,
          email: data.contactEmail,
          phone: data.contactPhone,
          isPrimary: true,
        },
      ];

      if (isEdit) {
        const updateData: UpdateCustomerRequest = {
          name: data.name,
          type: data.type,
          companyName: data.companyName,
          taxId: data.taxId,
          firstName: data.firstName,
          lastName: data.lastName,
          address,
          billingAddress,
          contacts: contacts as CustomerContact[],
          paymentTerms: data.paymentTerms,
          creditLimit: data.creditLimit,
          portalAccess: data.portalAccess,
        };
        await updateMutation.mutateAsync({ id: customer.id, data: updateData });
      } else {
        const createData: CreateCustomerRequest = {
          name: data.name,
          type: data.type,
          companyName: data.companyName,
          taxId: data.taxId,
          firstName: data.firstName,
          lastName: data.lastName,
          address,
          billingAddress,
          contacts,
          paymentTerms: data.paymentTerms,
          creditLimit: data.creditLimit,
          portalAccess: data.portalAccess,
        };
        await createMutation.mutateAsync(createData);
      }
      router.push(`/${locale}/dashboard/masterdata/customers`);
    } catch (error) {
      console.error("Failed to save customer:", error);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* General Information */}
      <Card>
        <CardHeader>
          <CardTitle>{t("generalInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">{t("customerType")}</Label>
              <Select
                value={customerType}
                onValueChange={(value) => setValue("type", value as CustomerType)}
                disabled={isPending}
              >
                <SelectTrigger id="type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BUSINESS">{tTypes("BUSINESS")}</SelectItem>
                  <SelectItem value="PRIVATE">{tTypes("PRIVATE")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">{t("name")}</Label>
              <Input
                id="name"
                {...register("name", { required: true })}
                disabled={isPending}
              />
              {errors.name && <p className="text-sm text-destructive">{t("required")}</p>}
            </div>
          </div>

          {customerType === "BUSINESS" && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">{t("companyName")}</Label>
                <Input
                  id="companyName"
                  {...register("companyName", { required: customerType === "BUSINESS" })}
                  disabled={isPending}
                />
                {errors.companyName && (
                  <p className="text-sm text-destructive">{t("required")}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="taxId">{t("taxId")}</Label>
                <Input id="taxId" {...register("taxId")} disabled={isPending} />
              </div>
            </div>
          )}

          {customerType === "PRIVATE" && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">{t("firstName")}</Label>
                <Input
                  id="firstName"
                  {...register("firstName", { required: customerType === "PRIVATE" })}
                  disabled={isPending}
                />
                {errors.firstName && (
                  <p className="text-sm text-destructive">{t("required")}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName">{t("lastName")}</Label>
                <Input
                  id="lastName"
                  {...register("lastName", { required: customerType === "PRIVATE" })}
                  disabled={isPending}
                />
                {errors.lastName && <p className="text-sm text-destructive">{t("required")}</p>}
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
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="street">{t("street")}</Label>
              <Input
                id="street"
                {...register("street", { required: true })}
                disabled={isPending}
              />
              {errors.street && <p className="text-sm text-destructive">{t("required")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">{t("city")}</Label>
              <Input
                id="city"
                {...register("city", { required: true })}
                disabled={isPending}
              />
              {errors.city && <p className="text-sm text-destructive">{t("required")}</p>}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="postalCode">{t("postalCode")}</Label>
              <Input
                id="postalCode"
                {...register("postalCode", { required: true })}
                disabled={isPending}
              />
              {errors.postalCode && (
                <p className="text-sm text-destructive">{t("required")}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="country">{t("country")}</Label>
              <Input
                id="country"
                {...register("country", { required: true })}
                disabled={isPending}
              />
              {errors.country && <p className="text-sm text-destructive">{t("required")}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="state">{t("state")}</Label>
              <Input id="state" {...register("state")} disabled={isPending} />
            </div>
          </div>

          <Separator />

          <div className="flex items-center space-x-2">
            <Checkbox
              id="useDifferentBilling"
              checked={useDifferentBilling}
              onCheckedChange={(checked) => {
                setUseDifferentBilling(checked === true);
                setValue("useDifferentBillingAddress", checked === true);
              }}
              disabled={isPending}
            />
            <Label htmlFor="useDifferentBilling" className="cursor-pointer">
              {t("useDifferentBillingAddress")}
            </Label>
          </div>

          {useDifferentBilling && (
            <div className="space-y-4 pl-6 border-l-2">
              <h4 className="font-medium">{t("billingAddress")}</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="billingStreet">{t("street")}</Label>
                  <Input
                    id="billingStreet"
                    {...register("billingStreet")}
                    disabled={isPending}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="billingCity">{t("city")}</Label>
                  <Input
                    id="billingCity"
                    {...register("billingCity")}
                    disabled={isPending}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="billingPostalCode">{t("postalCode")}</Label>
                  <Input
                    id="billingPostalCode"
                    {...register("billingPostalCode")}
                    disabled={isPending}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="billingCountry">{t("country")}</Label>
                  <Input
                    id="billingCountry"
                    {...register("billingCountry")}
                    disabled={isPending}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="billingState">{t("state")}</Label>
                  <Input
                    id="billingState"
                    {...register("billingState")}
                    disabled={isPending}
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle>{t("contactInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contactName">{t("contactName")}</Label>
              <Input
                id="contactName"
                {...register("contactName", { required: true })}
                disabled={isPending}
              />
              {errors.contactName && (
                <p className="text-sm text-destructive">{t("required")}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactEmail">{t("contactEmail")}</Label>
              <Input
                id="contactEmail"
                type="email"
                {...register("contactEmail", { required: true })}
                disabled={isPending}
              />
              {errors.contactEmail && (
                <p className="text-sm text-destructive">{t("required")}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactPhone">{t("contactPhone")}</Label>
              <Input
                id="contactPhone"
                {...register("contactPhone", { required: true })}
                disabled={isPending}
              />
              {errors.contactPhone && (
                <p className="text-sm text-destructive">{t("required")}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Information */}
      <Card>
        <CardHeader>
          <CardTitle>{t("paymentInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="paymentTerms">{t("paymentTerms")}</Label>
              <Select
                value={watch("paymentTerms")}
                onValueChange={(value) => setValue("paymentTerms", value as PaymentTerms)}
                disabled={isPending}
              >
                <SelectTrigger id="paymentTerms">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NET_30">{tPaymentTerms("NET_30")}</SelectItem>
                  <SelectItem value="NET_60">{tPaymentTerms("NET_60")}</SelectItem>
                  <SelectItem value="NET_90">{tPaymentTerms("NET_90")}</SelectItem>
                  <SelectItem value="PREPAID">{tPaymentTerms("PREPAID")}</SelectItem>
                  <SelectItem value="COD">{tPaymentTerms("COD")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="creditLimit">{t("creditLimit")}</Label>
              <Input
                id="creditLimit"
                type="number"
                step="0.01"
                {...register("creditLimit", { required: true, valueAsNumber: true })}
                disabled={isPending}
              />
              {errors.creditLimit && (
                <p className="text-sm text-destructive">{t("required")}</p>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="portalAccess"
              checked={portalAccess}
              onCheckedChange={(checked) => setValue("portalAccess", checked === true)}
              disabled={isPending}
            />
            <Label htmlFor="portalAccess" className="cursor-pointer">
              {t("portalAccess")}
            </Label>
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
          {t("cancel")}
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? (isEdit ? t("updating") : t("creating")) : t("save")}
        </Button>
      </div>
    </form>
  );
}
