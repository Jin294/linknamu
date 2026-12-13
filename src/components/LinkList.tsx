"use client";

import { useEffect, useRef, useState } from "react";
import LinkCard from "@/components/LinkCard";
import type { LinkItem } from "@/data/profile";

type Counts = Record<string, number>;

function trackClick(linkId: string) {
  const body = JSON.stringify({ linkId });
  // 새 탭으로 이동해도 요청이 유실되지 않도록 sendBeacon 우선 사용
  if (typeof navigator !== "undefined" && navigator.sendBeacon) {
    const queued = navigator.sendBeacon("/api/clicks", new Blob([body], { type: "application/json" }));
    if (queued) return;
  }
  fetch("/api/clicks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}

export default function LinkList({ links }: { links: LinkItem[] }) {
  // 데이터를 받기 전에는 모두 0회로 표시
  const [counts, setCounts] = useState<Counts>(() => Object.fromEntries(links.map((l) => [l.id, 0])));
  // 서버 값이 도착하기 전에 누른 클릭은 따로 모아 뒀다가 서버 값에 더해 줌
  const pendingClicks = useRef<Counts>({});
  const loaded = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/clicks", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then(({ counts: server }: { counts: Counts }) => {
        loaded.current = true;
        setCounts((prev) => {
          const next: Counts = { ...prev };
          for (const { id } of links) {
            next[id] = (server[id] ?? 0) + (pendingClicks.current[id] ?? 0);
          }
          return next;
        });
        pendingClicks.current = {};
      })
      .catch(() => {
        // 불러오기 실패 시 현재 표시(0회 + 이번 방문 클릭)를 유지
      });
    return () => controller.abort();
  }, [links]);

  const handleClick = (linkId: string) => {
    trackClick(linkId);
    if (!loaded.current) {
      pendingClicks.current[linkId] = (pendingClicks.current[linkId] ?? 0) + 1;
    }
    setCounts((prev) => ({ ...prev, [linkId]: (prev[linkId] ?? 0) + 1 }));
  };

  return (
    <ul className="mt-12 flex flex-col gap-4">
      {links.map((link) => (
        <li key={link.id}>
          <LinkCard link={link} count={counts[link.id] ?? 0} onClick={() => handleClick(link.id)} />
        </li>
      ))}
    </ul>
  );
}
