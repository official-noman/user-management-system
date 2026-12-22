'use client';

import { useState } from 'react';
import { Box, Grid, Heading, Text, VStack } from '@chakra-ui/react';
import { PageLayout } from '../ui/layout/page-layout';
import { PageMeta } from '../ui/components/page-meta';
import { Toaster, toaster } from '../ui/components/toaster';
import { UserForm } from '../ui/components/users/user-form';
import { UserList } from '../ui/components/users/user-list';
import { DeleteUserDialog } from '../ui/components/users/delete-user-dialog';
import { useUsers } from '../hooks/use-users';
import {
  ApiError,
  createUser,
  deleteUser,
  getErrorMessage,
  updateUser,
  type FieldErrors,
  type User,
  type UserFormValues,
} from '../utilities/users-api';

const Users = () => {
  const { users, setUsers, loading, error, reload } = useUsers();
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (values: UserFormValues) => {
    setSaving(true);
    setServerErrors({});
    try {
      if (editingUser) {
        const updated = await updateUser(editingUser.id, values);
        setUsers((list) => list.map((user) => (user.id === updated.id ? updated : user)));
        setEditingUser(null);
        toaster.create({ type: 'success', title: 'User updated', description: updated.name });
      } else {
        const created = await createUser(values);
        setUsers((list) => [created, ...list]);
        toaster.create({ type: 'success', title: 'User created', description: created.name });
      }
      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        setServerErrors(err.fieldErrors);
        if (err.status === 404) {
          setEditingUser(null);
          reload();
        }
      }
      toaster.create({ type: 'error', title: 'Could not save user', description: getErrorMessage(err) });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!userToDelete) return;
    setDeleting(true);
    try {
      await deleteUser(userToDelete.id);
      setUsers((list) => list.filter((user) => user.id !== userToDelete.id));
      if (editingUser?.id === userToDelete.id) setEditingUser(null);
      toaster.create({ type: 'success', title: 'User deleted', description: userToDelete.name });
    } catch (err) {
      toaster.create({ type: 'error', title: 'Could not delete user', description: getErrorMessage(err) });
      if (err instanceof ApiError && err.status === 404) reload();
    } finally {
      setDeleting(false);
      setUserToDelete(null);
    }
  };

  const handleEdit = (user: User) => {
    setServerErrors({});
    setEditingUser(user);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
    setServerErrors({});
  };

  return (
    <PageLayout maxW="7xl">
      <PageMeta title="Users - User Management" description="Create, view, edit and delete users" />
      <Toaster />
      <VStack gap={6} align="stretch">
        <Box>
          <Heading as="h1" size="2xl" mb={1}>Users</Heading>
          <Text color="fg.muted">
            {loading ? 'Manage your users' : `${String(users.length)} user${users.length === 1 ? '' : 's'}`}
          </Text>
        </Box>

        <Grid templateColumns={{ base: '1fr', lg: '360px 1fr' }} gap={6} alignItems="start">
          <Box position={{ lg: 'sticky' }} top={{ lg: 4 }}>
            <UserForm
              key={editingUser?.id ?? 'new'}
              user={editingUser}
              serverErrors={serverErrors}
              saving={saving}
              onSave={handleSave}
              onCancel={handleCancelEdit}
            />
          </Box>
          <Box minW={0}>
            <UserList
              users={users}
              loading={loading}
              error={error}
              editingId={editingUser?.id ?? null}
              onEdit={handleEdit}
              onDelete={setUserToDelete}
              onRetry={reload}
            />
          </Box>
        </Grid>
      </VStack>

      <DeleteUserDialog
        user={userToDelete}
        deleting={deleting}
        onConfirm={() => { void handleDelete(); }}
        onClose={() => { setUserToDelete(null); }}
      />
    </PageLayout>
  );
};

export default Users;
