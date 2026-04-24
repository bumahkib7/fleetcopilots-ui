// ============================================================================
// CompanyTable - Companies list with search and actions
// ============================================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2 as BuildingIcon, Edit, Trash2, Plus } from "lucide-react";
import { useCompanies, useDeleteCompany } from "@/hooks/use-companies";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useTranslations } from "next-intl";

// ----------------------------------------------------------------------------
// CompanyTable Component
// ----------------------------------------------------------------------------

interface CompanyTableProps {
  locale?: "de" | "en";
}

export function CompanyTable({ locale = "de" }: CompanyTableProps) {
  const router = useRouter();
  const t = useTranslations();
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useCompanies(search ? { search } : undefined);
  const deleteMutation = useDeleteCompany();

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      setDeleteId(null);
    } catch (error) {
      console.error("Failed to delete company:", error);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BuildingIcon className="h-6 w-6" />
              <CardTitle>{t("stammdaten.companies.title")}</CardTitle>
            </div>
            <Button onClick={() => router.push(`/${locale}/dashboard/masterdata/companies/new`)}>
              <Plus className="mr-2 h-4 w-4" />
              {t("stammdaten.companies.addNew")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Input
              placeholder={t("stammdaten.companies.search")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-md"
            />
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("stammdaten.companies.name")}</TableHead>
                  <TableHead>{t("stammdaten.companies.taxId")}</TableHead>
                  <TableHead>{t("stammdaten.companies.legalForm")}</TableHead>
                  <TableHead>{t("stammdaten.companies.city")}</TableHead>
                  <TableHead>{t("stammdaten.companies.country")}</TableHead>
                  <TableHead>{t("stammdaten.companies.contacts")}</TableHead>
                  <TableHead className="text-right">{t("stammdaten.companies.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center">
                      {t("stammdaten.companies.loading")}
                    </TableCell>
                  </TableRow>
                ) : data?.data.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center">
                      {t("stammdaten.companies.noData")}
                    </TableCell>
                  </TableRow>
                ) : (
                  data?.data.map((company) => (
                    <TableRow
                      key={company.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => router.push(`/${locale}/dashboard/masterdata/companies/${company.id}`)}
                    >
                      <TableCell className="font-medium">{company.name}</TableCell>
                      <TableCell>{company.taxId || "-"}</TableCell>
                      <TableCell>
                        {company.legalForm ? t(`stammdaten.companies.legalForms.${company.legalForm}`) : "-"}
                      </TableCell>
                      <TableCell>{company.address?.city || "-"}</TableCell>
                      <TableCell>{company.address?.country || "-"}</TableCell>
                      <TableCell>
                        {company.contacts?.length || 0}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/${locale}/dashboard/masterdata/companies/${company.id}`);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteId(company.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("stammdaten.companies.deleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("stammdaten.companies.deleteDescription")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("stammdaten.companies.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>{t("stammdaten.companies.confirm")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
