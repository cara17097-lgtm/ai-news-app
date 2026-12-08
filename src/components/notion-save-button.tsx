"use client";

import { useState, useTransition } from "react";
import { saveToNotion } from "@/app/dashboard/actions";

const base =
  "inline-flex h-10 shrink-0 items-center rounded-lg border border-zinc-200 px-3 text-sm font-medium text-zinc-700 transition-colors disabled:opacity-50 sm:h-8 dark:border-zinc-700 dark:text-zinc-300";

export function NotionSaveButton({
  articleId,
  saved,
}: {
  articleId: number;
  saved: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (saved) {
    return (
      <button
        type="button"
        disabled
        className={`${base} gap-1 !border-indigo-200 bg-indigo-50 !text-indigo-700 disabled:opacity-100 dark:!border-indigo-500/30 dark:bg-indigo-950 dark:!text-indigo-300`}
      >
        <span aria-hidden>✓</span>
        저장됨
      </button>
    );
  }

  function handleClick() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await saveToNotion(articleId);
        if (!result.ok) setError(result.message);
      } catch {
        setError("노션에 저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className={`${base} hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:hover:bg-zinc-800`}
      >
        {pending ? "저장 중…" : "뉴스 저장"}
      </button>
      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
