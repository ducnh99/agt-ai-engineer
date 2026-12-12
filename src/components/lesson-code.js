"use client";
import { useState } from "react";
import { LuCheck, LuCopy } from "react-icons/lu";

export default function LessonCode({ example, locale }) {
  const [status, setStatus] = useState("idle");
  const labels =
    locale === "vi"
      ? {
          copy: "Sao chép",
          copied: "Đã sao chép",
          error: "Không thể sao chép. Hãy chọn đoạn mã để sao chép.",
        }
      : {
          copy: "Copy code",
          copied: "Copied",
          error: "Could not copy. Select the code to copy it manually.",
        };
  async function copy() {
    try {
      await navigator.clipboard.writeText(example.code);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }
  return (
    <div className="lesson-code-example">
      <div className="code-title">
        <span>
          {example.filename} <small>{example.language}</small>
        </span>
        <button onClick={copy}>
          {status === "copied" ? (
            <LuCheck aria-hidden="true" />
          ) : (
            <LuCopy aria-hidden="true" />
          )}
          {status === "copied" ? labels.copied : labels.copy}
        </button>
      </div>
      <p className="example-setup">{example.setup[locale]}</p>
      <pre>
        <code>{example.code}</code>
      </pre>
      {status === "error" && <p role="status">{labels.error}</p>}
      <p className="example-explanation">{example.explanation[locale]}</p>
    </div>
  );
}
