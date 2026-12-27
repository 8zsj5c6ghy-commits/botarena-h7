// Dossier builder in the make.fun game-kit shape: a deterministic JSON document
// describing the entry, its screenshots and files, for the judge.
// NOTE: replace with the kit's vendor/makefun-game.ts unchanged if the kit
// provides one at submission time; the exported buildDossier shape is kept.
export interface DossierInput {
  title: string;
  summary: string;
  screenshots: { path: string; bytes: number; sha256: string }[];
  files: { path: string; bytes: number; sha256: string }[];
  scoring: Record<string, string>;
}
export function buildDossier(input: DossierInput) {
  return {
    kind: "makefun-game-dossier",
    version: 1,
    title: input.title,
    summary: input.summary,
    entry: "game/index.html",
    screenshots: input.screenshots,
    files: input.files,
    scoring: input.scoring,
  };
}
