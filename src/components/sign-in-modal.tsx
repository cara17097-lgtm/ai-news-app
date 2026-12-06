"use client";

import { useClerk } from "@clerk/nextjs";
import { useEffect } from "react";

// 비로그인 상태로 접속하면 Clerk 로그인 모달을 자동으로 연다.
// 모달을 닫아도 다시 열 수 있도록 버튼을 함께 보여준다.
export function SignInModal() {
  const clerk = useClerk();

  useEffect(() => {
    if (clerk.loaded && !clerk.user) {
      clerk.openSignIn({});
    }
  }, [clerk, clerk.loaded, clerk.user]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">AI 뉴스 수집기</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        계속하려면 로그인하세요.
      </p>
      <button
        type="button"
        onClick={() => clerk.openSignIn({})}
        className="rounded-full bg-foreground px-5 py-2 text-background"
      >
        로그인
      </button>
    </main>
  );
}
