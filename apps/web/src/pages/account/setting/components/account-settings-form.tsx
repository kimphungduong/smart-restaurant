import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { UpdateAccountDtoSchema, type UpdateAccountDto } from '@/api/dtos';
import { SubmitButton } from '@/components/buttons';
import { TextInput } from '@/components/forms';
import { FormProvider } from '@/components/forms/form-provider';
import { useGetAccountInfo, useUpdateAccount } from '@/hooks/api';
import { handleFormErrors } from '@/utilities/form';

export function AccountSettingsForm() {
  const { data: res } = useGetAccountInfo();
  const account = res?.data;

  const { mutate: updateAccount, isPending } = useUpdateAccount();

  const form = useForm<UpdateAccountDto>({
    resolver: zodResolver(UpdateAccountDtoSchema),
    defaultValues: {
      fullName: account?.fullName ?? '',
      email: account?.email ?? '',
    },
  });

  const handleSubmit = form.handleSubmit((values) => {
    updateAccount(
      { variables: values },
      {
        onSuccess: () => {
          toast.success('Account updated');
        },
        onError: (error) => {
          handleFormErrors(form, error);
          toast.error('Failed to update account');
        },
      }
    );
  });

  return (
    <FormProvider form={form} onSubmit={handleSubmit}>
      <div className="space-y-4">
        <TextInput name="fullName" label="Full name" placeholder="Your full name" required />
        <TextInput name="email" label="Email" placeholder="you@example.com" required />

        <div className="flex justify-end">
          <SubmitButton
            isLoading={isPending}
            className="bg-sky-500 hover:bg-sky-600 text-white cursor-pointer"
          >
            Save
          </SubmitButton>
        </div>
      </div>
    </FormProvider>
  );
}
