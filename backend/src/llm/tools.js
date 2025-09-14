import { z } from "zod";
import ResourceLink from "../models/ResourceLink.js";  // your App Links model
import { ragSearch } from "./vector.js";

/** Return app links by optional env/tag */
export const getAppLinksTool = {
  name: "get_app_links",
  description: "Return environment links. Optional filter by env (dev/test/stage/prod) or tag.",
  schema: z.object({
    env: z.string().optional(),
    tag: z.string().optional(),
  }),
  func: async ({ env, tag }) => {
    const where = {};
    if (env) where.env = env;
    if (tag) where.tags = tag;
    const items = await ResourceLink.find(where).lean();
    return items.map(({ name, env, url, tags }) => ({ name, env, url, tags }));
  },
};

/** Search private QA docs (RAG) */
export const qaDocsSearchTool = {
  name: "qa_docs_search",
  description: "Semantic search across internal QA docs (markdown/txt). Returns top snippets.",
  schema: z.object({
    query: z.string().min(3),
    k: z.number().int().min(1).max(8).optional(),
  }),
  func: async ({ query, k }) => {
    const hits = await ragSearch(query, k ?? 4);
    return hits;
  },
};

/** Unscramble a scrambled word using internal word list heuristics */
export const unscrambleTool = {
  name: "unscramble_word",
  description: "Unscramble a single scrambled English word (common tech/game words allowed). Provide the scrambled letters.",
  schema: z.object({ letters: z.string().min(2).max(32) }),
  func: async ({ letters }) => {
    const dict = [
      "quality","testing","automation","release","sprint","ticket","feature","backend","frontend","browser","adapter","engineer","console","memory","sudoku","typing","scramble","puzzle","javascript","react","express","database","vector","token","prompt","score","tournament","socket"
    ];
    const norm = letters.toLowerCase().replace(/[^a-z]/g, "");
    const sig = norm.split("").sort().join("");
    const matches = dict.filter(w => w.length === norm.length && w.split("").sort().join("") === sig);
    if (matches.length) return { matches };
    // Fallback suggest closest by multiset similarity
    function score(word){
      if (word.length !== norm.length) return -1;
      const a = word.split("");
      const b = norm.split("");
      let hit = 0; const used = new Array(b.length).fill(false);
      for (const ch of a){
        const idx = b.findIndex((c,i)=> c===ch && !used[i]);
        if (idx>=0){ used[idx]=true; hit++; }
      }
      return hit;
    }
    const ranked = dict.map(w=>({ w, s: score(w) })).filter(o=>o.s>0).sort((a,b)=>b.s-a.s).slice(0,5).map(o=>o.w);
    return { matches: [], suggestions: ranked };
  }
};
