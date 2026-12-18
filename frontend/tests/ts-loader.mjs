// Use the project's existing TypeScript compiler for Node 20's test runner.
// Type-checking remains a separate `tsc --noEmit` step.
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import ts from "typescript";

export async function load(url, context, nextLoad) {
  if (url.startsWith("file:") && url.endsWith(".ts")) {
    const source = await readFile(fileURLToPath(url), "utf8");
    const compiled = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
      fileName: fileURLToPath(url),
    });
    return { format: "module", source: compiled.outputText, shortCircuit: true };
  }
  return nextLoad(url, context);
}

// App code uses extensionless relative imports ("../lib/format"). Resolve those
// to the .ts file the loader understands. Also map the "@/" alias.
export async function resolve(specifier, context, nextResolve) {
  const isRelative = specifier.startsWith(".") && !/\.[cm]?[jt]sx?$|\.[a-z]{2,5}$/.test(specifier);
  const isAlias = specifier.startsWith("@/");
  const candidate = isAlias
    ? new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href
    : isRelative
      ? specifier + ".ts"
      : null;
  if (candidate) {
    try {
      return await nextResolve(candidate, context);
    } catch {
      // Fall through to the default resolution below.
    }
  }
  return nextResolve(specifier, context);
}
