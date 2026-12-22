import { pool } from '../db/pool';
import type { UserInput } from './user-validation';

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: Date;
  updated_at: Date;
}

const COLUMNS = 'id, name, email, created_at, updated_at';

export const getAllUsers = async () => {
  const result = await pool.query<User>(`SELECT ${COLUMNS} FROM users ORDER BY id DESC`);
  return result.rows;
};

export const getUserById = async (id: number): Promise<User | null> => {
  const result = await pool.query<User>(`SELECT ${COLUMNS} FROM users WHERE id = $1`, [id]);
  return result.rows.length > 0 ? result.rows[0] : null;
};

export const insertUser = async (user: UserInput) => {
  const result = await pool.query<User>(
    `INSERT INTO users (name, email) VALUES ($1, $2) RETURNING ${COLUMNS}`,
    [user.name, user.email],
  );
  return result.rows[0];
};

export const updateUserById = async (id: number, user: Partial<UserInput>): Promise<User | null> => {
  const fields = (['name', 'email'] as const).filter((field) => user[field] !== undefined);
  const setClause = fields.map((field, index) => `${field} = $${String(index + 1)}`).join(', ');
  const values = fields.map((field) => user[field]);

  const result = await pool.query<User>(
    `UPDATE users SET ${setClause}, updated_at = NOW() WHERE id = $${String(fields.length + 1)} RETURNING ${COLUMNS}`,
    [...values, id],
  );
  return result.rows.length > 0 ? result.rows[0] : null;
};

export const deleteUserById = async (id: number) => {
  const result = await pool.query('DELETE FROM users WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
};
