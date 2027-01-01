"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AgeGate() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function enter() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/age-gate", { method: "POST" });
      if (!response.ok) throw new Error("確認に失敗しました。");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "確認に失敗しました。");
      setLoading(false);
    }
  }

  function leave() {
    window.location.href = "https://www.google.com/";
  }

  return (
    <div className="ageGate" role="dialog" aria-modal="true" aria-labelledby="age-gate-title">
      <div className="ageGateCard">
        <p className="ageGateKicker">AGE VERIFICATION</p>
        <div className="ageGateBadge">18+</div>
        <h1 id="age-gate-title">年齢確認</h1>
        <p>
          このサイトは成人向けの作品紹介メディアです。
          あなたは18歳以上ですか？
        </p>
        <p className="ageGateNote">
          「はい」を選ぶと、30日間この端末で確認済みとして記憶します。
        </p>
        <div className="ageGateActions">
          <button type="button" className="primary" onClick={enter} disabled={loading}>
            {loading ? "確認中..." : "はい、18歳以上です"}
          </button>
          <button type="button" className="secondary" onClick={leave}>
            いいえ、退出する
          </button>
        </div>
        {error ? <p className="ageGateError">{error}</p> : null}
      </div>
    </div>
  );
}
