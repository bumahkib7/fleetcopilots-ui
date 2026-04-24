// ============================================================================
// DriverDocuments - Driver license and document management
// ============================================================================

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useAddDriverLicense,
  useDeleteDriverLicense,
  useUploadDriverDocument,
  useDeleteDriverDocument,
} from "@/hooks/use-drivers";
import type {
  Driver,
  LicenseType,
  DocumentType,
  AddDriverLicenseRequest,
  UploadDriverDocumentRequest,
} from "@/types/api";

// ----------------------------------------------------------------------------
// License Form Dialog
// ----------------------------------------------------------------------------

function AddLicenseDialog({
  driverId,
  locale = "de",
}: {
  driverId: string;
  locale?: "de" | "en";
}) {
  const t = useTranslations("stammdaten.drivers.documents");
  const [open, setOpen] = useState(false);
  const addLicenseMutation = useAddDriverLicense();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
  } = useForm<AddDriverLicenseRequest>({
    defaultValues: {
      type: "B",
      number: "",
      issuedDate: "",
      expiryDate: "",
      issuingAuthority: "",
      isPrimary: false,
    },
  });

  const licenseType = watch("type");

  const onSubmit = async (data: AddDriverLicenseRequest) => {
    try {
      await addLicenseMutation.mutateAsync({ driverId, data });
      reset();
      setOpen(false);
    } catch (error) {
      console.error("Failed to add license:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button>{t("addLicense")}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("addLicense")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="licenseType">{t("licenseType")}</Label>
            <Select value={licenseType} onValueChange={(value) => setValue("type", value as LicenseType)}>
              <SelectTrigger id="licenseType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["B", "C", "C1", "CE", "C1E", "D", "D1", "DE", "D1E"].map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="number">{t("licenseNumber")}</Label>
            <Input id="number" {...register("number", { required: true })} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="issuedDate">{t("issuedDate")}</Label>
              <Input id="issuedDate" type="date" {...register("issuedDate", { required: true })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiryDate">{t("expiryDate")}</Label>
              <Input id="expiryDate" type="date" {...register("expiryDate", { required: true })} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="issuingAuthority">{t("issuingAuthority")}</Label>
            <Input id="issuingAuthority" {...register("issuingAuthority")} />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isPrimary"
              {...register("isPrimary")}
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="isPrimary">{t("isPrimary")}</Label>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t("cancel")}
            </Button>
            <Button type="submit" disabled={addLicenseMutation.isPending}>
              {t("save")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ----------------------------------------------------------------------------
// Document Upload Dialog
// ----------------------------------------------------------------------------

function UploadDocumentDialog({
  driverId,
  locale = "de",
}: {
  driverId: string;
  locale?: "de" | "en";
}) {
  const t = useTranslations("stammdaten.drivers.documents");
  const tDocTypes = useTranslations("stammdaten.drivers.documents.documentTypes");
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const uploadMutation = useUploadDriverDocument();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
  } = useForm<Omit<UploadDriverDocumentRequest, "file">>({
    defaultValues: {
      type: "ID_CARD",
      name: "",
      expiryDate: "",
    },
  });

  const documentType = watch("type");

  const onSubmit = async (data: Omit<UploadDriverDocumentRequest, "file">) => {
    if (!file) return;

    try {
      await uploadMutation.mutateAsync({
        driverId,
        data: { ...data, file },
      });
      reset();
      setFile(null);
      setOpen(false);
    } catch (error) {
      console.error("Failed to upload document:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button>{t("addDocument")}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("addDocument")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="documentType">{t("documentType")}</Label>
            <Select value={documentType} onValueChange={(value) => setValue("type", value as DocumentType)}>
              <SelectTrigger id="documentType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ID_CARD">{tDocTypes("ID_CARD")}</SelectItem>
                <SelectItem value="PASSPORT">{tDocTypes("PASSPORT")}</SelectItem>
                <SelectItem value="MEDICAL_CERTIFICATE">{tDocTypes("MEDICAL_CERTIFICATE")}</SelectItem>
                <SelectItem value="QUALIFICATION_CARD">{tDocTypes("QUALIFICATION_CARD")}</SelectItem>
                <SelectItem value="OTHER">{tDocTypes("OTHER")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">{t("documentName")}</Label>
            <Input id="name" {...register("name", { required: true })} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="file">{t("selectFile")}</Label>
            <Input
              id="file"
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="expiryDate">{t("expiryDate")}</Label>
            <Input id="expiryDate" type="date" {...register("expiryDate")} />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t("cancel")}
            </Button>
            <Button type="submit" disabled={uploadMutation.isPending}>
              {t("upload")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ----------------------------------------------------------------------------
// DriverDocuments Component
// ----------------------------------------------------------------------------

interface DriverDocumentsProps {
  driver: Driver;
  locale?: "de" | "en";
}

export function DriverDocuments({ driver, locale = "de" }: DriverDocumentsProps) {
  const t = useTranslations("stammdaten.drivers.documents");
  const tDocTypes = useTranslations("stammdaten.drivers.documents.documentTypes");
  const deleteLicenseMutation = useDeleteDriverLicense();
  const deleteDocumentMutation = useDeleteDriverDocument();

  const handleDeleteLicense = async (licenseId: string) => {
    if (!confirm(t("confirmDeleteLicense"))) return;
    try {
      await deleteLicenseMutation.mutateAsync({ driverId: driver.id, licenseId });
    } catch (error) {
      console.error("Failed to delete license:", error);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (!confirm(t("confirmDeleteDocument"))) return;
    try {
      await deleteDocumentMutation.mutateAsync({ driverId: driver.id, documentId });
    } catch (error) {
      console.error("Failed to delete document:", error);
    }
  };

  const isExpired = (date: string) => new Date(date) < new Date();

  return (
    <div className="space-y-6">
      {/* Licenses Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{t("licenses")}</CardTitle>
          <AddLicenseDialog driverId={driver.id} locale={locale} />
        </CardHeader>
        <CardContent>
          {driver.licenses?.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("licenseType")}</TableHead>
                  <TableHead>{t("licenseNumber")}</TableHead>
                  <TableHead>{t("expiryDate")}</TableHead>
                  <TableHead>{t("actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {driver.licenses.map((license) => (
                  <TableRow key={license.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {license.type}
                        {license.isPrimary && <Badge variant="secondary">{t("primary")}</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>{license.number}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {new Date(license.expiryDate).toLocaleDateString()}
                        {isExpired(license.expiryDate) && (
                          <Badge variant="destructive">{t("expired")}</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteLicense(license.id)}
                      >
                        {t("delete")}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground">{t("noLicenses")}</p>
          )}
        </CardContent>
      </Card>

      {/* Documents Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{t("documents")}</CardTitle>
          <UploadDocumentDialog driverId={driver.id} locale={locale} />
        </CardHeader>
        <CardContent>
          {driver.documents?.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("documentType")}</TableHead>
                  <TableHead>{t("documentName")}</TableHead>
                  <TableHead>{t("expiryDate")}</TableHead>
                  <TableHead>{t("actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {driver.documents.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell>{tDocTypes(doc.type)}</TableCell>
                    <TableCell>
                      <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        {doc.name}
                      </a>
                    </TableCell>
                    <TableCell>
                      {doc.expiryDate ? (
                        <div className="flex items-center gap-2">
                          {new Date(doc.expiryDate).toLocaleDateString()}
                          {isExpired(doc.expiryDate) && (
                            <Badge variant="destructive">{t("expired")}</Badge>
                          )}
                        </div>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteDocument(doc.id)}
                      >
                        {t("delete")}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground">{t("noDocuments")}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
