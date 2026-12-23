#!/usr/bin/env node
// Checks that the code on the native and Flutter docs pages matches the
// compiled snippets in snippets/native/ and snippets/flutter/.
//
// Every Swift, Kotlin and Dart block on a page must be a copy of a
// `// docs:start NAME` … `// docs:end NAME` region in the page's snippet file
// (connecting.mdx → ios/Connecting.swift, android/Connecting.kt and
// lib/connecting.dart). Every region must also appear on its page, and every
// snippet file must belong to a page.
//
// Files of the Flutter Android project, such as AndroidManifest.xml, are
// shared: a block on any page can show their regions, and every region must
// be on some page. In XML the markers are `<!-- docs:start NAME -->`.
//
// Blocks titled with a file these projects don't build, such as
// ```swift title="Package.swift", are skipped.
//
//   node scripts/check_snippets.mjs [native|flutter]

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = join(import.meta.dirname, "..");

const toPascalCase = (name) =>
  name
    .split("-")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");

const toSnakeCase = (name) => name.replaceAll("-", "_");

const suites = {
  native: {
    snippetsDir: "snippets/native",
    pagesDir: "docs/how-to/native",
    extraPages: [
      "docs/tutorials/native-quick-start.mdx",
      "docs/examples/native.mdx",
    ],
    skippedTitle: /\btitle=["']?(Package\.swift|[^"'\s]*\.gradle\.kts)\b/,
    toFileName: toPascalCase,
    // Page file names whose snippet file isn't the page name in PascalCase.
    snippetNames: {
      "native-quick-start": "QuickStart",
      "voip-calls": "VoIPCalls",
    },
    languages: [
      { fence: "swift", dir: "ios", extension: "swift", indent: 4 },
      { fence: "kotlin", dir: "android", extension: "kt", indent: 4 },
    ],
    sharedFiles: [],
  },
  flutter: {
    snippetsDir: "snippets/flutter",
    pagesDir: "docs/how-to/flutter",
    extraPages: [
      "docs/tutorials/flutter-quick-start.mdx",
      "docs/examples/flutter.mdx",
    ],
    skippedTitle: /\btitle=["']?[^"'\s]*Info\.plist\b/,
    toFileName: toSnakeCase,
    snippetNames: { "flutter-quick-start": "quick_start" },
    languages: [{ fence: "dart", dir: "lib", extension: "dart", indent: 2 }],
    sharedFiles: [
      { fence: "xml", file: "android/app/src/main/AndroidManifest.xml" },
      {
        fence: "kotlin",
        file: "android/app/src/main/kotlin/com/example/docs_snippets/MainActivity.kt",
      },
    ],
  },
};

const readText = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

// Strips trailing spaces and surrounding blank lines, and removes the
// indentation the lines share.
const normalize = (lines) => {
  const trimmed = lines.map((line) => line.trimEnd());
  while (trimmed.length && trimmed[0] === "") trimmed.shift();
  while (trimmed.length && trimmed.at(-1) === "") trimmed.pop();
  const indents = trimmed
    .filter((line) => line !== "")
    .map((line) => line.match(/^ */)[0].length);
  const indent = indents.length ? Math.min(...indents) : 0;
  return trimmed.map((line) => line.slice(indent)).join("\n");
};

const markerPattern = /^\s*(?:\/\/|<!--) docs:(start|end) (\S+)(?:\s*-->)?\s*$/;
const stubPattern = /^(\s*)\/\/ docs:stub (.+)$/;

// Reads the regions of a snippet file. A region can come in several parts
// with the same name, which are joined. A `// docs:stub TEXT` line right
// before a region makes regions around it show it with an empty body, as a
// tutorial step that a later step fills in.
const readRegions = (file, indentSize = 0) => {
  const lines = readText(file).split("\n");
  const where = (index) => `${relative(root, file)}:${index + 1}`;
  const ranges = new Map(); // name -> [{ from, to }], content line indices
  const stubs = new Map(); // name -> stub comment text
  const open = new Map(); // name -> first content line index
  const errors = [];

  lines.forEach((line, index) => {
    const marker = line.match(markerPattern);
    if (!marker) return;
    const [, kind, name] = marker;
    if (kind === "start") {
      if (open.has(name))
        errors.push(`${where(index)}: region "${name}" is already open`);
      open.set(name, index + 1);
      const stub = lines[index - 1]?.match(stubPattern);
      if (stub) stubs.set(name, stub[2]);
    } else if (!open.has(name)) {
      errors.push(`${where(index)}: "docs:end ${name}" has no matching start`);
    } else {
      if (!ranges.has(name)) ranges.set(name, []);
      ranges.get(name).push({ from: open.get(name), to: index - 1 });
      open.delete(name);
    }
  });
  for (const name of open.keys()) {
    errors.push(`${relative(root, file)}: region "${name}" is never closed`);
  }

  const isMarker = (line) => markerPattern.test(line) || stubPattern.test(line);

  const stubOf = (name) => {
    const body = ranges
      .get(name)
      .flatMap(({ from, to }) => lines.slice(from, to + 1))
      .filter((line) => !isMarker(line) && line.trim() !== "");
    const indent = body[0].match(/^ */)[0];
    const stub = `${indent}${" ".repeat(indentSize)}// ${stubs.get(name)}`;
    return [body[0], stub, body.at(-1)];
  };

  const render = (name) => {
    const out = [];
    for (const { from, to } of ranges.get(name)) {
      for (let index = from; index <= to; index++) {
        // A stubbed region inside this one shows with an empty body.
        const inner = [...stubs.keys()].find(
          (other) =>
            other !== name && ranges.get(other)?.[0].from === index + 1,
        );
        if (inner && markerPattern.test(lines[index])) {
          out.push(...stubOf(inner));
          index = ranges.get(inner).at(-1).to + 1;
          continue;
        }
        if (!isMarker(lines[index])) out.push(lines[index]);
      }
    }
    return normalize(out);
  };

  const regions = new Map(
    [...ranges.keys()].map((name) => [name, render(name)]),
  );
  // A stubbed region can also be shown empty on its own.
  for (const name of stubs.keys()) {
    if (ranges.has(name))
      regions.set(`${name} (empty)`, normalize(stubOf(name)));
  }
  return { regions, errors };
};

const readBlocks = (file, fence, skippedTitle) => {
  const blocks = [];
  const lines = readText(file).split("\n");
  for (let index = 0; index < lines.length; index++) {
    const opening = lines[index].match(/^\s*(`{3,})([^`\s]*)(.*)$/);
    if (!opening) continue;
    const [, ticks, language, meta] = opening;
    // A fence closes with at least as many backticks as it opened with.
    const closing = new RegExp(`^\\s*\`{${ticks.length},}\\s*$`);
    const start = index;
    const body = [];
    for (
      index++;
      index < lines.length && !closing.test(lines[index]);
      index++
    ) {
      body.push(lines[index]);
    }
    if (language === fence && !skippedTitle.test(meta)) {
      blocks.push({ line: start + 1, code: normalize(body) });
    }
  }
  return blocks;
};

// For a block that matches no region, finds the region it shares most lines
// with and the first line where they differ.
const describeMismatch = (code, regions) => {
  const lines = code.split("\n");
  let best = null;
  for (const [name, region] of regions) {
    const regionLines = new Set(region.split("\n"));
    const shared = lines.filter((line) => regionLines.has(line)).length;
    if (!best || shared > best.shared) best = { name, region, shared };
  }
  if (!best || best.shared === 0) return "it matches no region";
  const regionLines = best.region.split("\n");
  const at = lines.findIndex((line, i) => line !== regionLines[i]);
  return (
    `closest region is "${best.name}"; first difference at line ${at + 1} of the block:\n` +
    `      page:    ${JSON.stringify(lines[at] ?? "(end of block)")}\n` +
    `      snippet: ${JSON.stringify(regionLines[at] ?? "(end of region)")}`
  );
};

// Finds regions that, joined with blank lines, make up the block.
const matchRegions = (code, regions) => {
  for (const [name, region] of regions) {
    if (code === region) return [name];
    if (code.startsWith(`${region}\n\n`)) {
      const rest = matchRegions(code.slice(region.length + 2), regions);
      if (rest) return [name, ...rest];
    }
  }
  return null;
};

const checkSuite = (suite) => {
  const errors = [];
  const checkedSnippets = new Set();
  const snippetsDir = join(root, suite.snippetsDir);
  const pagesDir = join(root, suite.pagesDir);
  const pages = [
    ...readdirSync(pagesDir, { recursive: true })
      .filter((name) => /\.mdx?$/.test(name))
      .map((name) => join(pagesDir, name)),
    ...suite.extraPages.map((name) => join(root, name)),
  ];

  // Compares the blocks of a page with the regions of a snippet file, and
  // records the regions the page shows in `used`.
  const checkBlocks = (page, fence, snippetFile, regions, used) => {
    for (const { line, code } of readBlocks(page, fence, suite.skippedTitle)) {
      const match = matchRegions(code, regions);
      if (match) {
        match.forEach((name) => used.add(name));
      } else {
        errors.push(
          `${relative(root, page)}:${line}: this ${fence} block isn't in ${relative(root, snippetFile)}, ${describeMismatch(code, regions)}`,
        );
      }
    }
  };

  for (const page of pages) {
    const pageName = page
      .split("/")
      .at(-1)
      .replace(/\.mdx?$/, "");
    const snippetName =
      suite.snippetNames[pageName] ?? suite.toFileName(pageName);

    for (const { fence, dir, extension, indent } of suite.languages) {
      const snippetFile = join(snippetsDir, dir, `${snippetName}.${extension}`);

      if (!existsSync(snippetFile)) {
        if (readBlocks(page, fence, suite.skippedTitle).length) {
          errors.push(
            `${relative(root, page)}: has ${fence} code but ${relative(root, snippetFile)} doesn't exist`,
          );
        }
        continue;
      }

      checkedSnippets.add(snippetFile);
      const { regions, errors: regionErrors } = readRegions(
        snippetFile,
        indent,
      );
      errors.push(...regionErrors);
      const used = new Set();
      checkBlocks(page, fence, snippetFile, regions, used);

      for (const name of regions.keys()) {
        if (!used.has(name) && !name.endsWith(" (empty)")) {
          errors.push(
            `${relative(root, snippetFile)}: region "${name}" isn't on ${relative(root, page)}`,
          );
        }
      }
    }
  }

  for (const { fence, file } of suite.sharedFiles) {
    const sharedFile = join(snippetsDir, file);
    const { regions, errors: regionErrors } = readRegions(sharedFile);
    errors.push(...regionErrors);
    const used = new Set();
    for (const page of pages) {
      checkBlocks(page, fence, sharedFile, regions, used);
    }
    for (const name of regions.keys()) {
      if (!used.has(name)) {
        errors.push(
          `${relative(root, sharedFile)}: region "${name}" isn't on any page`,
        );
      }
    }
  }

  for (const { dir, extension } of suite.languages) {
    for (const name of readdirSync(join(snippetsDir, dir))) {
      const file = join(snippetsDir, dir, name);
      const isSnippet =
        name.endsWith(`.${extension}`) && name !== "Package.swift";
      if (isSnippet && !checkedSnippets.has(file)) {
        errors.push(
          `${relative(root, file)}: no docs page uses this snippet file`,
        );
      }
    }
  }

  return { errors, pageCount: pages.length };
};

const requested = process.argv.slice(2);
const unknown = requested.filter((name) => !Object.hasOwn(suites, name));
if (unknown.length) {
  console.error(
    `Unknown snippets: ${unknown.join(", ")}. Use ${Object.keys(suites).join(" or ")}.`,
  );
  process.exit(1);
}

for (const name of requested.length ? requested : Object.keys(suites)) {
  const { errors, pageCount } = checkSuite(suites[name]);
  if (errors.length) {
    console.error(errors.join("\n"));
    console.error(
      `\n${errors.length} problem(s). Change the code in the snippet file first, compile it, then copy the region to the page.`,
    );
    process.exitCode = 1;
  } else {
    console.log(
      `The code on ${pageCount} ${name} pages matches ${suites[name].snippetsDir}/.`,
    );
  }
}
