import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

/**
 * MongoClient 연결을 global에 캐시해 재사용합니다.
 * (개발 모드 HMR, 서버리스 웜 스타트에서 연결이 계속 늘어나는 것을 방지)
 * MONGODB_URI가 없으면 null을 반환합니다.
 */
export function getMongoClient(): Promise<MongoClient> | null {
  if (!uri) return null;
  if (!global._mongoClientPromise) {
    global._mongoClientPromise = new MongoClient(uri).connect();
  }
  return global._mongoClientPromise;
}

export async function getClicksCollection() {
  const clientPromise = getMongoClient();
  if (!clientPromise) return null;
  const client = await clientPromise;
  const dbName = process.env.MONGODB_DB ?? "linknamu";
  return client.db(dbName).collection<{ linkId: string; count: number }>("clicks");
}
