// ============================================================================
// ExceptionManager - Holiday/closure exception editor
// ============================================================================

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Delete24Regular, Add24Regular, Calendar24Regular } from "@fluentui/react-icons";
import {
  useExceptions,
  useCreateException,
  useDeleteException,
} from "@/lib/hooks/stammdaten/use-operating-hours";
import type { EntityType, ExceptionType } from "@/types/stammdaten";
import { toast } from "sonner";



// ----------------------------------------------------------------------------
// ExceptionManager Component
// ----------------------------------------------------------------------------

interface ExceptionManagerProps {
  entityId: string;
  entityType: EntityType;
  locale?: "de" | "en";
}

export function ExceptionManager({ entityId, entityType, locale = "de" }: ExceptionManagerProps) {
    const t = useTranslations("stammdaten.operatingHours.exceptions");

  const [showForm, setShowForm] = useState(false);
  const [exceptionDate, setExceptionDate] = useState("");
  const [exceptionType, setExceptionType] = useState<ExceptionType | "">("");
  const [isClosed, setIsClosed] = useState(true);
  const [openTime, setOpenTime] = useState("");
  const [closeTime, setCloseTime] = useState("");
  const [reason, setReason] = useState("");

  const { data: exceptions, isLoading } = useExceptions(entityType, entityId);
  const createExceptionMutation = useCreateException();
  const deleteExceptionMutation = useDeleteException();

  const handleCreate = () => {
    if (!exceptionDate || !exceptionType) return;

    createExceptionMutation.mutate(
      {
        entityId,
        entityType,
        exceptionDate,
        exceptionType,
        isClosed,
        openTime: isClosed ? null : openTime || null,
        closeTime: isClosed ? null : closeTime || null,
        reason: reason || null,
      },
      {
        onSuccess: () => {
          toast({
            title: t("exceptionCreated"),
            description: `${exceptionType} - ${exceptionDate}`,
          });
          // Reset form
          setExceptionDate("");
          setExceptionType("");
          setIsClosed(true);
          setOpenTime("");
          setCloseTime("");
          setReason("");
          setShowForm(false);
        },
      }
    );
  };

  const handleDelete = (id: string) => {
    if (confirm("Delete this exception?")) {
      deleteExceptionMutation.mutate(id, {
        onSuccess: () => {
          toast({
            title: t("exceptionDeleted"),
          });
        },
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar24Regular className="h-5 w-5" />
          {t("title")}
        </CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!showForm && (
          <Button onClick={() => setShowForm(true)} variant="outline" className="w-full">
            <Add24Regular className="h-4 w-4 mr-2" />
            {t("addException")}
          </Button>
        )}

        {showForm && (
          <div className="rounded-lg border p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="exceptionDate">{t("date")}</Label>
                <Input
                  id="exceptionDate"
                  type="date"
                  value={exceptionDate}
                  onChange={(e) => setExceptionDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="exceptionType">{t("type")}</Label>
                <Select
                  value={exceptionType}
                  onValueChange={(v) => {
                    setExceptionType(v as ExceptionType);
                    setIsClosed(v === "CLOSED" || v === "HOLIDAY");
                  }}
                >
                  <SelectTrigger id="exceptionType">
                    <SelectValue placeholder={t("selectType")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CLOSED">{t("CLOSED")}</SelectItem>
                    <SelectItem value="MODIFIED_HOURS">{t("MODIFIED_HOURS")}</SelectItem>
                    <SelectItem value="HOLIDAY">{t("HOLIDAY")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {exceptionType === "MODIFIED_HOURS" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="openTime">{t("openTime")}</Label>
                  <Input
                    id="openTime"
                    type="time"
                    value={openTime}
                    onChange={(e) => setOpenTime(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="closeTime">{t("closeTime")}</Label>
                  <Input
                    id="closeTime"
                    type="time"
                    value={closeTime}
                    onChange={(e) => setCloseTime(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="reason">{t("reason")}</Label>
              <Textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Optional..."
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleCreate}
                disabled={!exceptionDate || !exceptionType || createExceptionMutation.isPending}
                className="flex-1"
              >
                {createExceptionMutation.isPending ? t("creating") : t("create")}
              </Button>
              <Button
                onClick={() => setShowForm(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        <div className="rounded-md border">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : !exceptions || exceptions.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">{t("noExceptions")}</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("date")}</TableHead>
                  <TableHead>{t("type")}</TableHead>
                  <TableHead>{t("reason")}</TableHead>
                  <TableHead className="text-center">{t("openTime")}</TableHead>
                  <TableHead className="text-center">{t("closeTime")}</TableHead>
                  <TableHead className="text-right">{t("actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exceptions.map((exception) => (
                  <TableRow key={exception.id}>
                    <TableCell className="font-mono">{exception.exceptionDate}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          exception.exceptionType === "HOLIDAY"
                            ? "default"
                            : exception.exceptionType === "CLOSED"
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {t(exception.exceptionType)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {exception.reason || "-"}
                    </TableCell>
                    <TableCell className="text-center font-mono">
                      {exception.isClosed ? (
                        <Badge variant="outline">{t("closed")}</Badge>
                      ) : (
                        exception.openTime || "-"
                      )}
                    </TableCell>
                    <TableCell className="text-center font-mono">
                      {exception.isClosed ? "-" : exception.closeTime || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(exception.id)}
                        disabled={deleteExceptionMutation.isPending}
                      >
                        <Delete24Regular className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
