import { NextResponse } from "next/server";
import { MongoServerError } from "mongodb";
import { getClicksCollection } from "@/lib/mongodb";
import { profile } from "@/data/profile";

export const dynamic = "force-dynamic";

const linkIds = profile.links.map((link) => link.id);
const validIds = new Set(linkIds);

const noUri = () => NextResponse.json({ error: "MONGODB_URI가 설정되지 않았습니다." }, { status: 503 });
const dbError = (error: unknown) => {
  console.error("[api/clicks]", error);
  return NextResponse.json({ error: "클릭 수 저장소에 연결할 수 없습니다." }, { status: 500 });
};

// GET /api/clicks → { counts: { [linkId]: number } }  (클릭 기록이 없는 링크는 0)
export async function GET() {
  try {
    const collection = await getClicksCollection();
    if (!collection) return noUri();

    const docs = await collection.find({ linkId: { $in: linkIds } }).toArray();
    const counts: Record<string, number> = Object.fromEntries(linkIds.map((id) => [id, 0]));
    for (const doc of docs) counts[doc.linkId] = doc.count;

    return NextResponse.json({ counts }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return dbError(error);
  }
}

// POST /api/clicks  body: { linkId: string } → 해당 링크 클릭 수 +1
export async function POST(request: Request) {
  let linkId: unknown;
  try {
    ({ linkId } = await request.json());
  } catch {
    return NextResponse.json({ error: "잘못된 요청 본문입니다." }, { status: 400 });
  }

  if (typeof linkId !== "string" || !validIds.has(linkId)) {
    return NextResponse.json({ error: "존재하지 않는 링크입니다." }, { status: 400 });
  }

  try {
    const collection = await getClicksCollection();
    if (!collection) return noUri();

    try {
      await collection.updateOne({ linkId }, { $inc: { count: 1 } }, { upsert: true });
    } catch (error) {
      // 첫 클릭이 동시에 들어오면 upsert 하나가 고유 인덱스에 걸릴 수 있음 → 이미 생긴 문서에 다시 증가
      if (error instanceof MongoServerError && error.code === 11000) {
        await collection.updateOne({ linkId }, { $inc: { count: 1 } });
      } else {
        throw error;
      }
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return dbError(error);
  }
}
