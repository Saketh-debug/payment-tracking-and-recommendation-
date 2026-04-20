import { SQLiteDatabase } from 'expo-sqlite';

export async function initDatabase(db: SQLiteDatabase) {
  try {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      
      CREATE TABLE IF NOT EXISTS user_profile (
        id INTEGER PRIMARY KEY DEFAULT 1,
        current_balance INTEGER NOT NULL,
        savings_goal INTEGER NOT NULL,
        time_horizon_months INTEGER NOT NULL,
        weekly_discretionary_budget INTEGER NOT NULL,
        setup_completed_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS plans (
        id TEXT PRIMARY KEY,
        version INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        monthly_spending_limit INTEGER NOT NULL,
        weekly_limits_json TEXT NOT NULL,
        projected_savings INTEGER NOT NULL,
        savings_trajectory_json TEXT NOT NULL,
        is_active INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        amount INTEGER NOT NULL,
        category TEXT NOT NULL,
        custom_category_text TEXT,
        note TEXT,
        date TEXT NOT NULL,
        plan_version INTEGER NOT NULL,
        was_warned INTEGER NOT NULL DEFAULT 0,
        user_proceeded_despite_warning INTEGER NOT NULL DEFAULT 0,
        balance_after INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS chat_messages (
        id TEXT PRIMARY KEY,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL,
        context_snapshot_json TEXT
      );
    `);
    console.log('Database schema created or verified');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}
