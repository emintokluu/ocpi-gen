/**
 * parser.ts
 *
 * Converts RawSegments (from the lexer) into a typed AST composed of
 * InterfaceNode and EnumNode values.
 *
 * Key responsibilities:
 *  - Extract the prose description paragraph
 *  - Parse property/value tables
 *  - Resolve OCPI types → TypeScript types
 *  - Carry forward @maxLength constraints found on CiString/string types
 */

import type { RawSegment, BlockKind } from './lexer';

// ─── AST types ────────────────────────────────────────────────────────────────

export interface PropertyNode {
  name: string;
  tsType: string;
  cardinality: '1' | '?' | '*' | '+';
  /** Resolved TypeScript type including array brackets */
  resolvedType: string;
  /** Whether the property is optional (? or *) */
  optional: boolean;
  description: string;
  /** e.g. 36 for CiString(36) */
  maxLength?: number;
  /** When the referenced type lives in another module */
  importHint?: string;
}

export interface InterfaceNode {
  kind: 'interface';
  blockKind: BlockKind; // 'object' | 'class'
  name: string;
  anchorId: string;
  description: string;
  properties: PropertyNode[];
  /** Raw @remarks content (from NOTE: blocks) */
  remarks?: string;
  /** Module label for @see, e.g. "mod_locations" */
  moduleLabel: string;
}

export interface EnumMemberNode {
  value: string;
  description: string;
}

export interface EnumNode {
  kind: 'enum';
  name: string;
  anchorId: string;
  description: string;
  members: EnumMemberNode[];
  remarks?: string;
  moduleLabel: string;
}

export type AstNode = InterfaceNode | EnumNode;

// ─── Type registry (anchor → TS type name) ───────────────────────────────────

/** Populated during parsing; maps anchorId → TypeScript type name */
const typeRegistry = new Map<string, string>();

export function getTypeRegistry(): ReadonlyMap<string, string> {
  return typeRegistry;
}

// Reset registry so the parser is reentrant across CLI calls
export function resetRegistry(): void {
  typeRegistry.clear();
}

// ─── OCPI primitive → TypeScript type mapping ─────────────────────────────────

const PRIMITIVE_MAP: Record<string, string> = {
  cistring: 'string',
  string: 'string',
  int: 'number',
  integer: 'number',
  number: 'number',
  decimal: 'number',
  boolean: 'boolean',
  datetime: 'string', // ISO 8601
  url: 'string',      // URL string
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Strip AsciiDoc cross-reference markup, keeping only the display name.
 *   <<anchor,DisplayName>> → DisplayName
 *   <<anchor>>             → anchor
 * Also handles external-file refs:  <<file.asciidoc#anchor,Name>> → Name
 */
function stripCrossRefs(text: string): string {
  return text.replace(/<<[^,>\s]+(?:#[^,>\s]+)?,([^>]+)>>/g, '$1')
             .replace(/<<([^>]+)>>/g, '$1');
}

/**
 * Strip AsciiDoc-specific markup from prose lines:
 *  - Cross-references
 *  - HTML entities (&gt; &amp; etc.)
 *  - Forced line-break marker " +"
 *  - Leading asterisks used for NOTE/WARNING labels
 *  - image:: directives
 *  - source/[source...] blocks – excluded entirely elsewhere
 */
function stripMarkup(text: string): string {
  let t = stripCrossRefs(text);
  t = t.replace(/&amp;/g, '&')
        .replace(/&gt;/g, '>')
        .replace(/&lt;/g, '<')
        .replace(/&nbsp;/g, ' ')
        .replace(/ \+$/g, '')
        .replace(/\bimage::[^\[]+\[[^\]]*\]/g, '')
        .replace(/\[source[^\]]*\]/g, '')
        .replace(/^----$/, '')
        .replace(/^\*+\s*/, '')
        .trim();
  return t;
}

/**
 * Extracts the prose description block: all text between the header line
 * and the first table directive ([cols=...]) or another block directive.
 * Drops NOTE: lines and collects them separately as remarks.
 */
function extractDescription(bodyLines: string[]): { description: string; remarks: string } {
  const descLines: string[] = [];
  const remarkLines: string[] = [];
  let inSourceBlock = false;

  for (const raw of bodyLines) {
    const line = raw.trim();

    // Stop at the property/value table
    if (line.startsWith('[cols=') || line === '|===') break;

    // Skip source block delimiters and their content
    if (line === '----') { inSourceBlock = !inSourceBlock; continue; }
    if (inSourceBlock) continue;

    // Skip block attribute lines like [source,json]
    if (/^\[.*\]$/.test(line)) continue;

    // Skip image directives
    if (line.startsWith('image::')) continue;

    // Capture NOTE lines as remarks
    if (/^NOTE:/i.test(line)) {
      remarkLines.push(line.replace(/^NOTE:\s*/i, '').trim());
      continue;
    }

    // Skip empty lines that would just pad the description
    if (!line) {
      if (descLines.length > 0) descLines.push(''); // allow one blank line separator
      continue;
    }

    descLines.push(stripMarkup(line));
  }

  // Trim trailing blank lines
  while (descLines.length && descLines[descLines.length - 1] === '') descLines.pop();

  return {
    description: descLines.join(' ').replace(/\s{2,}/g, ' ').trim(),
    remarks: remarkLines.join(' ').trim(),
  };
}

/**
 * Parse a single AsciiDoc table (|=== ... |===) from bodyLines starting at
 * the given index. Returns parsed rows as string[][] and the index after |===.
 */
function parseTable(
  bodyLines: string[],
  startIdx: number
): { rows: string[][]; endIdx: number } {
  const rows: string[][] = [];
  let i = startIdx;

  // Advance to the opening |===
  while (i < bodyLines.length && bodyLines[i].trim() !== '|===') i++;
  i++; // skip opening |===

  if (i >= bodyLines.length) return { rows, endIdx: i };

  let currentRow: string[] = [];
  let currentCell = '';

  const flushCell = () => {
    currentRow.push(currentCell.replace(/ \+\s*$/, '').trim());
    currentCell = '';
  };

  const flushRow = () => {
    if (currentRow.length > 0) {
      rows.push(currentRow);
      currentRow = [];
    }
  };

  while (i < bodyLines.length) {
    const raw = bodyLines[i];
    const line = raw.trim();

    if (line === '|===') {
      // End of table
      if (currentCell.trim()) flushCell();
      flushRow();
      i++;
      break;
    }

    if (line.startsWith('|')) {
      // A line starting with | may contain multiple cells separated by |
      // But a cell value may itself contain | if escaped – we don't encounter
      // that in the OCPI spec, so a simple split is safe.

      // If we already accumulated a cell, the previous row is complete
      if (currentRow.length > 0 || currentCell.trim()) {
        flushCell();
        flushRow();
      }

      // Split on | – first element before the first | is always empty
      const parts = line.split('|');
      // parts[0] is always '' (line starts with |)
      for (let p = 1; p < parts.length; p++) {
        if (p > 1) {
          flushCell();
        }
        currentCell = parts[p];
      }
    } else {
      // Continuation of the current cell (multi-line)
      if (line) {
        currentCell += ' ' + line;
      }
    }

    i++;
  }

  // Flush any trailing content
  if (currentCell.trim()) { flushCell(); flushRow(); }

  return { rows, endIdx: i };
}

// ─── Type resolution ──────────────────────────────────────────────────────────

/**
 * Resolves an OCPI type cell value to a TypeScript type string.
 *
 * Examples:
 *   "<<mod_locations_geolocation_class,GeoLocation>>"  → "GeoLocation"
 *   "<<types.asciidoc#types_cistring_type,CiString>>(36)" → "string"  (maxLength=36)
 *   "int"  → "number"
 *   "boolean" → "boolean"
 *   "DateTime" → "string"
 */
function resolveType(
  raw: string,
  anchorRegistry: Map<string, string>
): { tsType: string; maxLength?: number; importHint?: string } {
  let text = raw.trim();

  // Extract max-length constraint e.g. (36) or (255)
  let maxLength: number | undefined;
  const constraintMatch = text.match(/\((\d+)\)\s*$/);
  if (constraintMatch) {
    maxLength = parseInt(constraintMatch[1], 10);
    text = text.slice(0, text.length - constraintMatch[0].length).trim();
  }

  // Cross-reference:  <<anchor,Name>>  or  <<file#anchor,Name>>
  const xrefMatch = text.match(/^<<([^,>\s]+(?:#[^,>\s]+)?),([^>]+)>>$/);
  if (xrefMatch) {
    const anchor = xrefMatch[1];
    const displayName = xrefMatch[2].trim();

    // anchor may be "file.asciidoc#anchor_id" or just "anchor_id"
    const anchorId = anchor.includes('#') ? anchor.split('#')[1] : anchor;

    // Check registry first
    if (anchorRegistry.has(anchorId)) {
      return { tsType: anchorRegistry.get(anchorId)!, maxLength };
    }

    // Check if it's a known primitive anchor (types.asciidoc types)
    const lowerDisplay = displayName.toLowerCase();
    if (PRIMITIVE_MAP[lowerDisplay]) {
      return { tsType: PRIMITIVE_MAP[lowerDisplay], maxLength };
    }

    // Unknown cross-module reference – return display name with a TODO hint
    const sourceModule = anchorId.split('_')[0] + '_' + anchorId.split('_')[1]; // e.g. "mod_tokens"
    return {
      tsType: displayName,
      maxLength,
      importHint: `// TODO: import { ${displayName} } from './${sourceModule}'`,
    };
  }

  // Plain primitive (no cross-ref markup)
  const lower = text.toLowerCase();
  if (PRIMITIVE_MAP[lower]) {
    return { tsType: PRIMITIVE_MAP[lower], maxLength };
  }

  // int(N): e.g. "int(5)"  – already stripped constraint above
  if (lower === 'int' || lower === 'integer') {
    return { tsType: 'number', maxLength };
  }

  // Fallback: use as-is (likely a type from this module that wasn't registered yet)
  return { tsType: text, maxLength };
}

// ─── Cardinality helpers ──────────────────────────────────────────────────────

function cardinalityToOptional(card: string): boolean {
  return card === '?' || card === '*';
}

function cardinalityToArray(card: string): boolean {
  return card === '*' || card === '+';
}

function buildResolvedType(tsType: string, card: string): string {
  return cardinalityToArray(card) ? `${tsType}[]` : tsType;
}

// ─── Property table parser ─────────────────────────────────────────────────────

/**
 * Parses an interface property table from the body lines.
 * The header row is expected to be: Property | Type | Card. | Description
 */
function parseProperties(
  bodyLines: string[],
  anchorRegistry: Map<string, string>
): PropertyNode[] {
  // Find the [cols=...] directive followed by |===
  let tableStart = -1;
  for (let i = 0; i < bodyLines.length; i++) {
    if (bodyLines[i].trim().startsWith('[cols=') || bodyLines[i].trim() === '|===') {
      tableStart = i;
      break;
    }
  }
  if (tableStart === -1) return [];

  const { rows } = parseTable(bodyLines, tableStart);

  const properties: PropertyNode[] = [];

  for (const row of rows) {
    if (row.length < 2) continue;

    // Skip the header row
    const first = row[0].trim().toLowerCase();
    if (first === 'property' || first === 'value' || first === 'parameter' || first === 'type') continue;

    // Skip "_Choice: one of three_" and "> " subrows
    if (first.startsWith('_choice') || first.startsWith('> ') || first.startsWith('&gt;')) continue;

    if (row.length >= 4) {
      // Property table: name | type | card | description
      const name = stripMarkup(row[0]);
      const rawType = row[1].trim();
      const card = row[2].trim() as '1' | '?' | '*' | '+';
      const description = stripMarkup(stripCrossRefs(row[3]));

      if (!name || name.startsWith('_')) continue;

      const { tsType, maxLength, importHint } = resolveType(rawType, anchorRegistry);
      const resolvedType = buildResolvedType(tsType, card);

      properties.push({
        name,
        tsType,
        cardinality: card,
        resolvedType,
        optional: cardinalityToOptional(card),
        description,
        ...(maxLength !== undefined && { maxLength }),
        ...(importHint && { importHint }),
      });
    }
  }

  return properties;
}

// ─── Enum value table parser ──────────────────────────────────────────────────

/**
 * Parses an enum value table from body lines.
 * The header row is expected to be: Value | Description
 */
function parseEnumMembers(bodyLines: string[]): EnumMemberNode[] {
  let tableStart = -1;
  for (let i = 0; i < bodyLines.length; i++) {
    if (bodyLines[i].trim().startsWith('[cols=') || bodyLines[i].trim() === '|===') {
      tableStart = i;
      break;
    }
  }
  if (tableStart === -1) return [];

  const { rows } = parseTable(bodyLines, tableStart);
  const members: EnumMemberNode[] = [];

  for (const row of rows) {
    if (row.length < 2) continue;

    const col0 = row[0].trim();

    // Skip header rows
    const col0Lower = col0.toLowerCase();
    if (
      col0Lower === 'value' ||
      col0Lower === 'module' ||
      col0Lower === 'name'  ||
      col0Lower === 'parameter'
    ) continue;

    // Skip sub-headers / choice rows
    if (col0.startsWith('_') || col0.startsWith('> ')) continue;

    // ── 3-column format: Module | ModuleID | Remark ──────────────────────
    // Detected when col0 is an AsciiDoc cross-reference  <<anchor,Name>>
    // and col1 is a plain identifier (no spaces, not a cross-ref).
    if (/^<</.test(col0) && row.length >= 2) {
      const identifier = row[1].trim().split(/\s+/)[0]; // take first word (ignore multi-line continuation)
      if (identifier && !identifier.startsWith('<<') && !identifier.includes('|')) {
        const description = stripMarkup(stripCrossRefs(row.length >= 3 ? row[2] : row[1]));
        // Use UPPER_SNAKE_CASE identifier as the enum key for consistency,
        // but keep the raw lowercase string as the value.
        members.push({
          value: identifier,
          description,
        });
        continue;
      }
    }

    // ── Standard 2-column format: Value | Description ─────────────────────
    // Skip rows where col0 is a cross-ref that wasn't caught above (malformed)
    if (/^<</.test(col0)) continue;

    members.push({
      value: col0,
      description: stripMarkup(stripCrossRefs(row[1])),
    });
  }

  return members;
}


// ─── Module label extraction ──────────────────────────────────────────────────

/**
 * Derive a human-friendly module label from the anchorId.
 * "mod_locations_geolocation_class" → "mod_locations"
 */
function moduleLabel(anchorId: string): string {
  const parts = anchorId.split('_');
  if (parts.length >= 2) return `${parts[0]}_${parts[1]}`;
  return parts[0];
}

// ─── NOTE remarks extraction ──────────────────────────────────────────────────

function extractRemarks(bodyLines: string[]): string {
  const noteLines: string[] = [];
  for (const line of bodyLines) {
    if (/^NOTE:/i.test(line.trim())) {
      noteLines.push(line.replace(/^NOTE:\s*/i, '').trim());
    }
  }
  return noteLines.join(' ');
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Parse an ordered list of RawSegments into AST nodes.
 * Must be called after resetRegistry() when processing a new file.
 */
export function parseSegments(segments: RawSegment[]): AstNode[] {
  // First pass: register all type names so forward-refs resolve correctly
  for (const seg of segments) {
    typeRegistry.set(seg.anchorId, seg.rawName);
  }

  const nodes: AstNode[] = [];

  for (const seg of segments) {
    const mod = moduleLabel(seg.anchorId);

    if (seg.kind === 'enum') {
      const { description } = extractDescription(seg.bodyLines);
      const remarks = extractRemarks(seg.bodyLines);
      const members = parseEnumMembers(seg.bodyLines);

      nodes.push({
        kind: 'enum',
        name: seg.rawName,
        anchorId: seg.anchorId,
        description,
        members,
        ...(remarks && { remarks }),
        moduleLabel: mod,
      } satisfies EnumNode);
    } else {
      // object or class → interface
      const { description } = extractDescription(seg.bodyLines);
      const remarks = extractRemarks(seg.bodyLines);
      const properties = parseProperties(seg.bodyLines, typeRegistry);

      nodes.push({
        kind: 'interface',
        blockKind: seg.kind,
        name: seg.rawName,
        anchorId: seg.anchorId,
        description,
        properties,
        ...(remarks && { remarks }),
        moduleLabel: mod,
      } satisfies InterfaceNode);
    }
  }

  return nodes;
}
