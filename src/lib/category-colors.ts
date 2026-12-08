// Tailwind는 클래스 문자열을 정적으로 찾으므로 조각을 이어 붙이지 않고 전체 문자열로 적는다.
export type CategoryTone = {
  badge: string;
  bar: string;
  hover: string;
  title: string;
};

const tones = {
  indigo: {
    badge: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
    bar: "bg-indigo-500",
    hover: "hover:border-indigo-300 dark:hover:border-indigo-500/50",
    title: "group-hover:text-indigo-700 dark:group-hover:text-indigo-300",
  },
  emerald: {
    badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    bar: "bg-emerald-500",
    hover: "hover:border-emerald-300 dark:hover:border-emerald-500/50",
    title: "group-hover:text-emerald-700 dark:group-hover:text-emerald-300",
  },
  amber: {
    badge: "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    bar: "bg-amber-500",
    hover: "hover:border-amber-300 dark:hover:border-amber-500/50",
    title: "group-hover:text-amber-700 dark:group-hover:text-amber-300",
  },
  rose: {
    badge: "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
    bar: "bg-rose-500",
    hover: "hover:border-rose-300 dark:hover:border-rose-500/50",
    title: "group-hover:text-rose-700 dark:group-hover:text-rose-300",
  },
  sky: {
    badge: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
    bar: "bg-sky-500",
    hover: "hover:border-sky-300 dark:hover:border-sky-500/50",
    title: "group-hover:text-sky-700 dark:group-hover:text-sky-300",
  },
  violet: {
    badge: "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
    bar: "bg-violet-500",
    hover: "hover:border-violet-300 dark:hover:border-violet-500/50",
    title: "group-hover:text-violet-700 dark:group-hover:text-violet-300",
  },
  teal: {
    badge: "bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
    bar: "bg-teal-500",
    hover: "hover:border-teal-300 dark:hover:border-teal-500/50",
    title: "group-hover:text-teal-700 dark:group-hover:text-teal-300",
  },
  zinc: {
    badge: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
    bar: "bg-zinc-300 dark:bg-zinc-700",
    hover: "hover:border-zinc-300 dark:hover:border-zinc-700",
    title: "group-hover:text-zinc-700 dark:group-hover:text-zinc-200",
  },
} satisfies Record<string, CategoryTone>;

// 기본 카테고리 5개는 색을 고정하고, 사용자가 만든 카테고리는 이름 해시로 고른다.
const fixed: Record<string, keyof typeof tones> = {
  "모델/제품": "indigo",
  "투자/기업": "emerald",
  "규제/정책": "amber",
  연구: "violet",
  기타: "sky",
};
const rotation = ["rose", "teal", "sky", "violet", "emerald", "amber"] as const;

export function categoryTone(name: string | null): CategoryTone {
  if (!name) return tones.zinc;
  const key = fixed[name];
  if (key) return tones[key];
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.codePointAt(0)!) >>> 0;
  return tones[rotation[hash % rotation.length]];
}
