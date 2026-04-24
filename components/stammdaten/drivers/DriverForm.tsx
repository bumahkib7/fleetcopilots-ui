// ============================================================================
// DriverForm - Driver CRUD form
// ============================================================================

"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCreateDriver, useUpdateDriver } from "@/hooks/use-drivers";
import type { Driver, CreateDriverRequest, UpdateDriverRequest, DriverStatus } from "@/types/api";

// ----------------------------------------------------------------------------
// DriverForm Component
// ----------------------------------------------------------------------------

interface DriverFormProps {
  driver?: Driver;
  locale?: "de" | "en";
}

type FormData = {
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: DriverStatus;
};

export function DriverForm({ driver, locale = "de" }: DriverFormProps) {
  const router = useRouter();
  const t = useTranslations("stammdaten.drivers.form");
  const tStatuses = useTranslations("stammdaten.drivers.statuses");
  const isEdit = !!driver;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: driver
      ? {
          employeeId: driver.employeeId,
          firstName: driver.firstName,
          lastName: driver.lastName,
          email: driver.email,
          phone: driver.phone,
          status: driver.status,
        }
      : {
          employeeId: "",
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          status: "AVAILABLE",
        },
  });

  const createMutation = useCreateDriver();
  const updateMutation = useUpdateDriver();

  const onSubmit = async (data: FormData) => {
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({
          id: driver.id,
          data: data as UpdateDriverRequest,
        });
      } else {
        await createMutation.mutateAsync(data as CreateDriverRequest);
      }
      router.push(`/${locale}/dashboard/masterdata/drivers`);
    } catch (error) {
      console.error("Failed to save driver:", error);
    }
  };

  const status = watch("status");
  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? t("editTitle") : t("createTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employeeId">{t("employeeId")}</Label>
              <Input
                id="employeeId"
                {...register("employeeId", { required: true })}
                disabled={isPending}
              />
              {errors.employeeId && (
                <p className="text-sm text-destructive">{t("requiredField")}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">{t("status")}</Label>
              <Select
                value={status}
                onValueChange={(value) => setValue("status", value as DriverStatus)}
                disabled={isPending}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AVAILABLE">{tStatuses("AVAILABLE")}</SelectItem>
                  <SelectItem value="ON_DUTY">{tStatuses("ON_DUTY")}</SelectItem>
                  <SelectItem value="OFF_DUTY">{tStatuses("OFF_DUTY")}</SelectItem>
                  <SelectItem value="ON_LEAVE">{tStatuses("ON_LEAVE")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">{t("firstName")}</Label>
              <Input
                id="firstName"
                {...register("firstName", { required: true })}
                disabled={isPending}
              />
              {errors.firstName && (
                <p className="text-sm text-destructive">{t("requiredField")}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastName">{t("lastName")}</Label>
              <Input
                id="lastName"
                {...register("lastName", { required: true })}
                disabled={isPending}
              />
              {errors.lastName && (
                <p className="text-sm text-destructive">{t("requiredField")}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t("email")}</Label>
              <Input
                id="email"
                type="email"
                {...register("email", { required: true })}
                disabled={isPending}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{t("requiredField")}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">{t("phone")}</Label>
              <Input
                id="phone"
                {...register("phone", { required: true })}
                disabled={isPending}
              />
              {errors.phone && (
                <p className="text-sm text-destructive">{t("requiredField")}</p>
              )}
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
          {t("cancel")}
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? (isEdit ? t("updating") : t("creating")) : t("save")}
        </Button>
      </div>
    </form>
  );
}
