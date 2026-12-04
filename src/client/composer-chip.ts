/** Shared reference-chip payload for composer button and @ menu. */

/** Host input-trigger source id / chip `source` field. */
export const EXPERT_CHIP_SOURCE = 'skill-experts' as const

/** Minimal expert fields needed to build a chip. */
export interface ExpertChipSource {
  readonly id: string
  readonly name: string
}

/** Native composer reference insert (matches Host `ReferenceInsert`). */
export interface ExpertReferenceInsert {
  readonly source: typeof EXPERT_CHIP_SOURCE
  readonly ref: string
  readonly label: string
  readonly appearance: 'session'
  readonly clipboardText: string
}

/**
 * Domain prefix carried by the model-facing text, so an expert mention cannot be
 * confused with a remote-node mention that serializes as `@Name` too.
 */
export const EXPERT_TEXT_PREFIX = 'expert:'

/**
 * Split a mention-like string into bracket segments, dropping any `@` / `expert:` wrapping.
 * A string without brackets is one segment with brackets stripped.
 * @param text - raw mention fragment.
 * @returns non-empty segments in order.
 */
function mentionSegments(text: string): string[] {
  const stripped = text.trim().replace(/^@+/u, '').replace(/^expert:/iu, '').trim()
  const bracketed = [...stripped.matchAll(/\[([^\]]*)\]/gu)]
    .map(match => match[1]!.trim())
    .filter(segment => segment !== '')
  return bracketed.length > 0 ? bracketed : [stripped.replace(/[[\]]/gu, '').trim()]
}

/**
 * UI / clipboard chip text: `@expert:[DisplayName][expert-id]` + NBSP.
 * Brackets separate the display name from the stable id; names may collide, ids do not.
 * The id segment is optional — omit it and the text is `@expert:[DisplayName]`.
 * A single `@expert:[Name][id]` argument is accepted too, so re-serializing an existing
 * mention never merges the two segments.
 * @param name - expert display name, or a whole mention.
 * @param id - on-disk expert id, when known.
 */
export function expertClipboardText(name: string, id?: string): string {
  const segments = mentionSegments(name)
  const displayName = segments[0] ?? ''
  const expertId = id === undefined ? segments[1] ?? '' : mentionSegments(id)[0] ?? ''
  return `@${EXPERT_TEXT_PREFIX}[${displayName}]${expertId === '' ? '' : `[${expertId}]`}\u00A0`
}

/**
 * Model-facing serialization for a skill-expert chip.
 * Same as clipboard (`@expert:[Name][id]` + NBSP). Summon behavior is owned by system prompt /
 * tool descriptions — do not inject directives into the user-visible draft text.
 * @param expert - enabled expert row.
 */
export function expertModelSerializeText(expert: ExpertChipSource): string {
  return expertClipboardText(expert.name, expert.id)
}

/**
 * Build the insert payload used by both the composer button and `@` onPick.
 * @param expert - enabled expert row.
 */
export function buildExpertChip(expert: ExpertChipSource): ExpertReferenceInsert {
  return {
    source: EXPERT_CHIP_SOURCE,
    ref: expert.id,
    label: expert.name,
    appearance: 'session',
    clipboardText: expertClipboardText(expert.name, expert.id),
  }
}
