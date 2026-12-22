import { Button, Dialog, Portal, Text } from '@chakra-ui/react';
import type { User } from '@/client/utilities/users-api';

interface DeleteUserDialogProps {
  user: User | null;
  deleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const DeleteUserDialog = ({ user, deleting, onConfirm, onClose }: DeleteUserDialogProps) => (
  <Dialog.Root
    role="alertdialog"
    open={user !== null}
    onOpenChange={(event) => { if (!event.open && !deleting) onClose(); }}
    placement="center"
  >
    <Portal>
      <Dialog.Backdrop />
      <Dialog.Positioner px={4}>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Delete user?</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body>
            <Text>
              <strong>{user?.name}</strong> ({user?.email}) will be removed permanently.
            </Text>
          </Dialog.Body>
          <Dialog.Footer>
            <Button variant="outline" onClick={onClose} disabled={deleting}>Cancel</Button>
            <Button colorPalette="red" onClick={onConfirm} loading={deleting} loadingText="Deleting">
              Delete
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Positioner>
    </Portal>
  </Dialog.Root>
);
