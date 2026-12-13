"use client";

import { useState } from "react";
import { CopyIcon, ErrorToast, IconButton, Toast } from "@/app/_components/ui";

// 출석 링크 복사 버튼 (design.md 5-2 아이콘 버튼). 결과는 아래 알림 띠로 보여 준다 (5-8)
export function CopyButton({ text }: { text: string }) {
  const [result, setResult] = useState<"idle" | "copied" | "failed">("idle");
  // 여러 번 눌러도 알림이 다시 나오도록 누를 때마다 번호를 바꾼다
  const [count, setCount] = useState(0);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("failed");
    }
    setCount((n) => n + 1);
  }

  return (
    <>
      <IconButton label="출석 링크 복사" onClick={copy}>
        <CopyIcon />
      </IconButton>
      {result === "copied" && <Toast key={count}>링크를 복사했어요</Toast>}
      {result === "failed" && <ErrorToast>복사하지 못했어요. 링크를 길게 눌러 직접 복사해 주세요.</ErrorToast>}
    </>
  );
}
