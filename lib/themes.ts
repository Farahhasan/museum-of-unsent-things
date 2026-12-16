import type { Exhibit } from "./types";

/**
 * Themes for Explore Stories. A theme is found from the words an exhibit actually uses —
 * nothing is tagged by hand, and no exhibit is changed.
 */
export const THEMES: { slug: string; label: string; pattern: RegExp }[] = [
  { slug: "family", label: "Family", pattern: /\b(mum|mother|mom|dad|father|grandad|grandma|grandmother|grandfather|nan|sister|brother|aunt|uncle|son|daughter|parents?)\b/i },
  { slug: "home", label: "Home & houses", pattern: /\b(home|house|kitchen|front door|hallway|garden|yard|stairs)\b/i },
  { slug: "strangers", label: "Strangers & small kindnesses", pattern: /\b(stranger|driver|bus|platform|train|bench|neighbour|teacher|fare)\b/i },
  { slug: "goodbyes", label: "Leaving & goodbyes", pattern: /\b(goodbye|leaving|moved away|moved house|last day|last summer|near the end|hospital)\b/i },
  { slug: "time", label: "Time & growing older", pattern: /\b(years?|seventy|future|older|grew up|nineteen|summer|winter)\b/i },
  { slug: "kept", label: "Things kept", pattern: /\b(drawer|ticket|list|kept|keep it|pages|case|napkin|pen)\b/i },
  { slug: "courage", label: "Courage & fear", pattern: /\b(brave|braver|nervous|frightening|afraid|scared|shaking|feel small|failed?)\b/i },
];

export const themeMatches = (slug: string, e: Pick<Exhibit, "title" | "body">) => {
  const t = THEMES.find((x) => x.slug === slug);
  return t ? t.pattern.test(`${e.title}\n${e.body}`) : true;
};
