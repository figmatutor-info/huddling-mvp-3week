import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// 메일의 로그인 링크를 누르면 이 주소로 돌아온다.
// 성공하면 /groups로, 실패(만료·잘못된 링크)하면 /login에 오류를 보여 준다.
//
// 링크는 두 가지 모양으로 올 수 있다.
// 1) ?token_hash=…&type=email — 메일 안에 일회용 확인값이 들어 있는 방식.
//    어느 브라우저에서 열어도 로그인된다. (Supabase 메일 양식을 이 모양으로 바꿔야 쓰인다)
// 2) ?code=… — Supabase 기본 방식. 링크를 "요청한 브라우저"에 남은 확인값과 짝을 맞추므로,
//    다른 브라우저·메일 앱 안 브라우저에서 열거나 예전 메일을 누르면 실패한다.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");

  const supabase = await createClient();
  let reason: string;

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(`${origin}/groups`);
    reason = `token_hash 확인 실패: ${error.code ?? ""} ${error.message}`;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/groups`);
    reason = `code 교환 실패: ${error.code ?? ""} ${error.message}`;
  } else {
    // Supabase가 링크를 먼저 거절하면 ?error_code=otp_expired 처럼 이유만 붙어 온다
    reason = `링크에 확인값 없음: ${searchParams.get("error_code") ?? ""} ${
      searchParams.get("error_description") ?? ""
    }`;
  }

  // 원인을 찾을 수 있게 서버 기록에만 남긴다 (확인값 자체는 남기지 않는다)
  console.error("[로그인 링크 실패]", reason);
  return NextResponse.redirect(`${origin}/login?error=link`);
}
