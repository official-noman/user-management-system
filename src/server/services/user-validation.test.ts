import { describe, expect, it } from 'vitest';
import { parseId, validateUser } from './user-validation';

describe('validateUser', () => {
  it('accepts a valid user and normalizes values', () => {
    const result = validateUser({ name: '  Rahim ', email: 'Rahim@Example.COM' });
    expect(result.errors).toEqual({});
    expect(result.user).toEqual({ name: 'Rahim', email: 'rahim@example.com' });
  });

  it('requires name and email', () => {
    const result = validateUser({});
    expect(result.errors).toEqual({ name: 'Name is required', email: 'Email is required' });
  });

  it('rejects an invalid email', () => {
    const result = validateUser({ name: 'A', email: 'not-an-email' });
    expect(result.errors.email).toBe('Email format is invalid');
  });

  it('rejects a non-object body', () => {
    expect(validateUser(null).errors.name).toBe('Name is required');
  });
});

describe('validateUser partial', () => {
  it('checks only the fields that were sent', () => {
    const result = validateUser({ name: 'New name' }, true);
    expect(result.errors).toEqual({});
    expect(result.user).toEqual({ name: 'New name' });
  });

  it('rejects an invalid field that was sent', () => {
    expect(validateUser({ email: 'bad' }, true).errors.email).toBe('Email format is invalid');
  });

  it('needs at least one field', () => {
    expect(validateUser({}, true).errors.body).toBeTruthy();
  });
});

describe('parseId', () => {
  it('parses positive integers', () => {
    expect(parseId('42')).toBe(42);
  });

  it.each(['0', '-1', 'abc', '1.5', '01', '', '99999999999'])('rejects %s', (value) => {
    expect(parseId(value)).toBeNull();
  });
});
