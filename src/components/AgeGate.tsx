"use client";

import { useEffect, useState } from "react";

const COOKIE = "hit_age_ok=1; path=/; max-age=2592000; samesite=lax";

export function AgeGate({ initiallyLocked }: { initiallyLocked: boolean }) {
  const [locked, setLocked] = useState(initiallyLocked);

  useEffect(() => {
    const stored = window.localStorage.getItem("hit_age_ok") === "1";
    if (!stored) return;
    document.cookie = COOKIE;
    document.body.classList.remove("ageLocked");
    const timer = window.setTimeout(() => setLocked(false), 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (!locked) return null;

  function enter() {
    document.cookie = COOKIE;
    window.localStorage.setItem("hit_age_ok", "1");
    document.body.classList.remove("ageLocked");
    setLocked(false);
  }

  function leave() {
    window.location.href = "https://www.google.com/";
  }

  return (
    <div className="ageGateOverlay" role="dialog" aria-modal="true" aria-labelledby="age-gate-title">
      <div className="ageGateCard">
        <p className="ageGateKicker">AGE VERIFICATION</p>
        <div className="ageGateBadge">18+</div>
        <h1 id="age-gate-title">年齢確認</h1>
        <p>このサイトは成人向けです。閲覧するには18歳以上であることの確認が必要です。</p>
        <div className="ageGateActions">
          <button type="button" className="primary" onClick={enter}>
            はい、18歳以上です
          </button>
          <button type="button" className="secondary" onClick={leave}>
            いいえ、退出する
          </button>
        </div>
      </div>
    </div>
  );
}
