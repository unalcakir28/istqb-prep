---
paths:
  - "data/**"
  - "schemas/**"
  - "scripts/validate-data.ts"
---

# Content data (`data/`)

Question rules (sources, rationales, terminology, publishing gate) live in the
`question-authoring` skill. This file holds what the skill does not cover:
lessons, the validator's blind spots, and running writers in parallel.

## Keys and files

- **`manifest.dataVersion` is a content hash written by `yarn build:index`.**
  The app's cache is named after it, so any change to a file under `data/`
  reaches returning visitors once the index is rebuilt. Each chunk's own
  `dataVersion` field is informational and is not what the client reads.

- **The LO code is the primary key** — `FL-x.y.z` for CTFL, `AI-x.y.z` for
  both CT-AI versions. It stays in English even in the Turkish syllabus (TTB's
  CT-AI v1.0 text writes `YZ-x.y.z`); it is language-independent. The prefix
  names the certification for CTFL, but CT-AI v1.0 and v2.0 share `AI-` and
  some codes (`AI-1.1.1` means a different objective in each), so a code is
  unique only within its certification directory.
- **Three certifications.** `data/ct-ai-v1.0/` has an official TTB Turkish
  syllabus, followed except where `objectives.json`/`syllabus.json` `source`
  records a correction; its question ids are `ctai1-NNNN` and it examines K4
  (2 points, like K3). `data/ct-ai-v2.0/` has had an official TTB Turkish
  syllabus since 02.12.2026 (`docs/03` §8): the TR objective texts and titles
  copy it, and its `terms.json` records a `trSource` per term (TTB v2.0
  wherever the term occurs there). Its question ids are `ctai-NNNN`; ids must be
  unique across certifications (check #25). Chunk names repeat across
  certifications, so `yarn publish:questions` needs `--cert <id>`. The
  manifest's certification list is generated from each `meta.json`; a new
  certification starts `"status": "draft"`.
- **One lesson per learning objective, keyed by `objective`.** Lesson chunks are
  `chNN.json`, one per chapter. TR and EN must carry the same number of
  `keyPoints` and `commonMistakes` (check #17). Paragraphs are plain text; there
  is no Markdown renderer.
- If `meta.reviewedBy` is empty, `status` **cannot be `published`** — for a
  question (schema) or a lesson (check #18).

## Turkish terminology

`error/defect/failure` → **`insan hatası/hata/arıza`** (official TTB v4.0.1).
**`kusur` is not used** for `defect`; it is in `trForbidden`. It is not absent
from the syllabus, though: the TR syllabus writes _kusur maskelenmesi_ (§4.2.4)
and _kusur ortaya çıkarmaya yönelik saldırılar_ (§4.4.1, fault attacks). Our
content writes _hata maskelenmesi_ there, because `terms.json` is the authority —
see the correction box in `docs/07-content-authoring-guide.md §5`.

## What the validator does not catch

- **Check #13 and check #21 are two different sweeps.** #13 catches an
  untranslated **English** word in Turkish text; #21 catches a banned **Turkish**
  word (`term.trForbidden`). Neither covers the other, and #21 deliberately skips
  `kapsama`, `test durumu`, `teknik gözden geçirme` and `testware` because each
  is ordinary Turkish in another role. A term that is in neither `terms` nor `contentTerms` (CT-AI, F4-10) is
  invisible to both, and one with no `trForbidden` list is invisible to #21 — `test uygulama` for _test implementation_ and
  `test yürütme` for _test execution_ shipped into published content that way.
- **Options are shuffled per attempt (D-03), so the authored letter never reaches
  a candidate.** Checks #14 (letter balance) and #23 (letter rotation) were
  retired with it. **Length survives the shuffle:** #22 (key is the longest
  option) still matters, and the D-04 sweep found the key strictly longest in
  over half of some chunks. Trim the key or give a distractor a concrete detail.
  #22 does not look the other way: CT-AI writers trimmed keys until they were
  the strictly shortest option in half of some chunks, which is the same cue.
  Measure both directions before handing a chunk to review.
- **#21 matches whole words only.** A banned word with a Turkish suffix
  (`kusurlu`, `zafiyetleri`, `belirlenimsizlik`) passes it; grep the Turkish
  text yourself after a terminology sweep. Consonant softening hides more
  (`özellik` -> `özelliği`).
- **#26 reads only the rationale's first word.** It catches a key that its own
  rationales call wrong ("Correct." / "Doğru." on an unkeyed option); a
  rationale that opens any other way is not judged.
- **No positional mapping in a rationale.** #15 catches "(c) şıkkı" but not
  "the other options describe X, Y and Z respectively" / "sırasıyla", which is
  wrong on most attempts once options are shuffled. Map by content instead.

## Parallel writers

Run several writing subagents in parallel only when each owns its own file. They
all trigger the `validate-data.sh` PostToolUse hook, which rewrites the shared
`questions/index.json` and `manifest.json`, so one agent can be shown another's
half-written index. Give each a separate chunk file and a reserved id range, tell
them an error naming another chapter is not theirs, and re-run
`yarn build:index && yarn validate:data` centrally when they are all done.
