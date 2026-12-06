import { defineConfig } from "drizzle-kit";

// drizzle-kit은 Next.js가 아니라 .env.local을 자동으로 읽지 않는다.
try {
  process.loadEnvFile(".env.local");
} catch {
  // .env.local이 없으면 셸 환경변수를 그대로 사용한다.
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL },
});
