import { extractHeadings, type FolioDoc } from "@uichat-mira/folio";

type HandbookDoc = FolioDoc & { merge?: string; mergeIndex?: boolean };

/** Mira's older handbooks publish several Markdown files as one Folio document. */
export function mergeFolioHandbookDocs<T extends HandbookDoc>(
  docs: readonly T[],
  compare: (left: T, right: T) => number,
): T[] {
  const sections = new Map<string, T[]>();
  for (const doc of docs) {
    if (!doc.merge) continue;
    const group = sections.get(doc.merge);
    if (group) group.push(doc);
    else sections.set(doc.merge, [doc]);
  }

  return docs.flatMap((doc) => {
    if (!doc.merge) return [doc];
    if (!doc.mergeIndex) return [];
    const group = sections.get(doc.merge)!;
    const body = [...group].sort(compare).map((section) => section.body).join("\n\n");
    return [{ ...doc, body, headings: extractHeadings(body) }];
  });
}
