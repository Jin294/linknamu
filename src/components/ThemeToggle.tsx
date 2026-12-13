"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState<boolean | null>(null);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setIsDark(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
      className="rounded-full border border-neutral-300 bg-white p-2 text-lg leading-none shadow-sm transition hover:scale-105 dark:border-neutral-700 dark:bg-neutral-900"
    >
      {/* 하이드레이션 전에는 빈 자리만 차지 */}
      <span className="block h-6 w-6">{isDark === null ? "" : isDark ? "☀️" : "🌙"}</span>
    </button>
  );
}
