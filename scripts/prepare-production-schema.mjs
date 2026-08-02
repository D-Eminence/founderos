import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = path.join(root, "prisma", "schema.prisma");
const outputPath = path.join(root, "prisma", "schema.production.prisma");
const source = await readFile(sourcePath, "utf8");
const production = source.replace(
  /datasource db \{([\s\S]*?)provider\s*=\s*"sqlite"/,
  'datasource db {$1provider = "postgresql"'
);

if (production === source) {
  throw new Error("Could not prepare the PostgreSQL Prisma schema.");
}

await writeFile(outputPath, production, "utf8");
console.log("Prepared Prisma schema for PostgreSQL deployment.");
