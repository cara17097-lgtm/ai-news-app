"use client";

import Link, { useLinkStatus } from "next/link";
import type { ReactNode } from "react";

const base =
  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:min-h-9 sm:min-w-9";
const idle =
  "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800";
const active =
  "border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500";
const pendingStyle =
  "has-[[data-link-pending]]:border-indigo-600 has-[[data-link-pending]]:bg-indigo-600 has-[[data-link-pending]]:text-white dark:has-[[data-link-pending]]:border-indigo-500 dark:has-[[data-link-pending]]:bg-indigo-500";

// <Link>의 자손이어야 useLinkStatus가 동작한다. 이동 중이면 목록이 흐려진다(page.tsx 참고).
function PendingMarker() {
  const { pending } = useLinkStatus();
  return pending ? <span data-link-pending hidden /> : null;
}

export function PageLink({
  href,
  current = false,
  label,
  children,
}: {
  href: string;
  current?: boolean;
  /** 스크린리더용 라벨 */
  label: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={current ? "page" : undefined}
      className={`${base} ${current ? active : `${idle} ${pendingStyle}`}`}
    >
      <PendingMarker />
      {children}
    </Link>
  );
}
