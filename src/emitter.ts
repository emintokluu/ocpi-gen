/**
 * emitter.ts
 *
 * Walks the AST produced by parser.ts and emits TypeScript source code as a
 * string.  No external dependencies.
 */

import type { AstNode, InterfaceNode, EnumNode, PropertyNode, EnumMemberNode } from './parser';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Wrap text into a JSDoc block comment, properly indented. */
function jsDocBlock(lines: string[], indent = ''): string {
  const body = lines.map((l) => `${indent} * ${l}`.trimEnd()).join('\n');
  return `${indent}/**\n${body}\n${indent} */`;
}

/** Emit a single-line JSDoc comment (/** ... *‌/) suitable for enum members. */
function jsDocInline(text: string, indent = ''): string {
  // Use a trailing-star comment so it stays on one line when text is short
  return `${indent}/** ${text.replace(/\*\//g, '* /')} */`;
}

/**
 * Build the JSDoc comment array for a description + optional @remarks/@see.
 */
function buildJsDocLines(opts: {
  description: string;
  remarks?: string;
  see?: string;
  maxLength?: number;
}): string[] {
  const lines: string[] = [];

  if (opts.description) {
    // Word-wrap at ~100 chars
    lines.push(...wordWrap(opts.description, 96));
  }

  if (opts.remarks) {
    lines.push('');
    lines.push('@remarks');
    lines.push(...wordWrap(opts.remarks, 94));
  }

  if (opts.maxLength !== undefined) {
    lines.push(`@maxLength ${opts.maxLength}`);
  }

  if (opts.see) {
    lines.push('');
    lines.push(`@see ${opts.see}`);
  }

  return lines;
}

/** Naïve word-wrap at a given column width. */
function wordWrap(text: string, width: number): string[] {
  // Strip AsciiDoc forced line-break markers " + " that may appear inside cell text
  text = text.replace(/ \+ /g, ' ').replace(/ \+$/g, '').trim();
  if (text.length <= width) return [text];
  const words = text.split(/\s+/);
  const result: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= width) {
      current += ' ' + word;
    } else {
      result.push(current);
      current = word;
    }
  }
  if (current) result.push(current);
  return result;
}

// ─── Interface emitter ────────────────────────────────────────────────────────

function emitProperty(prop: PropertyNode): string {
  const lines: string[] = [];

  if (prop.description || prop.maxLength !== undefined) {
    const docLines = buildJsDocLines({
      description: prop.description || '',
      maxLength: prop.maxLength,
    });
    lines.push(jsDocBlock(docLines, '  '));
  }

  const optMarker = prop.optional ? '?' : '';
  lines.push(`  ${prop.name}${optMarker}: ${prop.resolvedType};`);

  return lines.join('\n');
}

function emitInterface(node: InterfaceNode): string {
  const lines: string[] = [];

  // Build the @see label
  const kindLabel =
    node.blockKind === 'enum'
      ? 'enum'
      : node.blockKind === 'class'
      ? 'class'
      : 'Object';
  const seeLabel = `OCPI 2.2.1 - ${node.moduleLabel} - ${node.name} ${kindLabel}`;

  const docLines = buildJsDocLines({
    description: node.description || `The ${node.name} ${kindLabel}.`,
    remarks: node.remarks,
    see: seeLabel,
  });

  lines.push(jsDocBlock(docLines));
  lines.push(`export interface ${node.name} {`);

  for (let i = 0; i < node.properties.length; i++) {
    if (i > 0) lines.push('');
    lines.push(emitProperty(node.properties[i]));
  }

  lines.push('}');

  return lines.join('\n');
}

// ─── Enum emitter ─────────────────────────────────────────────────────────────

/**
 * Convert a raw enum value string into a valid TypeScript identifier.
 * - Starts with a digit → prefix with `V`
 * - Dots, hyphens, spaces → underscores
 * - Any remaining non-word chars → stripped
 *
 * Examples:
 *   "2.1.1"  → "V2_1_1"
 *   "2.0"    → "V2_0"
 *   "MY-VAL" → "MY_VAL"
 *   "AVAILABLE" → "AVAILABLE"  (unchanged)
 */
function toEnumKey(value: string): string {
  let key = value
    .replace(/[\s.\-]/g, '_')   // dots, hyphens, spaces → underscore
    .replace(/[^\w]/g, '')      // strip remaining non-word chars
    .replace(/__+/g, '_');      // collapse repeated underscores

  if (/^\d/.test(key)) key = 'V' + key;
  return key;
}

function emitEnumMember(member: EnumMemberNode): string {
  const lines: string[] = [];
  const key = toEnumKey(member.value);
  lines.push(jsDocInline(member.description || member.value, '  '));
  // If key differs from value, the string literal preserves the original
  lines.push(`  ${key} = '${member.value}',`);
  return lines.join('\n');
}

function emitEnum(node: EnumNode): string {
  const lines: string[] = [];

  const seeLabel = `OCPI 2.2.1 - ${node.moduleLabel} - ${node.name} enum`;

  const docLines = buildJsDocLines({
    description: node.description || `The ${node.name} enum.`,
    remarks: node.remarks,
    see: seeLabel,
  });

  lines.push(jsDocBlock(docLines));
  lines.push(`export enum ${node.name} {`);

  for (let i = 0; i < node.members.length; i++) {
    if (i > 0) lines.push('');
    lines.push(emitEnumMember(node.members[i]));
  }

  lines.push('}');

  return lines.join('\n');
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Walk the AST and produce a single TypeScript source string (legacy / stdout mode).
 *
 * @param nodes      AST produced by parseSegments()
 * @param sourceFile Original .asciidoc filename (used in file header comment)
 */
export function emit(nodes: AstNode[], sourceFile: string): string {
  const sections: string[] = [];

  // Collect all cross-module import hints globally (deduplicated)
  const globalHints = new Set<string>();
  for (const node of nodes) {
    if (node.kind === 'interface') {
      for (const prop of node.properties) {
        if (prop.importHint) globalHints.add(prop.importHint);
      }
    }
  }
  if (globalHints.size > 0) {
    sections.push([...globalHints].join('\n'));
  }

  for (const node of nodes) {
    if (node.kind === 'interface') {
      sections.push(emitInterface(node));
    } else {
      sections.push(emitEnum(node));
    }
  }

  return sections.join('\n\n') + '\n';
}

// ─── Per-type file emitter ────────────────────────────────────────────────────

/**
 * Compute the TypeScript import path from the current node's file to a referenced type.
 *
 * splitDirs=false  → both files are in the same flat directory → `./RefName`
 * splitDirs=true   → interfaces live in types/, enums in enums/
 *   - interface refs interface → `./RefName.interface`  (same dir)
 *   - interface refs enum     → `../enums/RefName.enum` (sibling dir)
 *   - enum refs anything      → shouldn't happen, but fallback `./RefName`
 */
function getImportPath(
  currentKind: 'interface' | 'enum',
  refName: string,
  refKind: 'interface' | 'enum',
  splitDirs: boolean
): string {
  if (!splitDirs) return `./${refName}`;
  if (currentKind === 'interface' && refKind === 'enum') {
    return `../enums/${refName}.enum`;
  }
  if (currentKind === 'interface' && refKind === 'interface') {
    return `./${refName}.interface`;
  }
  return `./${refName}`;
}

/**
 * Emit a single self-contained .ts file for one AST node.
 *
 * Computes the minimal set of `import type` / `import` statements needed by
 * this type, using the provided `typeKindMap` to decide whether each referenced
 * type is an interface (→ `import type`) or an enum (→ `import`).
 *
 * @param node        The single InterfaceNode or EnumNode to emit.
 * @param typeKindMap Map from TypeScript type name → 'interface' | 'enum'
 *                    for every type in the full parsed universe.
 * @param sourceFile  .asciidoc basename (used in header comment).
 * @param splitDirs   When true, uses split types/ + enums/ directory structure
 *                    with suffixed filenames (.interface.ts / .enum.ts).
 */
export function emitPerTypeFile(
  node: AstNode,
  typeKindMap: ReadonlyMap<string, 'interface' | 'enum'>,
  sourceFile: string,
  splitDirs = false
): string {
  const sections: string[] = [];

  // ── Collect referenced type names ────────────────────────────────────────
  const referencedTypes = new Set<string>();

  if (node.kind === 'interface') {
    for (const prop of node.properties) {
      // resolvedType may be "Foo" or "Foo[]" — extract the bare name
      const bare = prop.resolvedType.replace(/\[\]$/, '').trim();
      if (typeKindMap.has(bare) && bare !== node.name) {
        referencedTypes.add(bare);
      }
    }
  }
  // Enums never reference other types directly.

  // ── Import statements ────────────────────────────────────────────────────
  if (referencedTypes.size > 0) {
    const importLines: string[] = [];
    const sorted = [...referencedTypes].sort();
    const currentKind = node.kind === 'enum' ? 'enum' : 'interface';
    for (const typeName of sorted) {
      const refKind = typeKindMap.get(typeName) ?? 'interface';
      const isEnum = refKind === 'enum';
      const keyword = isEnum ? 'import' : 'import type';
      const importPath = getImportPath(currentKind, typeName, refKind, splitDirs);
      importLines.push(`${keyword} { ${typeName} } from '${importPath}';`);
    }
    sections.push(importLines.join('\n'));
  }

  // ── Body ─────────────────────────────────────────────────────────────────
  if (node.kind === 'interface') {
    sections.push(emitInterface(node));
  } else {
    sections.push(emitEnum(node));
  }

  return sections.join('\n\n') + '\n';
}

// ─── Barrel emitter ───────────────────────────────────────────────────────────

/**
 * Emit a sub-barrel `index.ts` for a single subdirectory.
 *
 * @param nodes       All AST nodes for this subdirectory only.
 * @param subKind     'interface' → types/ directory; 'enum' → enums/ directory.
 */
export function emitSubBarrel(
  nodes: AstNode[],
  subKind: 'interface' | 'enum'
): string {
  const sorted = [...nodes].sort((a, b) => a.name.localeCompare(b.name));
  const isEnumDir = subKind === 'enum';
  const lines: string[] = [];

  for (const node of sorted) {
    const suffix = isEnumDir ? '.enum' : '.interface';
    const keyword = isEnumDir ? 'export' : 'export type';
    lines.push(`${keyword} { ${node.name} } from './${node.name}${suffix}';`);
  }

  return lines.join('\n') + '\n';
}

/**
 * Emit the root `index.ts` barrel file.
 *
 * splitDirs=false → lists every type explicitly (legacy flat mode).
 * splitDirs=true  → delegates to sub-barrels (`./types` and `./enums`).
 *
 * @param nodes       All AST nodes across all parsed files.
 * @param typeKindMap Map from type name → 'interface' | 'enum'.
 * @param splitDirs   When true, root barrel just re-exports from sub-directories.
 */
export function emitBarrel(
  nodes: AstNode[],
  typeKindMap: ReadonlyMap<string, 'interface' | 'enum'>,
  splitDirs = false
): string {
  if (splitDirs) {
    return `export * from './enums';\nexport * from './types';\n`;
  }

  // Flat mode: one export line per type
  const lines: string[] = [];
  const sorted = [...nodes].sort((a, b) => a.name.localeCompare(b.name));
  for (const node of sorted) {
    const isEnum = typeKindMap.get(node.name) === 'enum';
    const keyword = isEnum ? 'export' : 'export type';
    lines.push(`${keyword} { ${node.name} } from './${node.name}';`);
  }
  return lines.join('\n') + '\n';
}
