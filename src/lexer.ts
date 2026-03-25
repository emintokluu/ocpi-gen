/**
 * lexer.ts
 *
 * Tokenises a raw AsciiDoc file into a flat list of RawSegments.
 * Each segment represents exactly one Object/Class/Enum block (anchor +
 * ==== header through the next such block or EOF).
 *
 * No external dependencies – only Node.js built-ins.
 */

import * as fs from 'fs';

// ─── Public types ─────────────────────────────────────────────────────────────

export type BlockKind = 'object' | 'class' | 'enum';

/**
 * A raw, unprocessed type-definition block cut from the AsciiDoc source.
 */
export interface RawSegment {
  /** The anchor id, e.g. "mod_locations_geolocation_class" */
  anchorId: string;
  /** The human-readable name extracted from the ==== header, e.g. "GeoLocation" */
  rawName: string;
  /** Whether the block is an Object, Class or Enum */
  kind: BlockKind;
  /** All lines belonging to this block (after the header line) */
  bodyLines: string[];
}

// ─── Internals ────────────────────────────────────────────────────────────────

/**
 * Regex that matches an AsciiDoc anchor on its own line.
 * Group 1 = full anchor id  (e.g. "mod_locations_geolocation_class")
 */
const ANCHOR_RE = /^\[\[([a-zA-Z0-9_]+)\]\]$/;

/**
 * Regex that matches a level-3 or level-4 AsciiDoc section header.
 * types.asciidoc uses === (level-3), mod_* files use ==== (level-4).
 * Group 1 = raw header text (e.g. "_Location_ Object" or "Status _enum_")
 */
const HEADER_RE = /^={3,4}\s+(.+)$/;

/**
 * Determines whether a header text represents a type-definition block and,
 * if so, which kind.
 * Returns null when the header should be skipped.
 */
function classifyHeader(headerText: string): { name: string; kind: BlockKind } | null {
  const lower = headerText.toLowerCase();

  if (lower.includes('_enum_') || lower.endsWith(' enum')) {
    const name = extractName(headerText);
    return name ? { name, kind: 'enum' } : null;
  }

  if (lower.includes('_class_') || lower.endsWith(' class')) {
    const name = extractName(headerText);
    return name ? { name, kind: 'class' } : null;
  }

  // Object: "_Location_ Object" or "EVSE Object" etc.
  // Must end with " Object" (case-insensitive) but the name before it must be
  // a single word – this prevents prose section titles like
  // "Client Owned Object Push" from matching.
  if (/\bObject\b/i.test(headerText)) {
    const name = extractName(headerText);
    return name && /^[A-Z]\S*$/.test(name) ? { name, kind: 'object' } : null;
  }

  return null;
}

/**
 * Strips leading/trailing underscores and the kind keyword, returning just the
 * Pascal-case type name.
 *
 * Examples:
 *   "_Location_ Object"  → "Location"
 *   "GeoLocation _class_" → "GeoLocation"
 *   "Status _enum_"       → "Status"
 *   "ConnectorType _enum_"→ "ConnectorType"
 */
function extractName(headerText: string): string | null {
  let text = headerText.trim();

  // Strip kind keywords (with surrounding italic underscores)
  text = text
    .replace(/_?_?enum_?_?/gi, '')
    .replace(/_?_?class_?_?/gi, '')
    .replace(/\bObject\b/gi, '');

  // Strip any remaining leading/trailing underscores (AsciiDoc italic markers)
  text = text.replace(/^[_ ]+|[_ ]+$/g, '').trim();

  if (!text) return null;
  return text;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Reads `filePath` and returns an ordered array of RawSegments, one per
 * type-definition block found in the document.
 */
export function tokenise(filePath: string): RawSegment[] {
  const raw = fs.readFileSync(filePath, 'utf8');
  const lines = raw.split(/\r?\n/);

  const segments: RawSegment[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const anchorMatch = ANCHOR_RE.exec(line);

    if (anchorMatch) {
      const anchorId = anchorMatch[1];
      const nextLine = lines[i + 1] ?? '';
      const headerMatch = HEADER_RE.exec(nextLine);

      if (headerMatch) {
        const classification = classifyHeader(headerMatch[1]);
        if (classification) {
          // Collect body lines until next anchor+header pair or EOF
          const bodyLines: string[] = [];
          let j = i + 2; // skip anchor line and header line
          while (j < lines.length) {
            const candidate = lines[j];
            const nextAnchorMatch = ANCHOR_RE.exec(candidate);
            if (nextAnchorMatch) {
              // Peek ahead to check if this anchor is followed by a ==== header
              const peekHeader = lines[j + 1] ?? '';
              const peekHeaderMatch = HEADER_RE.exec(peekHeader);
              if (peekHeaderMatch && classifyHeader(peekHeaderMatch[1]) !== null) {
                // This is the start of the next type block – stop here
                break;
              }
            }
            bodyLines.push(candidate);
            j++;
          }
          segments.push({
            anchorId,
            rawName: classification.name,
            kind: classification.kind,
            bodyLines,
          });
          i = j; // resume from the next block
          continue;
        }
      }
    }

    i++;
  }

  return segments;
}
