import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export async function initDb() {
  await sql`
    CREATE TABLE IF NOT EXISTS ministry_sessions (
      id SERIAL PRIMARY KEY,
      session_id TEXT UNIQUE NOT NULL,
      completed_pages TEXT[] DEFAULT '{}',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      unlocked_gift BOOLEAN DEFAULT FALSE
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS aminagpt_messages (
      id SERIAL PRIMARY KEY,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
}

let initialized = false;

async function ensureInit() {
  if (!initialized) {
    await initDb();
    initialized = true;
  }
}

export async function getSession(sessionId: string) {
  await ensureInit();
  const rows = await sql`
    SELECT * FROM ministry_sessions WHERE session_id = ${sessionId}
  `;
  return rows[0] || null;
}

export async function createOrUpdateSession(sessionId: string, page: string) {
  await ensureInit();
  await sql`
    INSERT INTO ministry_sessions (session_id, completed_pages)
    VALUES (${sessionId}, ARRAY[${page}])
    ON CONFLICT (session_id) DO UPDATE SET
      completed_pages = (
        SELECT ARRAY(
          SELECT DISTINCT unnest(ministry_sessions.completed_pages || ARRAY[${page}])
        )
      )
  `;
}

export async function saveMessage(sessionId: string, role: string, content: string) {
  await ensureInit();
  await sql`
    INSERT INTO aminagpt_messages (session_id, role, content)
    VALUES (${sessionId}, ${role}, ${content})
  `;
}

export async function unlockGift(sessionId: string) {
  await ensureInit();
  await sql`
    UPDATE ministry_sessions SET unlocked_gift = TRUE WHERE session_id = ${sessionId}
  `;
}

export async function checkGiftUnlocked(sessionId: string) {
  await ensureInit();
  const rows = await sql`
    SELECT unlocked_gift, completed_pages FROM ministry_sessions WHERE session_id = ${sessionId}
  `;
  if (!rows[0]) return false;
  const required = ['login','diagnosis','dashboard','aminagpt','boss-fight','netflix','linkedin','predictor'];
  const completed = rows[0].completed_pages || [];
  return required.every((p: string) => completed.includes(p));
}

export { sql };
