import Image from "next/image";

type Props = {
  name: string;
  bio: string;
  imageUrl: string;
};

export default function ProfileHeader({ name, bio, imageUrl }: Props) {
  return (
    <header className="flex flex-col items-center text-center">
      {/* 흰 테두리 + 따뜻한 그림자로 살짝 떠 있는 입체감 */}
      <div className="rounded-full bg-white/70 p-1.5 shadow-[0_14px_32px_-10px_rgba(170,90,40,0.38),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-white/80 dark:bg-white/10 dark:shadow-[0_14px_32px_-10px_rgba(0,0,0,0.6)] dark:ring-white/10">
        <Image
          src={imageUrl}
          alt={`${name} 프로필 사진`}
          width={112}
          height={112}
          priority
          unoptimized={imageUrl.startsWith("http") || imageUrl.endsWith(".svg")}
          className="h-24 w-24 rounded-full object-cover sm:h-28 sm:w-28"
        />
      </div>
      <h1 className="mt-6 text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50">{name}</h1>
      <p className="mt-2 max-w-[18rem] text-[15px] leading-relaxed text-stone-500 dark:text-stone-400">{bio}</p>
    </header>
  );
}
