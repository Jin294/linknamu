import type { LinkItem } from "@/data/profile";

type Props = {
  link: LinkItem;
  count: number;
  onClick: () => void;
};

export default function LinkCard({ link, count, onClick }: Props) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className="relative block w-full rounded-3xl border border-white/70 bg-white/45 px-16 py-[18px] text-center text-[15px] font-semibold text-stone-800 shadow-[0_8px_24px_-12px_rgba(150,80,40,0.25),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-xl transition duration-300 ease-out hover:-translate-y-px hover:bg-white/60 hover:shadow-[0_12px_28px_-12px_rgba(150,80,40,0.32),inset_0_1px_0_rgba(255,255,255,0.9)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300/70 active:translate-y-0 dark:border-white/10 dark:bg-white/[0.06] dark:text-stone-100 dark:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.6)] dark:hover:bg-white/[0.1]"
    >
      {link.title}
      <span
        aria-label={`클릭 ${count.toLocaleString("ko-KR")}회`}
        className="absolute right-6 top-1/2 -translate-y-1/2 text-xs font-medium tabular-nums text-stone-400 dark:text-stone-500"
      >
        {count.toLocaleString("ko-KR")}회
      </span>
    </a>
  );
}
