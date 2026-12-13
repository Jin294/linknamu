import { NextResponse } from "next/server";
import { getClicksCollection } from "@/lib/mongodb";
import { profile } from "@/data/profile";

export const dynamic = "force-dynamic";

const validIds = new Set(profile.links.map((link) => link.id));

// GET /api/clicks → { counts: { [linkId]: number } }
export async function GET() {
  const collection = await getClicksCollection();
  if (!collection) {
    return NextResponse.json({ error: "MONGODB_URI가 설정되지 않았습니다." }, { status: 503 });
  }

  const docs = await collection.find({}).toArray();
  const counts = Object.fromEntries(docs.map((d) => [d.linkId, d.count]));
  return NextResponse.json({ counts });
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

  const collection = await getClicksCollection();
  if (!collection) {
    return NextResponse.json({ error: "MONGODB_URI가 설정되지 않았습니다." }, { status: 503 });
  }

  await collection.updateOne({ linkId }, { $inc: { count: 1 } }, { upsert: true });
  return NextResponse.json({ ok: true });
}
