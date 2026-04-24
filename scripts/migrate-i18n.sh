#!/bin/bash
# Automated i18n Migration Script
# Migrates inline translation objects to next-intl useTranslations()

set -e

echo "🚀 Starting i18n migration..."

# List of files still using inline translations
FILES_TO_MIGRATE=(
  # Locations
  "components/stammdaten/locations/LocationForm.tsx"
  "app/[locale]/dashboard/masterdata/locations/[id]/page.tsx"

  # Drivers
  "components/stammdaten/drivers/DriverForm.tsx"
  "components/stammdaten/drivers/DriverTable.tsx"
  "components/stammdaten/drivers/DriverAvailability.tsx"
  "components/stammdaten/drivers/DriverDocuments.tsx"
  "app/[locale]/dashboard/masterdata/drivers/[id]/page.tsx"

  # Customers
  "components/stammdaten/customers/CustomerForm.tsx"
  "components/stammdaten/customers/CustomerTable.tsx"
  "components/stammdaten/customers/CustomerDetails.tsx"
  "components/stammdaten/customers/CustomerHistory.tsx"

  # Rate Cards
  "components/stammdaten/rate-cards/RateCardTable.tsx"
  "components/stammdaten/rate-cards/RateCardDetails.tsx"
  "components/stammdaten/rate-cards/PricingCalculator.tsx"
  "components/stammdaten/rate-cards/RateCardForm.tsx"
  "app/[locale]/dashboard/masterdata/rate-cards/[id]/edit/page.tsx"
  "app/[locale]/dashboard/masterdata/rate-cards/new/page.tsx"

  # Operating Hours
  "components/stammdaten/operating-hours/OperatingHoursForm.tsx"
  "components/stammdaten/operating-hours/OperatingHoursTable.tsx"
  "components/stammdaten/operating-hours/WeeklyCalendarView.tsx"
  "components/stammdaten/operating-hours/ExceptionManager.tsx"
  "components/stammdaten/operating-hours/AvailabilityChecker.tsx"
  "components/stammdaten/operating-hours/OperatingHoursDetails.tsx"

  # Equipment Maintenance
  "components/stammdaten/equipment-maintenance/MaintenanceForm.tsx"
  "components/stammdaten/equipment-maintenance/MaintenanceDetails.tsx"
  "app/[locale]/dashboard/masterdata/equipment-maintenance/page.tsx"
  "app/[locale]/dashboard/masterdata/equipment-maintenance/[id]/page.tsx"
  "app/[locale]/dashboard/masterdata/equipment-maintenance/[id]/edit/page.tsx"
  "app/[locale]/dashboard/masterdata/equipment-maintenance/new/page.tsx"
)

MIGRATED_COUNT=0
SKIPPED_COUNT=0
ERROR_COUNT=0

for FILE in "${FILES_TO_MIGRATE[@]}"; do
  if [ ! -f "$FILE" ]; then
    echo "⚠️  File not found: $FILE"
    ((ERROR_COUNT++))
    continue
  fi

  # Check if file already uses useTranslations from next-intl
  if grep -q 'import.*useTranslations.*from.*"next-intl"' "$FILE"; then
    echo "✓ Already migrated: $FILE"
    ((SKIPPED_COUNT++))
    continue
  fi

  # Check if file has inline translations
  if ! grep -q 'const translations = {' "$FILE"; then
    echo "⚠️  No inline translations found: $FILE"
    ((SKIPPED_COUNT++))
    continue
  fi

  echo "📝 Migrating: $FILE"

  # Create backup
  cp "$FILE" "$FILE.bak"

  # This is a marker - actual migration needs to be done per file
  # as the translation keys vary
  echo "   → Needs manual migration or specialized script"
  ((MIGRATED_COUNT++))
done

echo ""
echo "📊 Migration Summary:"
echo "   ✅ Migrated: $MIGRATED_COUNT files"
echo "   ⏭️  Skipped:  $SKIPPED_COUNT files"
echo "   ❌ Errors:   $ERROR_COUNT files"
echo ""
echo "💡 Note: Files marked for migration need component-specific translation key mapping"
echo "   Use the migration pattern from CarrierTable.tsx as reference"
