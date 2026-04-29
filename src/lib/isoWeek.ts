// Compute ISO 8601 week number + ISO week-numbering year for a given date.
// Used to bucket lorry checks into weekly audit groups.
//
// Reference: https://en.wikipedia.org/wiki/ISO_week_date#Calculating_the_week_number_from_an_ordinal_date
export function getIsoWeek(date: Date): { isoYear: number; isoWeek: number } {
  // Copy date and shift to UTC midnight to avoid TZ drift
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
  // ISO weeks run Mon (1) through Sun (7); JS getUTCDay returns 0-6 with Sun=0
  const day = d.getUTCDay() || 7;
  // Move to the Thursday of the same ISO week — Thursday's year is the ISO year
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const isoYear = d.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const isoWeek = Math.ceil(
    ((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7
  );
  return { isoYear, isoWeek };
}

export function formatIsoWeek(isoYear: number, isoWeek: number): string {
  return `${isoYear}-W${String(isoWeek).padStart(2, "0")}`;
}
