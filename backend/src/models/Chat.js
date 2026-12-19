const { query } = require('../config/db');

class Chat {
  constructor(row = {}) {
    this.id = row.id || null;
    this._id = row.id || null;
    this.userId = row.user_id ?? row.userId;
    this.sessionName = row.session_name ?? row.sessionName ?? 'default';
    this.messages = Array.isArray(row.messages) ? row.messages : [];
    this.createdAt = row.created_at || null;
    this.updatedAt = row.updated_at || null;
  }

  static async findSessionsByUser(userId) {
    const res = await query(
      'SELECT session_name FROM chats WHERE user_id = $1 ORDER BY updated_at DESC',
      [userId]
    );
    return res.rows.map((r) => r.session_name);
  }

  static async findOne({ userId, sessionName }) {
    const res = await query(
      'SELECT * FROM chats WHERE user_id = $1 AND session_name = $2 LIMIT 1',
      [userId, sessionName || 'default']
    );
    return res.rows[0] ? new Chat(res.rows[0]) : null;
  }

  static async deleteOne({ userId, sessionName }) {
    await query(
      'DELETE FROM chats WHERE user_id = $1 AND session_name = $2',
      [userId, sessionName]
    );
  }

  async save() {
    const res = await query(
      `INSERT INTO chats (user_id, session_name, messages)
       VALUES ($1, $2, $3::jsonb)
       ON CONFLICT (user_id, session_name)
       DO UPDATE SET messages = EXCLUDED.messages, updated_at = NOW()
       RETURNING *`,
      [this.userId, this.sessionName || 'default', JSON.stringify(this.messages || [])]
    );
    const saved = new Chat(res.rows[0]);
    Object.assign(this, saved);
    return this;
  }
}

module.exports = Chat;
