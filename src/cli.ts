#!/usr/bin/env node
/**
 * cli.ts – entry point for the OCPI TypeScript code generator.
 *
 * Modes
 * ─────
 * 1. Single-file mode (original):
 *      npx ts-node src/cli.ts <module.asciidoc> [--out <output.ts>] [--dry-run]
 *
 * 2. Per-type directory mode (new):
 *      npx ts-node src/cli.ts --types-dir <outDir> [--spec-dir <specDir>] [--dry-run]
 *
 *    Processes types.asciidoc first (to seed the cross-ref registry), then all
 *    mod_*.asciidoc files alphabetically.  Writes one .ts per type into
 *    <outDir>/types/ and a barrel <outDir>/types/index.ts.
 *
 * Options (both modes):
 *   --dry-run        Print AST as JSON (single-file) or list files that would
 *                    be written (per-type) without writing anything.
 *   --help           Show this help message.
 */

import * as fs from 'fs';
import * as path from 'path';
import { tokenise } from './lexer';
import { parseSegments, resetRegistry, AstNode } from './parser';
import { emit, emitPerTypeFile, emitBarrel, emitSubBarrel } from './emitter';
import { fixAllImports } from './fixer';

// ─── Help ─────────────────────────────────────────────────────────────────────

function printHelp(): void {
  console.log(`
ocpi-gen — OCPI 2.2.1 AsciiDoc → TypeScript code generator

Single-file mode:
  npx ts-node src/cli.ts <module.asciidoc> [--out <output.ts>] [--dry-run]

Per-type directory mode:
  npx ts-node src/cli.ts --types-dir <outDir> [--spec-dir <specDir>] [--dry-run]

Options:
  --out <file>        (single-file) Write generated TS to <file>; defaults to stdout.
  --types-dir <dir>   (per-type)   Root output directory; types go into <dir>/types/.
  --spec-dir <dir>    (per-type)   Directory containing .asciidoc files.
                                   Defaults to the directory containing this script's
                                   parent (i.e. the spec root).
  --dry-run           Single-file: print AST JSON.
                      Per-type: list files that would be written without writing them.
  --help              Show this message.

Examples:
  npx ts-node src/cli.ts ../mod_locations.asciidoc
  npx ts-node src/cli.ts ../mod_tokens.asciidoc --out ../generated/tokens.ts
  npx ts-node src/cli.ts --types-dir ../output --spec-dir ..
  npx ts-node src/cli.ts --types-dir ../output --dry-run
`.trim());
}

// ─── Argument parsing ─────────────────────────────────────────────────────────

type CliMode =
  | { mode: 'single'; inputFile: string; outFile: string | null; dryRun: boolean }
  | { mode: 'types-dir'; typesDir: string; specDir: string; dryRun: boolean };

function parseArgs(argv: string[]): CliMode | null {
  const args = argv.slice(2);

  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
    return null;
  }

  const dryRun = args.includes('--dry-run');

  // Per-type mode
  const typesDirIdx = args.indexOf('--types-dir');
  if (typesDirIdx !== -1) {
    const typesDir = args[typesDirIdx + 1];
    if (!typesDir || typesDir.startsWith('--')) {
      console.error('Error: --types-dir requires a directory argument.');
      process.exitCode = 1;
      return null;
    }

    const specDirIdx = args.indexOf('--spec-dir');
    // Default spec dir: two levels up from src/ (i.e. the ocpi-2.2.1 root)
    const defaultSpecDir = path.resolve(__dirname, '..', '..');
    const specDir =
      specDirIdx !== -1 && args[specDirIdx + 1] && !args[specDirIdx + 1].startsWith('--')
        ? args[specDirIdx + 1]
        : defaultSpecDir;

    return { mode: 'types-dir', typesDir, specDir, dryRun };
  }

  // Single-file mode
  const inputFile = args.find((a) => !a.startsWith('--'));
  if (!inputFile) {
    console.error('Error: no input file or --types-dir specified.\nRun with --help for usage.');
    process.exitCode = 1;
    return null;
  }

  const outIdx = args.indexOf('--out');
  const outFile =
    outIdx !== -1 && args[outIdx + 1] && !args[outIdx + 1].startsWith('--')
      ? args[outIdx + 1]
      : null;

  return { mode: 'single', inputFile, outFile, dryRun };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Lex + parse a single .asciidoc file, returning its AST nodes. */
function processFile(filePath: string): AstNode[] {
  const segments = tokenise(filePath);
  if (segments.length === 0) {
    console.error(`  (no type blocks found in ${path.basename(filePath)})`);
  } else {
    console.error(`  ${path.basename(filePath)}: ${segments.length} type blocks`);
  }
  return parseSegments(segments);
}

/** Write text to a file, creating parent directories as needed. */
function writeFile(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

// ─── Single-file mode ─────────────────────────────────────────────────────────

function runSingle(opts: Extract<CliMode, { mode: 'single' }>): void {
  const resolvedInput = path.resolve(opts.inputFile);

  if (!fs.existsSync(resolvedInput)) {
    console.error(`Error: file not found: ${resolvedInput}`);
    process.exitCode = 1;
    return;
  }

  resetRegistry();
  const ast = processFile(resolvedInput);

  let output: string;
  if (opts.dryRun) {
    output = JSON.stringify(ast, null, 2);
  } else {
    output = emit(ast, path.basename(resolvedInput));
  }

  if (opts.outFile) {
    const resolvedOut = path.resolve(opts.outFile);
    writeFile(resolvedOut, output);
    console.error(`Written to ${resolvedOut}`);
  } else {
    process.stdout.write(output);
  }
}

// ─── Per-type directory mode ──────────────────────────────────────────────────

function runTypesDir(opts: Extract<CliMode, { mode: 'types-dir' }>): void {
  const specDir = path.resolve(opts.specDir);
  const outDir  = path.resolve(opts.typesDir);

  if (!fs.existsSync(specDir)) {
    console.error(`Error: spec directory not found: ${specDir}`);
    process.exitCode = 1;
    return;
  }

  // ── Discover .asciidoc files ─────────────────────────────────────────────
  const allFiles = fs
    .readdirSync(specDir)
    .filter((f) => f.endsWith('.asciidoc'))
    .sort();

  const typesFile  = allFiles.find((f) => f === 'types.asciidoc');
  const moduleFiles = allFiles.filter((f) => f !== 'types.asciidoc');
  const orderedFiles = [
    ...(typesFile ? [typesFile] : []),
    ...moduleFiles,
  ].map((f) => path.join(specDir, f));

  // ── Parse all files (shared registry) ───────────────────────────────────
  console.error(`Processing ${orderedFiles.length} AsciiDoc files from: ${specDir}`);
  resetRegistry();

  const allNodes: AstNode[]    = [];
  const seenNames = new Set<string>();

  for (const filePath of orderedFiles) {
    const nodes = processFile(filePath);
    for (const node of nodes) {
      if (!seenNames.has(node.name)) {
        seenNames.add(node.name);
        allNodes.push(node);
      } else {
        console.error(
          `  [skip] Duplicate type "${node.name}" from ${path.basename(filePath)}`
        );
      }
    }
  }

  // ── Build typeKindMap ────────────────────────────────────────────────────
  const typeKindMap = new Map<string, 'interface' | 'enum'>();
  for (const node of allNodes) {
    typeKindMap.set(node.name, node.kind === 'enum' ? 'enum' : 'interface');
  }

  console.error(`\nTotal unique types: ${allNodes.length}`);

  // ── Dry run ──────────────────────────────────────────────────────────────
  if (opts.dryRun) {
    console.log(`Would write to: ${outDir}`);
    const sorted = [...allNodes].sort((a, b) => a.name.localeCompare(b.name));
    for (const node of sorted) {
      const isEnum = node.kind === 'enum';
      const rel    = isEnum
        ? `enums/${node.name}.enum.ts`
        : `types/${node.name}.interface.ts`;
      console.log(`  ${rel}  [${node.kind}]`);
    }
    console.log(`  index.ts  [barrel]`);
    return;
  }

  // ── Emit ─────────────────────────────────────────────────────────────────
  const src = 'OCPI 2.2.1 spec';
  let written = 0;

  for (const node of allNodes) {
    const isEnum = node.kind === 'enum';
    const subDir  = isEnum ? 'enums' : 'types';
    const suffix  = isEnum ? '.enum.ts' : '.interface.ts';
    const outPath = path.join(outDir, subDir, `${node.name}${suffix}`);

    const content = emitPerTypeFile(node, typeKindMap, src, /*splitDirs=*/true);
    writeFile(outPath, content);
    written++;
  }

  // Sub-barrels: types/index.ts and enums/index.ts
  const interfaceNodes = allNodes.filter((n) => n.kind !== 'enum');
  const enumNodes      = allNodes.filter((n) => n.kind === 'enum');

  writeFile(
    path.join(outDir, 'types', 'index.ts'),
    emitSubBarrel(interfaceNodes, 'interface')
  );
  writeFile(
    path.join(outDir, 'enums', 'index.ts'),
    emitSubBarrel(enumNodes, 'enum')
  );

  // Root barrel: delegates to sub-barrels
  const barrelContent = emitBarrel(allNodes, typeKindMap, /*splitDirs=*/true);
  writeFile(path.join(outDir, 'index.ts'), barrelContent);

  console.error(`\nWritten ${written} type files + 3× index.ts to: ${outDir}`);

  // ── Post-gen import fixer ────────────────────────────────────────────────
  console.error('\nScanning for missing imports...');
  const patched = fixAllImports(outDir, typeKindMap, /*splitDirs=*/true);
  if (patched === 0) {
    console.error('  All imports OK — nothing to fix.');
  } else {
    console.error(`  Fixed ${patched} file(s).`);
  }
}

// ─── Entry point ──────────────────────────────────────────────────────────────

function main(): void {
  const opts = parseArgs(process.argv);
  if (!opts) return;

  if (opts.mode === 'single') {
    runSingle(opts);
  } else {
    runTypesDir(opts);
  }
}

main();
