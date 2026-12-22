import { API_PATHS } from './constants';
import { getCsrfToken } from './csrf';

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface UserFormValues {
  name: string;
  email: string;
}

export type FieldErrors = Partial<Record<keyof UserFormValues, string>>;

export class ApiError extends Error {
  status: number;
  fieldErrors: FieldErrors;

  constructor(status: number, message: string, fieldErrors: FieldErrors = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const request = async <T>(url: string, options: RequestInit = {}): Promise<T> => {
  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': getCsrfToken(),
      },
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection.');
  }

  const body = (await response.json().catch(() => ({}))) as T & { message?: string; details?: FieldErrors };
  if (!response.ok) {
    throw new ApiError(response.status, body.message ?? `Request failed (${String(response.status)})`, body.details);
  }
  return body;
};

const toPayload = (values: UserFormValues) => JSON.stringify({
  name: values.name.trim(),
  email: values.email.trim(),
});

export const getUsers = async () => {
  const body = await request<{ data: User[] }>(API_PATHS.USERS);
  return body.data;
};

export const createUser = async (values: UserFormValues) => {
  const body = await request<{ data: User }>(API_PATHS.USERS, { method: 'POST', body: toPayload(values) });
  return body.data;
};

export const updateUser = async (id: number, values: UserFormValues) => {
  const url = `${API_PATHS.USERS}/${String(id)}`;
  const body = await request<{ data: User }>(url, { method: 'PUT', body: toPayload(values) });
  return body.data;
};

export const deleteUser = async (id: number) => {
  await request(`${API_PATHS.USERS}/${String(id)}`, { method: 'DELETE' });
};

export const getErrorMessage = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateUserForm = (values: UserFormValues) => {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();

  if (!name) errors.name = 'Name is required';
  else if (name.length > 100) errors.name = 'Name must be at most 100 characters';

  if (!email) errors.email = 'Email is required';
  else if (!EMAIL_REGEX.test(email)) errors.email = 'Email format is invalid';

  return errors;
};
