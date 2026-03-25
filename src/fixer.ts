/**
 * fixer.ts
 *
 * Post-generation import fixer.
 *
 * After all .interface.ts files are written, this module scans each one,
 * detects type references in property declarations that are NOT primitive and
 * NOT already imported, then patches the file with the missing import lines.
 *
 * This handles cases where the parser could not resolve a cross-reference
 * at parse time (e.g. DisplayText from types.asciidoc).
 *
 * No external dependencies – only Node.js built-ins.
 */

import * as fs from 'fs';
import * as path from 'path';

// ─── Constants ────────────────────────────────────────────────────────────────

/** TypeScript built-in / primitive type names that never need an import. */
const PRIMITIVES = new Set([
  'string', 'number', 'boolean', 'void', 'any', 'never',
  'null', 'undefined', 'object', 'unknown', 'bigint', 'symbol',
  'Date', 'Array', 'Record', 'Partial', 'Required', 'Readonly',
  'Promise', 'Set', 'Map',
]);

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Extract the set of type names that are already imported in a file.
 * Handles both `import { X }` and `import type { X }`.
 */
function extractImportedNames(content: string): Set<string> {
  const names = new Set<string>();
  const re = /^import(?:\s+type)?\s*\{([^}]+)\}\s+from/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(content)) !== null) {
    m[1].split(',').forEach((n) => {
      const trimmed = n.trim();
      if (trimmed) names.add(trimmed);
    });
  }
  return names;
}

/**
 * Extract all custom type names referenced in property declarations.
 *
 * Matches lines of the form:
 *   propertyName: TypeName;
 *   propertyName?: TypeName;
 *   propertyName: TypeName[];
 *   propertyName?: TypeName[];
 *
 * Only captures names that start with an uppercase letter (custom types).
 */
function extractReferencedTypes(content: string): Set<string> {
  const types = new Set<string>();
  // Match property type positions:  `word?: TypeName` or `word: TypeName`
  const re = /^\s+\w[\w]*\??\s*:\s*([A-Z][A-Za-z0-9]*)\[?\]?\s*;/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(content)) !== null) {
    types.add(m[1]);
  }
  return types;
}

/**
 * Extract the exported type name from a file (self-reference needs no import).
 */
function extractSelfName(content: string): string | null {
  const m = content.match(/^export\s+(?:interface|enum)\s+(\w+)/m);
  return m ? m[1] : null;
}

/**
 * Find the index of the last `import ...` line in the file's lines array.
 * Returns -1 if no imports exist.
 */
function findLastImportLine(lines: string[]): number {
  let last = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^import/.test(lines[i])) last = i;
  }
  return last;
}

/**
 * Build a TypeScript import statement for a given type name.
 */
function buildImportLine(
  typeName: string,
  typeKindMap: ReadonlyMap<string, 'interface' | 'enum'>,
  splitDirs: boolean
): string {
  const refKind = typeKindMap.get(typeName) ?? 'interface';
  const isEnum = refKind === 'enum';
  const keyword = isEnum ? 'import' : 'import type';
  let importPath: string;
  if (splitDirs) {
    importPath = isEnum ? `../enums/${typeName}.enum` : `./${typeName}.interface`;
  } else {
    importPath = `./${typeName}`;
  }
  return `${keyword} { ${typeName} } from '${importPath}';`;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Scan a single generated interface file for missing imports and patch it
 * in-place.
 *
 * @param filePath    Absolute path to the .interface.ts file.
 * @param typeKindMap Map of all known type names → 'interface' | 'enum'.
 * @param splitDirs   Whether the split types/enums directory structure is used.
 * @returns true if the file was modified, false if nothing was needed.
 */
export function fixFileImports(
  filePath: string,
  typeKindMap: ReadonlyMap<string, 'interface' | 'enum'>,
  splitDirs: boolean
): boolean {
  const content = fs.readFileSync(filePath, 'utf8');

  const selfName       = extractSelfName(content);
  const alreadyImported = extractImportedNames(content);
  const referencedTypes = extractReferencedTypes(content);

  // Determine missing: referenced, known, not primitive, not self, not imported
  const missing: string[] = [];
  for (const typeName of referencedTypes) {
    if (
      !PRIMITIVES.has(typeName) &&
      typeName !== selfName &&
      !alreadyImported.has(typeName) &&
      typeKindMap.has(typeName)
    ) {
      missing.push(typeName);
    }
  }

  if (missing.length === 0) return false;

  missing.sort();

  const newImports = missing.map((name) =>
    buildImportLine(name, typeKindMap, splitDirs)
  );

  // Insert after the last existing import line, or after the header block
  const lines = content.split('\n');
  const lastImport = findLastImportLine(lines);

  if (lastImport >= 0) {
    lines.splice(lastImport + 1, 0, ...newImports);
  } else {
    // No existing imports – insert right before the first JSDoc / export line
    const firstDocOrExport = lines.findIndex(
      (l) => l.startsWith('/**') || l.startsWith('export')
    );
    const insertAt = firstDocOrExport >= 0 ? firstDocOrExport : 0;
    lines.splice(insertAt, 0, ...newImports, '');
  }

  fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
  return true;
}

/**
 * Scan ALL generated interface files in the output directory and patch any
 * missing imports.
 *
 * @param outDir      Root output directory (contains types/ and/or enums/).
 * @param typeKindMap Map of all known type names → 'interface' | 'enum'.
 * @param splitDirs   Whether the split types/enums directory structure is used.
 * @returns Number of files that were patched.
 */
export function fixAllImports(
  outDir: string,
  typeKindMap: ReadonlyMap<string, 'interface' | 'enum'>,
  splitDirs: boolean
): number {
  // Determine which directories to scan
  const scanDirs = splitDirs
    ? [path.join(outDir, 'types')]   // only interface files need imports
    : [outDir];

  let patchedCount = 0;

  for (const dir of scanDirs) {
    if (!fs.existsSync(dir)) continue;

    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.ts') && f !== 'index.ts');

    for (const file of files) {
      const filePath = path.join(dir, file);
      const wasPatched = fixFileImports(filePath, typeKindMap, splitDirs);
      if (wasPatched) {
        console.error(`  [fix] Added missing imports → ${path.relative(outDir, filePath)}`);
        patchedCount++;
      }
    }
  }

  return patchedCount;
}
