"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth-store";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { useTranslations, useLocale } from "next-intl";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

export default function LoginPage() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations();
  const { login, isLoading, isAuthenticated } = useAuthStore();
  const [formData, setFormData] = useState<LoginInput>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Partial<LoginInput>>({});
  const [showPassword, setShowPassword] = useState(false);
  useEffect(() => {
    if (isAuthenticated) {
      // Get the effective locale from auth store
      const effectiveLocale = useAuthStore.getState().getEffectiveLocale();

      // Redirect to dashboard with effective locale
      router.push(`/${effectiveLocale}/dashboard`);
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    console.log("[Login] Form submitted", { email: formData.email });

    const result = loginSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: Partial<LoginInput> = {};
      result.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          fieldErrors[issue.path[0] as keyof LoginInput] = issue.message;
        }
      });
      setErrors(fieldErrors);
      console.log("[Login] Validation failed", fieldErrors);
      return;
    }

    try {
      console.log("[Login] Calling login API...");
      await login(formData.email, formData.password);

      console.log("[Login] Login successful!");
      const authState = useAuthStore.getState();
      console.log("[Login] Auth state:", {
        user: authState.user,
        company: authState.company,
        isAuthenticated: authState.isAuthenticated
      });

      toast.success(t("auth.login.successMessage"));

      // Get the effective locale after login
      const effectiveLocale = authState.getEffectiveLocale();
      console.log("[Login] Effective locale:", effectiveLocale);

      // Refresh router to clear any stale cache
      router.refresh();

      const targetUrl = `/${effectiveLocale}/dashboard`;
      console.log("[Login] Redirecting to:", targetUrl);

      // Navigate to dashboard with effective locale
      router.push(targetUrl);

      // Force hard navigation if soft navigation fails
      setTimeout(() => {
        if (window.location.pathname.includes('/auth/login')) {
          console.warn("[Login] Soft navigation failed, forcing hard redirect");
          window.location.href = targetUrl;
        } else {
          console.log("[Login] Redirect successful!");
        }
      }, 500);
    } catch (error) {
      console.error("[Login] Login failed:", error);
      toast.error(t("auth.login.errorMessage"));
    }
  };

  return (
    <>
      <div className="absolute top-8 right-8 flex items-center gap-2">
        <ThemeToggle />
        <LanguageSwitcher />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="bg-background/40 backdrop-blur-2xl border-white/10 shadow-2xl">
          <CardHeader className="space-y-1">
            <CardTitle className="text-3xl font-bold tracking-tight">
              {t("auth.login.title")}
            </CardTitle>
            <CardDescription>{t("auth.login.subtitle")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">{t("auth.login.email")}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={t("auth.login.emailPlaceholder")}
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  disabled={isLoading}
                  autoFocus
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">{t("auth.login.password")}</Label>
                  <Link
                    href={`/${locale}/auth/forgot-password`}
                    className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                  >
                    {t("auth.login.forgotPassword")}
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder={t("auth.login.passwordPlaceholder")}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    disabled={isLoading}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 disabled:opacity-50 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                    <span className="sr-only">
                      {showPassword ? "Hide password" : "Show password"}
                    </span>
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-red-500">{errors.password}</p>
                )}
              </div>

              <Button type="submit" className="w-full relative overflow-hidden group" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("auth.login.signingIn")}
                  </>
                ) : (
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {t("auth.login.title")}
                  </span>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm">
              <span className="text-slate-600 dark:text-slate-400">
                {t("auth.login.noAccount")}{" "}
              </span>
              <Link
                href={`/${locale}/auth/register`}
                className="font-medium text-slate-900 hover:underline dark:text-slate-100"
              >
                {t("common.signUp")}
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </>
  );
}
