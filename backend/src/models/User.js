const bcrypt = require('bcryptjs');
const { query } = require('../config/db');

class User {
  constructor(row = {}) {
    this.id = row.id || null;
    this._id = row.id || null;
    this.name = row.name ? String(row.name).trim() : '';
    this.email = row.email ? String(row.email).toLowerCase().trim() : '';
    this.password = row.password || '';
    this._initialPassword = row.password || '';
    this.avatar = row.avatar ?? null;
    this.resetToken = row.reset_token ?? row.resetToken ?? null;
    this.resetTokenExpiry = row.reset_token_expiry ?? row.resetTokenExpiry ?? null;
    this.createdAt = row.created_at || null;
    this.updatedAt = row.updated_at || null;
  }

  static async findOne({ email }) {
    if (!email) return null;
    const normalized = String(email).toLowerCase().trim();
    const res = await query('SELECT * FROM users WHERE email = $1 LIMIT 1', [normalized]);
    return res.rows[0] ? new User(res.rows[0]) : null;
  }

  static async findById(id) {
    const numericId = Number(id);
    if (!id || !Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }
    const res = await query('SELECT * FROM users WHERE id = $1 LIMIT 1', [numericId]);
    return res.rows[0] ? new User(res.rows[0]) : null;
  }

  async comparePassword(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
  }

  async save() {
    if (!this.id) {
      const hashedPassword = await bcrypt.hash(this.password, 10);
      const res = await query(
        `INSERT INTO users (name, email, password, avatar, reset_token, reset_token_expiry)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          this.name.trim(),
          this.email.toLowerCase().trim(),
          hashedPassword,
          this.avatar,
          this.resetToken,
          this.resetTokenExpiry,
        ]
      );
      const saved = new User(res.rows[0]);
      Object.assign(this, saved);
      return this;
    }

    let passwordToSave = this.password;
    if (this.password && this.password !== this._initialPassword) {
      passwordToSave = await bcrypt.hash(this.password, 10);
    }

    const res = await query(
      `UPDATE users
       SET name = $1,
           email = $2,
           password = $3,
           avatar = $4,
           reset_token = $5,
           reset_token_expiry = $6,
           updated_at = NOW()
       WHERE id = $7
       RETURNING *`,
      [
        this.name.trim(),
        this.email.toLowerCase().trim(),
        passwordToSave,
        this.avatar,
        this.resetToken,
        this.resetTokenExpiry,
        this.id,
      ]
    );

    if (res.rows[0]) {
      const updated = new User(res.rows[0]);
      Object.assign(this, updated);
    }
    return this;
  }
}

module.exports = User;
