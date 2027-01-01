"use client";

import { FormEvent, useState } from "react";

export function ReportForm({
  kind,
  title,
}: {
  kind: "takedown" | "rights" | "nonconsent";
  title: string;
}) {
  const [status, setStatus] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      kind,
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      workUrl: String(form.get("workUrl") ?? ""),
      message: String(form.get("message") ?? ""),
    };

    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        setStatus("受け付けました。内容を確認して対応します。");
        event.currentTarget.reset();
        return;
      }
    } catch {
      // mailto fallback
    }

    const body = [
      `種別: ${title}`,
      `お名前: ${payload.name}`,
      `メール: ${payload.email}`,
      `対象URL: ${payload.workUrl}`,
      "",
      payload.message,
    ].join("\n");
    window.location.href = `mailto:170.marrongroup@gmail.com?subject=${encodeURIComponent(
      title
    )}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="reportForm" onSubmit={onSubmit}>
      <label>
        お名前（任意）
        <input name="name" />
      </label>
      <label>
        連絡用メール
        <input name="email" type="email" required />
      </label>
      <label>
        対象ページURL
        <input name="workUrl" />
      </label>
      <label>
        内容
        <textarea name="message" required minLength={10} />
      </label>
      <button className="primary" type="submit">
        送信する
      </button>
      {status ? <p className="notice">{status}</p> : null}
    </form>
  );
}
