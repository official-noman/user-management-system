import { useState, type SyntheticEvent } from 'react';
import { Button, Card, Field, HStack, Input, Stack } from '@chakra-ui/react';
import { validateUserForm, type FieldErrors, type User, type UserFormValues } from '@/client/utilities/users-api';

const EMPTY_FORM: UserFormValues = { name: '', email: '' };

interface UserFormProps {
  user: User | null;
  serverErrors: FieldErrors;
  saving: boolean;
  onSave: (values: UserFormValues) => Promise<boolean>;
  onCancel: () => void;
}

export const UserForm = ({ user, serverErrors, saving, onSave, onCancel }: UserFormProps) => {
  const [values, setValues] = useState<UserFormValues>(user ? { name: user.name, email: user.email } : EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const allErrors = { ...serverErrors, ...errors };

  const handleChange = (field: keyof UserFormValues, value: string) => {
    setValues({ ...values, [field]: value });
    setErrors({ ...errors, [field]: undefined });
  };

  const handleSubmit = async (event: SyntheticEvent) => {
    event.preventDefault();
    const formErrors = validateUserForm(values);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    const saved = await onSave(values);
    if (saved && !user) setValues(EMPTY_FORM);
  };

  return (
    <Card.Root>
      <Card.Header>
        <Card.Title>{user ? `Edit user #${String(user.id)}` : 'Add a new user'}</Card.Title>
      </Card.Header>
      <Card.Body>
        <form onSubmit={(event) => { void handleSubmit(event); }} noValidate>
          <Stack gap={4}>
            <Field.Root required invalid={Boolean(allErrors.name)}>
              <Field.Label>Name <Field.RequiredIndicator /></Field.Label>
              <Input
                value={values.name}
                onChange={(event) => { handleChange('name', event.target.value); }}
                autoComplete="name"
                maxLength={100}
              />
              <Field.ErrorText>{allErrors.name}</Field.ErrorText>
            </Field.Root>

            <Field.Root required invalid={Boolean(allErrors.email)}>
              <Field.Label>Email <Field.RequiredIndicator /></Field.Label>
              <Input
                type="email"
                value={values.email}
                onChange={(event) => { handleChange('email', event.target.value); }}
                autoComplete="email"
              />
              <Field.ErrorText>{allErrors.email}</Field.ErrorText>
            </Field.Root>

            <HStack gap={3}>
              <Button type="submit" colorPalette="blue" loading={saving} loadingText="Saving">
                {user ? 'Save changes' : 'Create user'}
              </Button>
              {user && (
                <Button variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
              )}
            </HStack>
          </Stack>
        </form>
      </Card.Body>
    </Card.Root>
  );
};
