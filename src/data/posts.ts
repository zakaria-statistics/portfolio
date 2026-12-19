import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

// One Markdown file per article in src/posts. The file name is the address.
// The first plain code block is the diagram shown on the home page.
export interface Post { slug: string; title: string; date: string; summary: string; html: string; diagram: string }

const dir = path.join(process.cwd(), "src/posts");

function read(file: string): Post {
  const raw = fs.readFileSync(path.join(dir, file), "utf8");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: the header between --- lines is missing`);
  const meta = Object.fromEntries(
    match[1].split("\n").map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 1).trim()]),
  );
  for (const key of ["title", "date", "summary"]) if (!meta[key]) throw new Error(`${file}: ${key} is missing`);
  return { slug: file.replace(/\.md$/, ""), title: meta.title, date: meta.date, summary: meta.summary, html: marked.parse(match[2], { async: false }), diagram: match[2].match(/^```\n([\s\S]*?)\n```$/m)?.[1] ?? "" };
}

export const posts = fs.readdirSync(dir).filter((f) => f.endsWith(".md")).map(read)
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
