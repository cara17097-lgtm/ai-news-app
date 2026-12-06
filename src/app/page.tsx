import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";
import { SignInModal } from "@/components/sign-in-modal";

async function Content() {
  const { userId } = await auth();

  if (!userId) {
    return <SignInModal />;
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b px-6 py-3">
        <h1 className="text-lg font-semibold">AI 뉴스 수집기</h1>
        <UserButton />
      </header>
      <main className="flex-1 p-6">뉴스 카드가 여기에 표시됩니다.</main>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <Content />
    </Suspense>
  );
}
