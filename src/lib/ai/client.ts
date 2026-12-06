import Anthropic from "@anthropic-ai/sdk";
import { CALL_TIMEOUT_MS } from "./config";

let client: Anthropic | null = null;

/** 서버 코드에서만 사용한다. 키가 없으면 호출 시점에 에러를 던진다. */
export function getAnthropic(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY가 설정되지 않았어요.");
  }
  client ??= new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
    timeout: CALL_TIMEOUT_MS,
    maxRetries: 2, // 429·5xx·연결 오류는 SDK가 재시도한다
  });
  return client;
}
