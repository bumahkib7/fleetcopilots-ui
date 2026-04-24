"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/language-switcher";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";

export default function Home() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      router.push(`/${locale}/dashboard`);
    }
  }, [isAuthenticated, locale, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <div className="absolute top-8 right-8">
        <LanguageSwitcher />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <h1 className="mb-6 text-6xl font-bold tracking-tight">
          {t("home.title")}
        </h1>
        <p className="mb-8 text-xl text-slate-600 dark:text-slate-400">
          {t("home.subtitle")}
        </p>
        <div className="flex justify-center gap-4">
          <Link href={`/${locale}/auth/login`}>
            <Button size="lg">{t("common.signIn")}</Button>
          </Link>
          <Link href={`/${locale}/auth/register`}>
            <Button size="lg" variant="outline">
              {t("common.getStarted")}
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
