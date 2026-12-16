import { mkdir, writeFile } from "node:fs/promises";

const URL =
  "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json";

const res = await fetch(URL);
if (!res.ok) throw new Error(`Falha ao baixar: ${res.status}`);

const data = (await res.json()) as { vulnerabilities: unknown[] };
await mkdir("public/data", { recursive: true });
await writeFile("public/data/kev.json", JSON.stringify(data));

console.log(`${data.vulnerabilities.length} vulnerabilidades salvas`);