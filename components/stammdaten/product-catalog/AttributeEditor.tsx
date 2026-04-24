// ============================================================================
// Attribute Editor Component - Product Catalog
// ============================================================================

"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import type { ProductAttributeDTO } from "@/types/stammdaten";

interface AttributeEditorProps {
  attributes: ProductAttributeDTO[];
  onChange: (attributes: ProductAttributeDTO[]) => void;
}

export function AttributeEditor({ attributes, onChange }: AttributeEditorProps) {
  const t = useTranslations("stammdaten.products.attributes");

  const handleAdd = () => {
    onChange([
      ...attributes,
      {
        attributeName: "",
        attributeValue: "",
        attributeType: "string",
      },
    ]);
  };

  const handleRemove = (index: number) => {
    onChange(attributes.filter((_, i) => i !== index));
  };

  const handleChange = (index: number, field: keyof ProductAttributeDTO, value: string) => {
    const updated = [...attributes];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{t("title")}</CardTitle>
          <Button onClick={handleAdd} variant="outline" size="sm">
            <Plus className="mr-2 h-4 w-4" />
            {t("add")}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {attributes.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("empty")}</p>
        ) : (
          attributes.map((attr, index) => (
            <div key={index} className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-4">
                <Label>{t("name")}</Label>
                <Input
                  value={attr.attributeName}
                  onChange={(e) => handleChange(index, "attributeName", e.target.value)}
                  placeholder={t("namePlaceholder")}
                />
              </div>
              <div className="col-span-4">
                <Label>{t("value")}</Label>
                <Input
                  value={attr.attributeValue}
                  onChange={(e) => handleChange(index, "attributeValue", e.target.value)}
                  placeholder={t("valuePlaceholder")}
                />
              </div>
              <div className="col-span-3">
                <Label>{t("type")}</Label>
                <Select
                  value={attr.attributeType || "string"}
                  onValueChange={(value) => handleChange(index, "attributeType", value || "")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="string">{t("types.string")}</SelectItem>
                    <SelectItem value="number">{t("types.number")}</SelectItem>
                    <SelectItem value="boolean">{t("types.boolean")}</SelectItem>
                    <SelectItem value="date">{t("types.date")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-1">
                <Button
                  onClick={() => handleRemove(index)}
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
