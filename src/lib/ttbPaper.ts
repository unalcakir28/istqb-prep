/**
 * F4-09 — what the TTB version notice says (`TtbPaperNotice`), or null while
 * there is nothing to say. The home screen reads it too, so the pick
 * announcement names the notice the pick adds.
 *
 * Two cases, both from `meta.ttbPaper`:
 * - "older": TTB still examines an earlier version than the one taught
 *   (CT-AI v2.0, while TTB examines v1.0);
 * - "retiring": TTB examines the version taught, but only until `replacedOn`
 *   (CT-AI v1.0, replaced by v2.0 on that day).
 */

import type { CertMeta } from "@/types/content";

export type TtbPaperKind = "older" | "retiring";

/** "2027-10-21" as the start of that day, local time — the candidate's exam day. */
function parseDay(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function ttbPaperValues(meta: CertMeta, locale: string, now = new Date()) {
  const paper = meta.ttbPaper;
  if (!paper) return null;

  const replacedOn = parseDay(paper.replacedOn);
  if (!replacedOn || now >= replacedOn) return null;

  const retiring = paper.syllabusVersion === meta.syllabusVersion;
  if (retiring && !paper.replacedBy) return null;

  const kind: TtbPaperKind = retiring ? "retiring" : "older";
  return {
    kind,
    acronym: meta.acronym,
    taught: meta.syllabusVersion,
    examined: paper.syllabusVersion,
    next: paper.replacedBy ?? meta.syllabusVersion,
    date: new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(replacedOn),
  };
}

/** The i18n keys of the notice's title and body for its case. */
export function ttbPaperKeys(kind: TtbPaperKind) {
  return kind === "retiring"
    ? { title: "ttbPaper.retiringTitle", body: "ttbPaper.retiringBody" }
    : { title: "ttbPaper.title", body: "ttbPaper.body" };
}
