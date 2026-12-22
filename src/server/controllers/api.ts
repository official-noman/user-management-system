import type { NextRequest } from 'next/server';
import type { EncryptionKeyResponse } from '@/generated/api/api-types';
import { API_ERRORS } from '../config/api-error';
import { getSessionUser } from '../middleware/auth';

export const getKey = (request: NextRequest) => {
  if (!getSessionUser(request)) {
    const error = API_ERRORS.unauthorized();
    return Response.json(error, { status: error.status });
  }
  const payload: EncryptionKeyResponse = { key: process.env.LOCAL_STORAGE_KEY ?? null };
  return Response.json(payload);
};
