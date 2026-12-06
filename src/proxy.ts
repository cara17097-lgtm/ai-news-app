import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// 페이지는 공개(비로그인 시 page.tsx가 로그인 모달만 보여준다).
// 데이터가 오가는 API는 항상 인증을 요구한다.
const isProtectedRoute = createRouteMatcher(["/api(.*)", "/trpc(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Next.js 내부 파일과 정적 파일은 제외
    "/((?!_next|[^?]*\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // API 라우트는 항상 실행
    "/(api|trpc)(.*)",
  ],
};
