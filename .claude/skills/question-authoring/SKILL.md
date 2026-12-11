---
name: question-authoring
description: The rules that a CTFL exam question in data/ must satisfy — where the facts come from, what a rationale has to contain, the Turkish terminology mapping, and the publishing gate. Load this before writing or editing any file under data/*/questions/, before changing a question's status, and before answering a question about how questions are written here.
user-invocable: false
---

# Writing questions for this bank

Applies to every file under `data/*/questions/`.

## Where facts come from

Never write an exam fact from memory. `data/ctfl-v4.0.1/objectives.json` holds
the 64 learning objectives and their K-levels, `meta.json` the exam mechanics,
`terms.json` the terminology, and `docs/03-istqb-reference.md` the verified facts
with sources. If a claim is not in those, it is not established — treat `null`
as "not established", which is not the same as `false`.

Official ISTQB and TTB sample questions are never copied, translated or
"adapted". Changing the numbers in an official question produces a derivative
work, not a new question. Every question is written from a learning objective.
There is no `official` value for `origin`.

## What a question must contain

Both languages, always. A question missing `tr` or `en` cannot be published.

A rationale for **every** option, in both languages. For a wrong option the
rationale says _what that option actually describes_ — the concept the candidate
confused it with. "Wrong, because the answer is C" is not a rationale, and this
per-option explanation is the product's main differentiator.

Authored `hints` are shown **before** the candidate answers, as the hint
ladder's middle step (F3-09), so a hint points at the reasoning, never at the
key (`docs/07` §4, `hints`). Without hints the ladder takes one wrong option
away and quotes only the option; `rationale.byOption` is read after the reveal
and may name the key.

`syllabusVersion` on every item. Retired content gets `status: "retired"`; it is
never deleted.

Emphasis words go uppercase in the stem: `EN İYİ`, `HARİÇ`, `DEĞİLDİR`,
`HANGİ İKİSİ`.

Question ids follow `ctfl4-NNNN` for CTFL, `ctai-NNNN` for CT-AI v2.0 and `ctai1-NNNN` for CT-AI v1.0, are unique across certifications (check #25) and are never reused. At most 40 questions per
chunk file, and a chunk's filename never changes — CDN and PWA caches key on it.

## Turkish terminology

`error` = `insan hatası` · `defect` = `hata` · `failure` = `arıza`.

These three are not all "hata". The distinction is examined directly. The word
`kusur` is not used for _defect_; it appears only inside official phrases such
as "kusur ortaya çıkarmaya yönelik saldırılar". the certification's own `terms.json` is the only source
of truth (97 CTFL terms, aligned from the official keyword lists · 156 CT-AI v2.0 · 119 CT-AI v1.0). Check it rather
than translating freshly.

After a list containing both `insan hataları` and `hatalar`, a bare "bu hataları"
is ambiguous; name which one is meant.

## Traps that have already cost us

Do not refer to an option by its letter or position in prose ("(c) şıkkı",
"the other options describe X, Y and Z respectively", "sırasıyla"). Options are
shuffled per attempt, so any positional reference is wrong on most attempts.
Check #15 catches the letter form as an error; it does not catch "respectively".

Do not let the key be the longest option. Shuffling hides the key's position,
not its length: the D-04 sweep found the key strictly longest in 16 of 24
questions in one chunk. Check #22 watches the pool-wide ratio.

Do not let two questions on the same objective answer each other. Seen before:
an option that is the exact inverse of another question's key, and a distractor
that restates another question's key. Shared taxonomy wording (test level names,
review activity names) is fine — those do not give the answer away.

A question answered by reading one cell out of a table supplied in the stem is
not K3, whatever its objective says.

Boundary value analysis is the recurring arithmetic trap: the boundary value is
the value inside the partition, 2-value analysis adds its closest neighbour in
the adjacent partition, and 3-value analysis adds _both_ neighbours. For
`total >= 500` that is {499, 500, 501}; 498 is not a coverage item.

## The publishing gate

New questions are written with `status: "review"` and an empty
`meta.reviewedBy`. An empty `reviewedBy` makes `published` invalid, by schema.

Promotion happens only through `yarn publish:questions --reviewer "<name>"`,
which records who reviewed it. Editing the status by hand bypasses the only
record of who checked the question.

After editing any content file, run `yarn build:index && yarn validate:data`.
A PostToolUse hook does this automatically and reports failures, but the chain
still has to be green before the work is called done.

Verification before publishing is a separate job: dispatch the
`question-verifier` agent, which is read-only and adversarial by design.
