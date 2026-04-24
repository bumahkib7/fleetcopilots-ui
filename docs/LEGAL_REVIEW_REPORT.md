# Legal Review Report - Delivery Flow UI

**Datum:** 2026-04-20
**Prüfer:** Agent 8 - Legal Counsel
**Projekt:** FleetCopilots Delivery Flow Frontend
**Status:** **[ANWALT PRÜFEN]** - Kritische Compliance-Lücken identifiziert

## Executive Summary

**Gesamtbewertung: NICHT BEREIT FÜR PILOT**

Die Frontend-Implementierung weist mehrere kritische rechtliche Mängel auf, die vor dem Go-Live behoben werden müssen. Insbesondere fehlen DSGVO-konforme Datenschutzhinweise, EU 561-Compliance-Funktionen sind nicht implementiert, und die Cross-Tenant-Isolation ist nicht verifizierbar ohne Backend-Integration.

### Kritische Blocker (müssen vor Pilot behoben werden)
1. **KEINE Datenschutzerklärung auf Login-Screen** - DSGVO Art. 13 Verletzung
2. **EU 561 Compliance komplett unwired** - Backend-Hooks auskommentiert
3. **POD Cross-Tenant-Leak** nicht im Frontend mitigiert
4. **CSRF-Schutz** nur partial implementiert

## DSGVO Compliance

### Art. 13: Privacy Notice at Collection
- [❌] **FAIL** - Kein Datenschutzhinweis auf Login-Seite
  - **Problem:** `/app/[locale]/auth/login/page.tsx` enthält keinen Link zur Datenschutzerklärung
  - **Rechtliche Folge:** Bußgeld bis 20 Mio. EUR oder 4% Jahresumsatz (Art. 83 DSGVO)
  - **[ANWALT PRÜFEN]** Sofortmaßnahme erforderlich

**Erforderliche Änderung:**
```tsx
// Zeile 143 in login/page.tsx hinzufügen:
<div className="mt-4 text-xs text-center text-slate-500">
  Mit der Anmeldung akzeptieren Sie unsere{" "}
  <Link href="/datenschutz" className="underline">
    Datenschutzerklärung
  </Link>{" "}
  gemäß DSGVO.
</div>
```

### Art. 15: Data Export
- [⚠️] **PARTIAL** - Keine UI-Komponente für Datenexport implementiert
  - **Problem:** Work Package 6 plant `data-export.tsx`, aber nicht implementiert
  - **Backend-Audit Finding:** Export unvollständig (POD/GPS/Chat fehlen)
  - **[ANWALT PRÜFEN]** 30-Tage-Frist bei Anfrage

### Art. 17: Right to Erasure
- [⚠️] **PARTIAL** - Keine UI für Account-Löschung implementiert
  - **Problem:** `account-deletion.tsx` geplant aber nicht vorhanden
  - **Backend-Issue:** Lösch-Codes in-memory, POD-Bilder bleiben in S3
  - **[ANWALT PRÜFEN]** Unvollständige Löschung = DSGVO-Verstoß

### Bewertung Datenschutzerklärung
**[ANWALT PRÜFEN]** Die Datenschutzerklärung muss folgende Punkte abdecken:
- Verantwortlicher (§13 TMG)
- Rechtsgrundlage für GPS-Tracking (Art. 6 Abs. 1 lit. f DSGVO - berechtigtes Interesse)
- Speicherdauer POD-Bilder (§147 AO: 10 Jahre für Liefernachweise)
- Empfänger (AWS S3 als Auftragsverarbeiter)
- Betroffenenrechte (Art. 15-22 DSGVO)

## Cross-Tenant Security

### Company-Scoped Queries
- [⚠️] **UNVERIFIED** - Frontend setzt Company-ID nicht explizit
  - Auth-Store speichert keinen `companyId` im User-Objekt
  - API-Client fügt keinen Company-Header hinzu
  - **[ANWALT PRÜFEN]** Datenleck-Risiko zwischen Mandanten

### WebSocket Subscriptions
- [❌] **NOT IMPLEMENTED** - WebSocket-Infrastructure (WP1) nicht vorhanden
  - Kritisch: Audit Finding #4 - Cross-Company GPS-Leak möglich
  - Subscription-Pattern `/topic/company/{companyId}/fleet` nicht enforced

### POD Access Control
- [❌] **CRITICAL** - POD-Komponenten nicht implementiert
  - Backend-Leak: `/api/v1/pods/{podId}` ohne Company-Check
  - **[ANWALT PRÜFEN]** Art. 32 DSGVO "Integrität und Vertraulichkeit" verletzt

## Regulatorische Compliance

### EU 561/2006 - Lenk- und Ruhezeiten
- [❌] **FAIL** - Keine UI-Komponenten vorhanden
  - `driving-timer.tsx` geplant aber nicht implementiert
  - `break-warning.tsx` fehlt
  - **Backend komplett broken** (Audit Finding #1)
  - **[ANWALT PRÜFEN]** §21 FPersV Verstoß, BAG-Bußgeld bis 30.000 EUR

**Rechtliche Anforderungen:**
- Art. 6: Max. 9h täglich, 10h zweimal/Woche
- Art. 7: 45 Min. Pause nach 4,5h
- Art. 8: 11h Ruhezeit (9h 3x/Woche)
- Aufbewahrung: 1 Jahr im Fahrzeug verfügbar

### POD Rechtsgültigkeit
- [⚠️] **UNCLEAR** - POD-Flow nicht implementiert
  - Signature-Pad geplant als PNG (einfache elektronische Signatur)
  - **Rechtliche Einordnung:** §127 Abs. 2 BGB Textform ausreichend
  - **[ANWALT PRÜFEN]** Disclaimer erforderlich:

```text
"Diese elektronische Unterschrift gilt als Empfangsbestätigung
gemäß §127 Abs. 2 BGB. Sie stellt keine qualifizierte elektronische
Signatur nach eIDAS-VO dar."
```

### eIDAS Compliance
- [✅] **PASS** - Einfache elektronische Signatur für Liefernachweis ausreichend
  - Art. 25 eIDAS: Nicht-Diskriminierung elektronischer Signaturen
  - Keine qualifizierte Signatur für B2B-Lieferungen erforderlich

## Known Backend Issues (für Backend-Team)

### 1. EU 561 Hooks auskommentiert
**[ANWALT PRÜFEN]** Kritisch für DE-Pilot
- `ScheduleService.kt:667, :712` - commented out
- `RouteController.kt:306, :405` - commented out
- `ValidateRouteStatusChangeQuery` - never published
- **Folge:** Keine Arbeitszeiterfassung = §21 FPersV Verstoß

### 2. POD Cross-Tenant Leak
**[ANWALT PRÜFEN]** DSGVO Art. 32 Verletzung
- `ProofOfDeliveryController.getPodById` - no company check
- Jeder Auth-User kann fremde PODs abrufen
- **Empfehlung:** Sofort-Patch mit Company-Scoping

### 3. S3 Presigned URLs broken
**[ANWALT PRÜFEN]** Datenschutz-GAU
- Entweder: Bucket public = PODs weltweit lesbar
- Oder: Bucket private = UI kann keine PODs anzeigen
- **Lösung:** AWS SDK `S3Presigner.presignGetObject()`

### 4. Atomicity Issues
- S3-Writes außerhalb Transaction-Boundary
- Bei Fehler: Orphan-Dateien mit PII in S3
- **DSGVO Art. 5(1)(c)** Datenminimierung verletzt

## CSRF Protection Review

### Implementation Status
- [✅] **IMPLEMENTED** - CSRF-Token-Handling in `/lib/api/client.ts`
  - Zeilen 248-285: `getCsrfToken()` und `addCsrfToken()`
  - Automatisch für POST/PUT/PATCH/DELETE
  - Sucht Token in Meta-Tag oder Cookie

### Verbesserungsbedarf
```typescript
// client.ts Zeile 252 - Meta-Tag muss im Layout gesetzt werden:
<meta name="csrf-token" content={csrfToken} />
```

## Recommended UI Changes

### 1. Login-Screen (SOFORT)
```tsx
// app/[locale]/auth/login/page.tsx - Nach Zeile 143 einfügen:
<div className="mt-4 space-y-2 text-xs text-center text-slate-500">
  <div>
    Mit der Anmeldung stimmen Sie der Verarbeitung Ihrer Daten
    gemäß unserer{" "}
    <Link href="/datenschutz" className="underline hover:text-slate-700">
      Datenschutzerklärung
    </Link>{" "}
    zu.
  </div>
  <div className="text-[10px]">
    GPS-Tracking erfolgt gemäß Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse)
    und Betriebsvereinbarung nach §87 BetrVG.
  </div>
</div>
```

### 2. POD-Signature Disclaimer
```tsx
// components/pod/signature-pad.tsx - Über Unterschrift-Feld:
<Alert className="mb-4">
  <AlertDescription className="text-xs">
    Diese elektronische Unterschrift dient als Empfangsbestätigung
    gem. §127 Abs. 2 BGB. Die Lieferbelege werden gem. §147 AO
    für 10 Jahre archiviert. Der Empfänger kann der Speicherung
    seiner Daten widersprechen (Art. 21 DSGVO).
  </Alert>
</Alert>
```

### 3. EU 561 Timer Warning
```tsx
// components/compliance/driving-timer.tsx - Bei 4h 15min:
<Alert variant="warning">
  <AlertTitle>Pause in 15 Minuten erforderlich!</AlertTitle>
  <AlertDescription>
    Nach 4,5 Stunden Lenkzeit ist eine 45-minütige Pause
    vorgeschrieben (EU 561/2006 Art. 7). Bitte Parkplatz suchen.
  </AlertDescription>
</Alert>
```

### 4. Data Export/Deletion UI
```tsx
// app/[locale]/settings/privacy/page.tsx - Neue Seite:
export default function PrivacySettings() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Datenauskunft (Art. 15 DSGVO)</CardTitle>
        </CardHeader>
        <CardContent>
          <Button onClick={handleExport}>
            Alle meine Daten exportieren (JSON)
          </Button>
          <p className="mt-2 text-sm text-slate-600">
            Sie erhalten eine Kopie aller gespeicherten personenbezogenen
            Daten innerhalb von 30 Tagen.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recht auf Löschung (Art. 17 DSGVO)</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>
              Achtung: Liefernachweise müssen gem. §147 AO 10 Jahre
              aufbewahrt werden und können nicht gelöscht werden.
              Ihr Account wird anonymisiert.
            </AlertDescription>
          </Alert>
          <Button variant="destructive" onClick={handleDelete}>
            Account löschen
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
```

### 5. Footer Links (Global)
```tsx
// components/layout/footer.tsx:
<footer className="border-t py-6">
  <div className="container flex justify-center space-x-6 text-sm">
    <Link href="/impressum">Impressum</Link>
    <Link href="/datenschutz">Datenschutz</Link>
    <Link href="/agb">AGB</Link>
    <Link href="/widerrufsrecht">Widerrufsrecht</Link>
  </div>
</footer>
```

## Vertragsrechtliche Hinweise

### B2B SaaS-Vertrag
**[ANWALT PRÜFEN]** Folgende Klauseln erforderlich:

1. **Haftungsbegrenzung** (§309 Nr. 7 BGB Ausnahme B2B):
```text
"Die Haftung für leichte Fahrlässigkeit ist ausgeschlossen,
soweit keine wesentlichen Vertragspflichten verletzt werden.
Die Haftung ist auf den typischen, vorhersehbaren Schaden begrenzt."
```

2. **Auftragsverarbeitung** (Art. 28 DSGVO):
```text
"FleetCopilots verarbeitet personenbezogene Daten ausschließlich
im Auftrag und nach Weisung des Kunden. Ein separater
Auftragsverarbeitungsvertrag wird geschlossen."
```

3. **Physik-Engine Disclaimer** (spezifisch für FleetCopilots):
```text
"Die Berechnungen der Physik-Engine (Ladungssicherung, Stabilität)
sind Richtwerte. Der Fahrer bleibt für die Ladungssicherung
gemäß §22 StVO verantwortlich. FleetCopilots haftet nicht für
Unfälle durch fehlerhafte Beladung."
```

## Sign-Off

### Ready for Pilot: **NEIN** ❌

### Kritische Blocker (müssen behoben werden):
1. ❌ **Datenschutzhinweis auf Login fehlt** (DSGVO Art. 13)
2. ❌ **EU 561 komplett unwired** (Backend + Frontend)
3. ❌ **POD Cross-Tenant-Leak** nicht mitigiert
4. ❌ **Keine DSGVO-Export/Lösch-UI** implementiert
5. ❌ **WebSocket-Infrastructure fehlt** (WP1 nicht umgesetzt)

### Empfohlene Sofortmaßnahmen:
1. **Tag 1:** Datenschutz-Link auf Login-Seite
2. **Tag 2:** Backend EU 561 Hooks aktivieren
3. **Tag 3:** POD Company-Scoping patchen
4. **Tag 4:** DSGVO-Settings-Seite implementieren
5. **Tag 5:** WebSocket mit Company-Filter

### Rechtliche Risikobewertung:
- **DSGVO-Bußgeld-Risiko:** HOCH (bis 20 Mio. EUR)
- **EU 561-Bußgeld-Risiko:** MITTEL (bis 30.000 EUR)
- **Zivilrechtliche Haftung:** HOCH (bei Datenleck)
- **Reputationsschaden:** SEHR HOCH (Pilot-Abbruch wahrscheinlich)

---

**[ANWALT PRÜFEN]** Dieser Bericht identifiziert erhebliche rechtliche Mängel. Ein Fachanwalt für IT-Recht und Datenschutz sollte die Implementierung vor Go-Live prüfen. Insbesondere die fehlende Datenschutzerklärung und EU 561-Compliance sind Show-Stopper für einen deutschen Pilot.

**Erstellt:** 2026-04-20
**Agent:** Legal Counsel (WP7)
**Status:** Zur Prüfung durch Rechtsabteilung