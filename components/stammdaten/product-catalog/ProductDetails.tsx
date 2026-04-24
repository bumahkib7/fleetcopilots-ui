// ============================================================================
// Product Details Component - Stammdaten
// ============================================================================

"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Snowflake, Package, Ruler } from "lucide-react";
import type { ProductResponse } from "@/types/stammdaten";

interface ProductDetailsProps {
  product: ProductResponse;
}

export function ProductDetails({ product }: ProductDetailsProps) {
  const t = useTranslations("stammdaten.products.details");

  return (
    <div className="space-y-6">
      {/* Status Alerts */}
      <div className="flex gap-2">
        {product.isHazmat && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {t("alerts.hazmat")} - Klasse: {product.hazmatClass}, UN: {product.unNumber}
            </AlertDescription>
          </Alert>
        )}
        {product.requiresRefrigeration && (
          <Alert className="border-blue-500">
            <Snowflake className="h-4 w-4 text-blue-500" />
            <AlertDescription>
              {t("alerts.refrigeration")}: {product.temperatureMin}°C bis {product.temperatureMax}°C
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* General Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            {t("sections.general")}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{t("fields.productCode")}</p>
            <p className="font-medium">{product.productCode}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t("fields.productName")}</p>
            <p className="font-medium">{product.productName}</p>
          </div>
          {product.description && (
            <div className="col-span-2">
              <p className="text-sm text-muted-foreground">{t("fields.description")}</p>
              <p>{product.description}</p>
            </div>
          )}
          <div>
            <p className="text-sm text-muted-foreground">{t("fields.category")}</p>
            <p>{product.categoryPath || product.categoryName || "-"}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t("fields.status")}</p>
            <Badge
              variant={
                product.status === "ACTIVE"
                  ? "default"
                  : product.status === "INACTIVE"
                  ? "secondary"
                  : "destructive"
              }
            >
              {product.status}
            </Badge>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t("fields.unitOfMeasure")}</p>
            <p>{product.unitOfMeasure}</p>
          </div>
          {product.manufacturer && (
            <div>
              <p className="text-sm text-muted-foreground">{t("fields.manufacturer")}</p>
              <p>{product.manufacturer}</p>
            </div>
          )}
          {product.countryOfOrigin && (
            <div>
              <p className="text-sm text-muted-foreground">{t("fields.countryOfOrigin")}</p>
              <p>{product.countryOfOrigin}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dimensions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ruler className="h-5 w-5" />
            {t("sections.dimensions")}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4">
          {product.weightKg && (
            <div>
              <p className="text-sm text-muted-foreground">{t("fields.weight")}</p>
              <p className="font-medium">{product.weightKg.toFixed(2)} kg</p>
            </div>
          )}
          {product.volumeM3 && (
            <div>
              <p className="text-sm text-muted-foreground">{t("fields.volume")}</p>
              <p className="font-medium">{product.volumeM3.toFixed(3)} m³</p>
            </div>
          )}
          {product.lengthCm && (
            <div>
              <p className="text-sm text-muted-foreground">{t("fields.length")}</p>
              <p className="font-medium">{product.lengthCm} cm</p>
            </div>
          )}
          {product.widthCm && (
            <div>
              <p className="text-sm text-muted-foreground">{t("fields.width")}</p>
              <p className="font-medium">{product.widthCm} cm</p>
            </div>
          )}
          {product.heightCm && (
            <div>
              <p className="text-sm text-muted-foreground">{t("fields.height")}</p>
              <p className="font-medium">{product.heightCm} cm</p>
            </div>
          )}
          <div>
            <p className="text-sm text-muted-foreground">{t("fields.stackable")}</p>
            <p className="font-medium">{product.stackable ? t("labels.yes") : t("labels.no")}</p>
          </div>
          {product.stackable && product.maxStackHeight && (
            <div>
              <p className="text-sm text-muted-foreground">{t("fields.maxStackHeight")}</p>
              <p className="font-medium">{product.maxStackHeight}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Attributes */}
      {product.attributes && product.attributes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t("sections.attributes")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {product.attributes.map((attr, index) => (
                <div key={index}>
                  <p className="text-sm text-muted-foreground">{attr.attributeName}</p>
                  <p className="font-medium">{attr.attributeValue}</p>
                  {attr.attributeType && (
                    <p className="text-xs text-muted-foreground">({attr.attributeType})</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Handling Instructions */}
      {product.handlingInstructions && (
        <Card>
          <CardHeader>
            <CardTitle>{t("sections.handlingInstructions")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{product.handlingInstructions}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
