import { API_ERRORS, type ApiErrorResponse } from '../config/api-error';
import { parseId, validateUser, type UserInput } from '../services/user-validation';
import { deleteUserById, getAllUsers, getUserById, insertUser, updateUserById } from '../services/users';

interface UserRouteContext {
  params: Promise<{ id: string }>;
}

const sendError = (error: ApiErrorResponse, details?: Record<string, string>) =>
  Response.json(details ? { ...error, details } : error, { status: error.status });

const handleError = (err: unknown, action: string) => {
  if ((err as { code?: string }).code === '23505') {
    return sendError(API_ERRORS.conflict('A user with this email already exists'), {
      email: 'This email is already in use',
    });
  }
  console.error(`Failed to ${action}:`, err);
  return sendError(API_ERRORS.internal('Database error, please try again later'));
};

const readBody = async (request: Request): Promise<unknown> => {
  try {
    return await request.json();
  } catch {
    return null;
  }
};

const invalidId = () => sendError(API_ERRORS.badRequest('User id must be a positive integer'));
const notFound = () => sendError(API_ERRORS.notFound('User'));
const invalidFields = (errors: Record<string, string>) =>
  sendError(API_ERRORS.validation('Please fix the highlighted fields'), errors);

export const listUsers = async () => {
  try {
    const users = await getAllUsers();
    return Response.json({ data: users });
  } catch (err) {
    return handleError(err, 'list users');
  }
};

export const createUser = async (request: Request) => {
  const { user, errors } = validateUser(await readBody(request));
  if (Object.keys(errors).length > 0) return invalidFields(errors);

  try {
    const created = await insertUser(user as UserInput);
    return Response.json({ data: created, message: 'User created' }, { status: 201 });
  } catch (err) {
    return handleError(err, `create user ${String(user.email)}`);
  }
};

export const getUser = async (_request: Request, context: UserRouteContext) => {
  const id = parseId((await context.params).id);
  if (!id) return invalidId();

  try {
    const user = await getUserById(id);
    if (!user) return notFound();
    return Response.json({ data: user });
  } catch (err) {
    return handleError(err, `get user ${String(id)}`);
  }
};

const updateUser = async (request: Request, context: UserRouteContext, partial: boolean) => {
  const id = parseId((await context.params).id);
  if (!id) return invalidId();

  const { user, errors } = validateUser(await readBody(request), partial);
  if (Object.keys(errors).length > 0) return invalidFields(errors);

  try {
    const updated = await updateUserById(id, user);
    if (!updated) return notFound();
    return Response.json({ data: updated, message: 'User updated' });
  } catch (err) {
    return handleError(err, `update user ${String(id)}`);
  }
};

export const replaceUser = (request: Request, context: UserRouteContext) => updateUser(request, context, false);

export const patchUser = (request: Request, context: UserRouteContext) => updateUser(request, context, true);

export const deleteUser = async (_request: Request, context: UserRouteContext) => {
  const id = parseId((await context.params).id);
  if (!id) return invalidId();

  try {
    const deleted = await deleteUserById(id);
    if (!deleted) return notFound();
    return Response.json({ message: 'User deleted' });
  } catch (err) {
    return handleError(err, `delete user ${String(id)}`);
  }
};
