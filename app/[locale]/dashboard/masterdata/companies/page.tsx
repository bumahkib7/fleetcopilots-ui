// ============================================================================
// Companies Page - Stammdaten > Companies
// ============================================================================

"use client";

import { Building2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CompaniesPage() {

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-end">
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Neue Firma
        </Button>
      </div>

      {/* Placeholder Content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Firmen
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              Firmenverwaltung wird entwickelt
            </h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Hier können Sie Ihre eigenen Unternehmen und Tochtergesellschaften verwalten.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
