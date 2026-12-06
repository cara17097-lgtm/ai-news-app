"use client";

import { useEffect, useRef } from "react";
import Link, { useLinkStatus } from "next/link";

const chipBase =
  "inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:min-h-0";
const chipIdle =
  "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800";
const chipActive =
  "border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-600 dark:border-indigo-500 dark:bg-indigo-500";
// 이동 중(pending)인 칩은 클릭 즉시 선택된 것처럼 보인다.
const chipPending =
  "has-[[data-link-pending]]:border-indigo-600 has-[[data-link-pending]]:bg-indigo-600 has-[[data-link-pending]]:text-white dark:has-[[data-link-pending]]:border-indigo-500 dark:has-[[data-link-pending]]:bg-indigo-500";

// <Link>의 자손이어야 useLinkStatus가 동작한다.
function Content({ label, count }: { label: string; count: number }) {
  const { pending } = useLinkStatus();
  return (
    <>
      {/* 목록 영역이 이 표시를 감지해 흐리게 처리한다 (page의 group-has 참고) */}
      {pending && <span data-link-pending hidden />}
      {label}
      <span className="ml-1.5 text-xs opacity-70">{count}</span>
    </>
  );
}

export function CategoryChipLink({
  href,
  label,
  count,
  active,
}: {
  href: string;
  label: string;
  count: number;
  active: boolean;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  // 모바일 가로 스크롤에서 선택된 칩이 화면 밖이면 보이는 위치로 옮긴다.
  useEffect(() => {
    if (active) {
      ref.current?.scrollIntoView({ inline: "center", block: "nearest" });
    }
  }, [active]);

  return (
    <Link
      ref={ref}
      href={href}
      aria-current={active ? "true" : undefined}
      className={`${chipBase} ${active ? chipActive : `${chipIdle} ${chipPending}`}`}
    >
      <Content label={label} count={count} />
    </Link>
  );
}
