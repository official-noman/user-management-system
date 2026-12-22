import {
  Badge,
  Box,
  Button,
  Card,
  EmptyState,
  HStack,
  Spinner,
  Stack,
  Table,
  Text,
  VStack,
} from '@chakra-ui/react';
import { LuUsers } from 'react-icons/lu';
import type { User } from '@/client/utilities/users-api';

interface UserListProps {
  users: User[];
  loading: boolean;
  error: string | null;
  editingId: number | null;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  onRetry: () => void;
}

const formatDate = (value: string) =>
  new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

const RowActions = ({ user, onEdit, onDelete }: { user: User; onEdit: () => void; onDelete: () => void }) => (
  <HStack gap={2} justify="flex-end">
    <Button size="sm" variant="outline" onClick={onEdit} aria-label={`Edit ${user.name}`}>
      Edit
    </Button>
    <Button size="sm" variant="outline" colorPalette="red" onClick={onDelete} aria-label={`Delete ${user.name}`}>
      Delete
    </Button>
  </HStack>
);

export const UserList = ({ users, loading, error, editingId, onEdit, onDelete, onRetry }: UserListProps) => {
  if (loading) {
    return (
      <VStack py={12} gap={3} role="status">
        <Spinner size="lg" color="blue.500" />
        <Text color="fg.muted">Loading users...</Text>
      </VStack>
    );
  }

  if (error) {
    return (
      <EmptyState.Root>
        <EmptyState.Content>
          <EmptyState.Title>Could not load users</EmptyState.Title>
          <EmptyState.Description>{error}</EmptyState.Description>
          <Button onClick={onRetry} variant="outline">Try again</Button>
        </EmptyState.Content>
      </EmptyState.Root>
    );
  }

  if (users.length === 0) {
    return (
      <EmptyState.Root>
        <EmptyState.Content>
          <EmptyState.Indicator><LuUsers /></EmptyState.Indicator>
          <EmptyState.Title>No users yet</EmptyState.Title>
          <EmptyState.Description>Use the form to add the first user.</EmptyState.Description>
        </EmptyState.Content>
      </EmptyState.Root>
    );
  }

  return (
    <>
      <Box display={{ base: 'none', md: 'block' }} overflowX="auto">
        <Table.Root size="sm" interactive>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>ID</Table.ColumnHeader>
              <Table.ColumnHeader>Name</Table.ColumnHeader>
              <Table.ColumnHeader>Email</Table.ColumnHeader>
              <Table.ColumnHeader>Created</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="end">Actions</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {users.map((user) => (
              <Table.Row key={user.id} bg={user.id === editingId ? 'blue.subtle' : undefined}>
                <Table.Cell>{user.id}</Table.Cell>
                <Table.Cell>{user.name}</Table.Cell>
                <Table.Cell wordBreak="break-all">{user.email}</Table.Cell>
                <Table.Cell whiteSpace="nowrap">{formatDate(user.created_at)}</Table.Cell>
                <Table.Cell>
                  <RowActions user={user} onEdit={() => { onEdit(user); }} onDelete={() => { onDelete(user); }} />
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Box>

      <Stack gap={3} display={{ base: 'flex', md: 'none' }}>
        {users.map((user) => (
          <Card.Root key={user.id} size="sm" borderColor={user.id === editingId ? 'blue.solid' : undefined}>
            <Card.Body gap={1}>
              <HStack justify="space-between">
                <Text fontWeight="semibold">{user.name}</Text>
                <Badge>#{user.id}</Badge>
              </HStack>
              <Text fontSize="sm" wordBreak="break-all">{user.email}</Text>
              <Text fontSize="xs" color="fg.muted">Created {formatDate(user.created_at)}</Text>
            </Card.Body>
            <Card.Footer>
              <RowActions user={user} onEdit={() => { onEdit(user); }} onDelete={() => { onDelete(user); }} />
            </Card.Footer>
          </Card.Root>
        ))}
      </Stack>
    </>
  );
};
