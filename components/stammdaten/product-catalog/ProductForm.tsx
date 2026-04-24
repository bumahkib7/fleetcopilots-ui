// ============================================================================
// Product Form Component - Stammdaten
// ============================================================================

"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import type { CreateProductRequest, ProductResponse, ProductAttributeDTO } from "@/types/stammdaten";
import { AttributeEditor } from "./AttributeEditor";
import { useState } from "react";

const productFormSchema = z.object({
  productCode: z.string().min(1, "SKU ist erforderlich"),
  productName: z.string().min(1, "Produktname ist erforderlich"),
  description: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  unitOfMeasure: z.string().default("PIECE"),
  unitsPerBase: z.number().min(1).default(1),
  weightKg: z.number().min(0).optional().nullable(),
  volumeM3: z.number().min(0).optional().nullable(),
  lengthCm: z.number().min(0).optional().nullable(),
  widthCm: z.number().min(0).optional().nullable(),
  heightCm: z.number().min(0).optional().nullable(),
  stackable: z.boolean().default(true),
  maxStackHeight: z.number().min(0).optional().nullable(),
  temperatureMin: z.number().optional().nullable(),
  temperatureMax: z.number().optional().nullable(),
  requiresRefrigeration: z.boolean().default(false),
  isHazmat: z.boolean().default(false),
  hazmatClass: z.string().optional().nullable(),
  unNumber: z.string().regex(/^\d{4}$/, "UN-Nummer muss 4 Ziffern haben").optional().nullable().or(z.literal("")),
  shelfLifeDays: z.number().min(0).optional().nullable(),
  handlingInstructions: z.string().optional().nullable(),
  hsCode: z.string().regex(/^\d{6,10}$/, "HS-Code muss 6-10 Ziffern haben").optional().nullable().or(z.literal("")),
  countryOfOrigin: z.string().optional().nullable(),
  manufacturer: z.string().optional().nullable(),
}).refine((data) => {
  if (data.temperatureMin !== null && data.temperatureMin !== undefined &&
      data.temperatureMax !== null && data.temperatureMax !== undefined) {
    return data.temperatureMin < data.temperatureMax;
  }
  return true;
}, {
  message: "Minimale Temperatur muss kleiner als maximale Temperatur sein",
  path: ["temperatureMin"],
});

type ProductFormValues = z.infer<typeof productFormSchema>;

interface ProductFormProps {
  product?: ProductResponse | null;
  onSubmit: (data: CreateProductRequest) => Promise<void>;
  isSubmitting?: boolean;
}

export function ProductForm({ product, onSubmit, isSubmitting = false }: ProductFormProps) {
  const t = useTranslations("stammdaten.products.form");
  const [attributes, setAttributes] = useState<ProductAttributeDTO[]>(product?.attributes || []);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      productCode: product?.productCode || "",
      productName: product?.productName || "",
      description: product?.description || null,
      categoryId: product?.categoryId || null,
      unitOfMeasure: product?.unitOfMeasure || "PIECE",
      unitsPerBase: product?.unitsPerBase || 1,
      weightKg: product?.weightKg || null,
      volumeM3: product?.volumeM3 || null,
      lengthCm: product?.lengthCm || null,
      widthCm: product?.widthCm || null,
      heightCm: product?.heightCm || null,
      stackable: product?.stackable ?? true,
      maxStackHeight: product?.maxStackHeight || null,
      temperatureMin: product?.temperatureMin || null,
      temperatureMax: product?.temperatureMax || null,
      requiresRefrigeration: product?.requiresRefrigeration || false,
      isHazmat: product?.isHazmat || false,
      hazmatClass: product?.hazmatClass || null,
      unNumber: product?.unNumber || null,
      shelfLifeDays: product?.shelfLifeDays || null,
      handlingInstructions: product?.handlingInstructions || null,
      hsCode: product?.hsCode || null,
      countryOfOrigin: product?.countryOfOrigin || null,
      manufacturer: product?.manufacturer || null,
    },
  });

  const handleSubmit = async (data: ProductFormValues) => {
    await onSubmit({
      ...data,
      attributes,
      packaging: [],
    });
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <Tabs defaultValue="general" className="w-full">
        <TabsList>
          <TabsTrigger value="general">{t("tabs.general")}</TabsTrigger>
          <TabsTrigger value="dimensions">{t("tabs.dimensions")}</TabsTrigger>
          <TabsTrigger value="hazmat">{t("tabs.hazmat")}</TabsTrigger>
          <TabsTrigger value="attributes">{t("tabs.attributes")}</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("sections.basicInfo")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="productCode">{t("fields.productCode")}</Label>
                  <Input
                    id="productCode"
                    {...form.register("productCode")}
                    disabled={isSubmitting}
                  />
                  {form.formState.errors.productCode && (
                    <p className="text-sm text-destructive mt-1">
                      {form.formState.errors.productCode.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="productName">{t("fields.productName")}</Label>
                  <Input
                    id="productName"
                    {...form.register("productName")}
                    disabled={isSubmitting}
                  />
                  {form.formState.errors.productName && (
                    <p className="text-sm text-destructive mt-1">
                      {form.formState.errors.productName.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="description">{t("fields.description")}</Label>
                <Textarea
                  id="description"
                  {...form.register("description")}
                  disabled={isSubmitting}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="unitOfMeasure">{t("fields.unitOfMeasure")}</Label>
                  <Select
                    value={form.watch("unitOfMeasure") || "PIECE"}
                    onValueChange={(value) => form.setValue("unitOfMeasure", value || "PIECE")}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PIECE">Stück</SelectItem>
                      <SelectItem value="BOX">Karton</SelectItem>
                      <SelectItem value="PALLET">Palette</SelectItem>
                      <SelectItem value="KG">Kilogramm</SelectItem>
                      <SelectItem value="LITER">Liter</SelectItem>
                      <SelectItem value="M3">Kubikmeter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="manufacturer">{t("fields.manufacturer")}</Label>
                  <Input
                    id="manufacturer"
                    {...form.register("manufacturer")}
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="dimensions" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("sections.dimensions")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="weightKg">{t("fields.weightKg")}</Label>
                  <Input
                    id="weightKg"
                    type="number"
                    step="0.01"
                    {...form.register("weightKg", { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <Label htmlFor="volumeM3">{t("fields.volumeM3")}</Label>
                  <Input
                    id="volumeM3"
                    type="number"
                    step="0.001"
                    {...form.register("volumeM3", { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="lengthCm">{t("fields.lengthCm")}</Label>
                  <Input
                    id="lengthCm"
                    type="number"
                    step="0.1"
                    {...form.register("lengthCm", { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <Label htmlFor="widthCm">{t("fields.widthCm")}</Label>
                  <Input
                    id="widthCm"
                    type="number"
                    step="0.1"
                    {...form.register("widthCm", { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <Label htmlFor="heightCm">{t("fields.heightCm")}</Label>
                  <Input
                    id="heightCm"
                    type="number"
                    step="0.1"
                    {...form.register("heightCm", { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="stackable"
                  checked={form.watch("stackable")}
                  onCheckedChange={(checked) => form.setValue("stackable", checked)}
                />
                <Label htmlFor="stackable">{t("fields.stackable")}</Label>
              </div>

              {form.watch("stackable") && (
                <div>
                  <Label htmlFor="maxStackHeight">{t("fields.maxStackHeight")}</Label>
                  <Input
                    id="maxStackHeight"
                    type="number"
                    {...form.register("maxStackHeight", { valueAsNumber: true })}
                    disabled={isSubmitting}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("sections.temperature")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="requiresRefrigeration"
                  checked={form.watch("requiresRefrigeration")}
                  onCheckedChange={(checked) => form.setValue("requiresRefrigeration", checked)}
                />
                <Label htmlFor="requiresRefrigeration">{t("fields.requiresRefrigeration")}</Label>
              </div>

              {form.watch("requiresRefrigeration") && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="temperatureMin">{t("fields.temperatureMin")}</Label>
                    <Input
                      id="temperatureMin"
                      type="number"
                      step="0.1"
                      {...form.register("temperatureMin", { valueAsNumber: true })}
                      disabled={isSubmitting}
                    />
                  </div>
                  <div>
                    <Label htmlFor="temperatureMax">{t("fields.temperatureMax")}</Label>
                    <Input
                      id="temperatureMax"
                      type="number"
                      step="0.1"
                      {...form.register("temperatureMax", { valueAsNumber: true })}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              )}
              {form.formState.errors.temperatureMin && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {form.formState.errors.temperatureMin.message}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hazmat" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("sections.hazmat")}</CardTitle>
              <CardDescription>{t("sections.hazmatDescription")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="isHazmat"
                  checked={form.watch("isHazmat")}
                  onCheckedChange={(checked) => form.setValue("isHazmat", checked)}
                />
                <Label htmlFor="isHazmat">{t("fields.isHazmat")}</Label>
              </div>

              {form.watch("isHazmat") && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="hazmatClass">{t("fields.hazmatClass")}</Label>
                    <Input
                      id="hazmatClass"
                      {...form.register("hazmatClass")}
                      placeholder="z.B. 3, 4.1, 6.1"
                      disabled={isSubmitting}
                    />
                  </div>
                  <div>
                    <Label htmlFor="unNumber">{t("fields.unNumber")}</Label>
                    <Input
                      id="unNumber"
                      {...form.register("unNumber")}
                      placeholder="z.B. 1203"
                      maxLength={4}
                      disabled={isSubmitting}
                    />
                    {form.formState.errors.unNumber && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.unNumber.message}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="hsCode">{t("fields.hsCode")}</Label>
                <Input
                  id="hsCode"
                  {...form.register("hsCode")}
                  placeholder="6-10 Ziffern"
                  disabled={isSubmitting}
                />
                {form.formState.errors.hsCode && (
                  <p className="text-sm text-destructive mt-1">
                    {form.formState.errors.hsCode.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attributes" className="mt-4">
          <AttributeEditor attributes={attributes} onChange={setAttributes} />
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t("actions.saving") : t("actions.save")}
        </Button>
      </div>
    </form>
  );
}
