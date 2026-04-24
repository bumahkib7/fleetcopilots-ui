// ============================================================================
// CompanyContacts - Manage company contacts
// ============================================================================

"use client";

import { useState } from "react";
import { Plus, Edit, Trash2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useTranslations } from "next-intl";
import type { CompanyContact } from "@/types/stammdaten";

// ----------------------------------------------------------------------------
// CompanyContacts Component
// ----------------------------------------------------------------------------

interface CompanyContactsProps {
  contacts: CompanyContact[];
  onChange: (contacts: CompanyContact[]) => void;
  locale?: "de" | "en";
}

export function CompanyContacts({
  contacts,
  onChange,
  locale = "de",
}: CompanyContactsProps) {
  const t = useTranslations();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [formData, setFormData] = useState<CompanyContact>({
    name: "",
    position: "",
    email: "",
    phone: "",
    isPrimary: false,
  });

  const handleAdd = () => {
    setFormData({
      name: "",
      position: "",
      email: "",
      phone: "",
      isPrimary: false,
    });
    setEditingIndex(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (index: number) => {
    const contact = contacts[index];
    if (contact) {
      setFormData(contact);
      setEditingIndex(index);
      setIsDialogOpen(true);
    }
  };

  const handleDelete = (index: number) => {
    const newContacts = contacts.filter((_, i) => i !== index);
    onChange(newContacts);
  };

  const handleSave = () => {
    if (editingIndex !== null) {
      const newContacts = [...contacts];
      newContacts[editingIndex] = formData;
      onChange(newContacts);
    } else {
      onChange([...contacts, formData]);
    }
    setIsDialogOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{t("stammdaten.companies.contactsSection.title")}</h3>
        <Button onClick={handleAdd} size="sm">
          <Plus className="mr-2 h-4 w-4" />
          {t("stammdaten.companies.contactsSection.addContact")}
        </Button>
      </div>

      {contacts.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          {t("stammdaten.companies.contactsSection.noContacts")}
        </p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("stammdaten.companies.contactsSection.name")}</TableHead>
                <TableHead>{t("stammdaten.companies.contactsSection.position")}</TableHead>
                <TableHead>{t("stammdaten.companies.contactsSection.email")}</TableHead>
                <TableHead>{t("stammdaten.companies.contactsSection.phone")}</TableHead>
                <TableHead>{t("stammdaten.companies.contactsSection.primary")}</TableHead>
                <TableHead className="text-right">{t("stammdaten.companies.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contacts.map((contact, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{contact.name}</TableCell>
                  <TableCell>{contact.position || "-"}</TableCell>
                  <TableCell>{contact.email}</TableCell>
                  <TableCell>{contact.phone}</TableCell>
                  <TableCell>
                    {contact.isPrimary && <Star className="h-4 w-4 fill-current" />}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(index)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingIndex !== null ? t("stammdaten.companies.contactsSection.editContact") : t("stammdaten.companies.contactsSection.addContact")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t("stammdaten.companies.contactsSection.name")}</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="position">{t("stammdaten.companies.contactsSection.position")}</Label>
              <Input
                id="position"
                value={formData.position || ""}
                onChange={(e) =>
                  setFormData({ ...formData, position: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">{t("stammdaten.companies.contactsSection.email")}</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">{t("stammdaten.companies.contactsSection.phone")}</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
              />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="isPrimary"
                checked={formData.isPrimary}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isPrimary: checked as boolean })
                }
              />
              <Label htmlFor="isPrimary" className="cursor-pointer">
                {t("stammdaten.companies.contactsSection.primary")}
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              {t("stammdaten.companies.contactsSection.cancel")}
            </Button>
            <Button onClick={handleSave}>{t("stammdaten.companies.contactsSection.save")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
