"use client";

import { useState } from "react";
import { Notice, secondaryButton } from "../../_ui/ui";

// 출석 링크 한 줄 + 복사 버튼. 결과는 아래에 안내로 보인다.
export function CopyLink({ text }: { text: string }) {
  const [result, setResult] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <p
          data-testid="check-url"
          title={text}
          className="flex h-control min-w-0 flex-1 items-center rounded-control bg-card px-4 text-small"
        >
          <span className="truncate">{text}</span>
        </p>
        <button type="button" onClick={copy} className={secondaryButton}>
          복사
        </button>
      </div>
      {result === "copied" && <Notice kind="done">링크를 복사했어요</Notice>}
      {result === "failed" && (
        <Notice kind="error">복사하지 못했어요. 링크를 직접 선택해 복사해 주세요</Notice>
      )}
    </>
  );
}
