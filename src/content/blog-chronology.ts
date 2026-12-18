import { compareFolioDocs, type FolioDoc } from "@uichat-mira/folio";

export function calendarDate(value?: string) {
  return value?.replace(/^(\d{4})年(\d{1,2})月(\d{1,2})日$/, (_, year, month, day) =>
    `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`);
}

export function orderBlogDocs<T extends FolioDoc>(docs: readonly T[]): T[] {
  return docs.map((doc) => ({
    doc,
    sortKey: {
      ...doc,
      // Folio orders article date strings newest-first. Keep the Chinese
      // display date and Mira's descending editorial rank on the original.
      date: calendarDate(doc.date),
      order: -doc.order,
    },
  })).sort((a, b) =>
    compareFolioDocs(a.sortKey, b.sortKey) || a.doc.path.localeCompare(b.doc.path),
  ).map(({ doc }) => doc);
}
