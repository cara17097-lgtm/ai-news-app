"use client";

import { useEffect, useState, useTransition } from "react";
import { importNews, type ImportResult } from "@/app/dashboard/actions";

type Toast = { tone: "success" | "warning" | "error"; text: string };

function toToast(result: ImportResult): Toast {
  if (!result.ok) return { tone: "error", text: result.message };

  const failed = result.feeds.filter((f) => !f.ok);
  const main =
    result.added > 0
      ? `새 기사 ${result.added}건을 가져왔어요.`
      : "새로 가져올 기사가 없어요.";
  if (failed.length === 0) {
    return { tone: "success", text: main };
  }
  const names = failed.map((f) => `${f.name}(${f.error ?? "실패"})`).join(", ");
  return { tone: "warning", text: `${main} ${names}는 불러오지 못했어요.` };
}

const toneClass: Record<Toast["tone"], string> = {
  success:
    "border-zinc-200 bg-white text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100",
  warning:
    "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100",
  error:
    "border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300",
};

export function ImportButton({ compactOnMobile = false }: { compactOnMobile?: boolean }) {
  const [pending, startTransition] = useTransition();
  const [toast, setToast] = useState<Toast | null>(null);

  // 알림은 잠시 뒤 사라진다. 경고·오류는 더 오래 보여준다.
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), toast.tone === "success" ? 4000 : 8000);
    return () => clearTimeout(id);
  }, [toast]);

  function handleClick() {
    setToast(null);
    startTransition(async () => {
      try {
        setToast(toToast(await importNews()));
      } catch {
        setToast({ tone: "error", text: "뉴스를 가져오지 못했어요. 잠시 후 다시 시도해 주세요." });
      }
    });
  }

  const label = pending ? "가져오는 중…" : "뉴스 가져오기";

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-600 px-3 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 sm:h-9 sm:px-4 dark:bg-indigo-500 dark:hover:bg-indigo-400"
      >
        {pending && (
          <svg aria-hidden viewBox="0 0 24 24" className="size-4 animate-spin" fill="none">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        )}
        {compactOnMobile && !pending ? (
          <>
            <span className="sm:hidden">가져오기</span>
            <span className="hidden sm:inline">뉴스 가져오기</span>
          </>
        ) : (
          label
        )}
      </button>

      {toast && (
        <div
          role={toast.tone === "error" ? "alert" : "status"}
          className={`fixed inset-x-4 bottom-6 z-20 mx-auto flex max-w-md items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${toneClass[toast.tone]}`}
        >
          <p className="leading-relaxed">{toast.text}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="알림 닫기"
            className="-m-1 shrink-0 rounded p-1 opacity-70 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            ✕
          </button>
        </div>
      )}
    </>
  );
}
