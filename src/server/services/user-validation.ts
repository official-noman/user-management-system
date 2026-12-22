export interface UserInput {
  name: string;
  email: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_ID = 2147483647;

const checkName = (value: unknown) => {
  if (typeof value !== 'string' || !value.trim()) return 'Name is required';
  if (value.trim().length > 100) return 'Name must be at most 100 characters';
  return null;
};

const checkEmail = (value: unknown) => {
  if (typeof value !== 'string' || !value.trim()) return 'Email is required';
  const email = value.trim();
  if (email.length > 255 || !EMAIL_REGEX.test(email)) return 'Email format is invalid';
  return null;
};

export const validateUser = (body: unknown, partial = false) => {
  const data = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};
  const user: Partial<UserInput> = {};

  if (!partial || 'name' in data) {
    const error = checkName(data.name);
    if (error) errors.name = error;
    else user.name = String(data.name).trim();
  }

  if (!partial || 'email' in data) {
    const error = checkEmail(data.email);
    if (error) errors.email = error;
    else user.email = String(data.email).trim().toLowerCase();
  }

  if (partial && !('name' in data) && !('email' in data)) {
    errors.body = 'Send at least one of: name, email';
  }

  return { user, errors };
};

export const parseId = (value: string) => {
  if (!/^[1-9][0-9]{0,9}$/.test(value)) return null;
  const id = Number(value);
  return id <= MAX_ID ? id : null;
};
