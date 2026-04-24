"use client";

// ============================================================================
// User Management - Create New User Page
// ============================================================================

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { UserForm, type UserFormData } from "@/components/administration/user-form";
import { useCreateUser } from "@/lib/hooks/use-admin-users";
import { toast } from "sonner";

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export default function NewUserPage() {
  const t = useTranslations("administration.users");
  const router = useRouter();
  const createUser = useCreateUser();

  const handleSubmit = async (data: UserFormData) => {
    try {
      await createUser.mutateAsync({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone || undefined,
        role: data.role,
        status: data.status,
      });
      toast.success(t("messages.createSuccess"));
      router.push("/dashboard/admin/users");
    } catch {
      toast.error(t("messages.createFailed"));
      throw new Error("Create failed");
    }
  };

  const handleCancel = () => {
    router.push("/dashboard/admin/users");
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col gap-4"
      >
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/dashboard/admin/users")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <UserPlus className="h-8 w-8" />
              {t("new.title")}
            </h1>
            <p className="mt-1 text-muted-foreground">{t("new.subtitle")}</p>
          </div>
        </div>

        {/* Info Card */}
        <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
          <CardHeader>
            <CardTitle className="text-blue-900 dark:text-blue-100">
              {t("new.info.title")}
            </CardTitle>
            <CardDescription className="text-blue-800 dark:text-blue-200">
              {t("new.info.description")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-blue-900 dark:text-blue-100">
              <li>• {t("new.info.point1")}</li>
              <li>• {t("new.info.point2")}</li>
              <li>• {t("new.info.point3")}</li>
            </ul>
          </CardContent>
        </Card>

        {/* Form */}
        <div className="max-w-3xl">
          <UserForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={createUser.isPending}
          />
        </div>
      </motion.div>
    </div>
  );
}
