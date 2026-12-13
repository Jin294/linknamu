import { MongoClient, type Collection } from "mongodb";

export type ClickDoc = { linkId: string; count: number };

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var _clicksIndexPromise: Promise<unknown> | undefined;
}

/**
 * MongoClient 연결을 global에 캐시해 재사용합니다.
 * (개발 모드 HMR, 서버리스 웜 스타트에서 연결이 계속 늘어나는 것을 방지)
 * MONGODB_URI가 없으면 null을 반환합니다.
 */
export function getMongoClient(): Promise<MongoClient> | null {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  if (!global._mongoClientPromise) {
    global._mongoClientPromise = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 })
      .connect()
      .catch((error) => {
        // 실패한 연결을 캐시해 두면 이후 요청이 전부 실패하므로, 다음 요청에서 다시 시도하게 비웁니다.
        global._mongoClientPromise = undefined;
        throw error;
      });
  }
  return global._mongoClientPromise;
}

export async function getClicksCollection(): Promise<Collection<ClickDoc> | null> {
  const clientPromise = getMongoClient();
  if (!clientPromise) return null;
  const client = await clientPromise;
  const dbName = process.env.MONGODB_DB ?? "linknamu";
  const collection = client.db(dbName).collection<ClickDoc>("clicks");

  // linkId당 문서가 하나만 생기도록 고유 인덱스 보장 (동시 upsert로 중복 문서가 생기는 것 방지)
  if (!global._clicksIndexPromise) {
    global._clicksIndexPromise = collection.createIndex({ linkId: 1 }, { unique: true }).catch((error) => {
      global._clicksIndexPromise = undefined;
      throw error;
    });
  }
  await global._clicksIndexPromise;

  return collection;
}
