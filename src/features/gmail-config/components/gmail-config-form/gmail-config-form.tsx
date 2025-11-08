import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from 'components/ui/form';
import { Input } from 'components/ui/input';
import { Button } from 'components/ui/button';
import { Switch } from 'components/ui/switch';
import { GmailConfigFormData } from '../../types/gmail-config.types';

const getGmailConfigValidationSchema = () =>
  z.object({
    email: z.string().email({ message: 'Invalid email format' }),
    clientId: z.string().min(1, { message: 'Client ID is required' }),
    clientSecret: z.string().min(1, { message: 'Client Secret is required' }),
    refreshToken: z.string().min(1, { message: 'Refresh Token is required' }),
    isActive: z.boolean().default(true),
  });

interface GmailConfigFormProps {
  initialData?: GmailConfigFormData;
  onSubmit: (data: GmailConfigFormData) => void | Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export function GmailConfigForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}: GmailConfigFormProps) {
  const schema = getGmailConfigValidationSchema();

  const form = useForm<GmailConfigFormData>({
    resolver: zodResolver(schema),
    defaultValues: initialData || {
      email: '',
      clientId: '',
      clientSecret: '',
      refreshToken: '',
      isActive: true,
    },
  });

  const handleSubmit = async (data: GmailConfigFormData) => {
    await onSubmit(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email Address</FormLabel>
              <FormControl>
                <Input type="email" placeholder="Enter email address" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="clientId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Client ID</FormLabel>
              <FormControl>
                <Input type="text" placeholder="Enter client ID" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="clientSecret"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Client Secret</FormLabel>
              <FormControl>
                <Input type="password" placeholder="Enter client secret" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="refreshToken"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Refresh Token</FormLabel>
              <FormControl>
                <Input type="password" placeholder="Enter refresh token" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Active</FormLabel>
                <div className="text-sm text-medium-emphasis">Enable this configuration</div>
              </div>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-4">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Saving' : initialData ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
