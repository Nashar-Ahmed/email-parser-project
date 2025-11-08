import { ColumnDef } from '@tanstack/react-table';
import { ProcessedEmail } from 'features/processed-emails/types/processed-email.types';
import { Badge } from 'components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from 'components/ui/dialog';
import { Button } from 'components/ui/button';
import { Eye } from 'lucide-react';

interface CreateProcessedEmailsColumnsProps {
  t: (key: string) => string;
}

export const createProcessedEmailsColumns = ({
  t,
}: CreateProcessedEmailsColumnsProps): ColumnDef<ProcessedEmail>[] => {
  return [
    {
      accessorKey: 'subject',
      header: t('SUBJECT'),
      cell: ({ row }) => (
        <div className="font-medium max-w-[300px] truncate">{row.original.subject}</div>
      ),
    },
    {
      accessorKey: 'sender',
      header: t('FROM'),
      cell: ({ row }) => <div className="max-w-[200px] truncate">{row.original.sender}</div>,
    },
    {
      accessorKey: 'category',
      header: t('CATEGORY'),
      cell: ({ row }) => <div className="text-sm">{row.original.category || 'N/A'}</div>,
    },
    {
      accessorKey: 'status',
      header: t('STATUS'),
      cell: ({ row }) => {
        const status = row.original.status;
        const variant =
          status === 'completed' || status === 'processed' ? 'default' : status === 'failed' ? 'destructive' : 'secondary';
        return (
          <Badge variant={variant}>
            {status === 'completed' || status === 'processed'
              ? t('SUCCESS')
              : status === 'failed'
              ? t('FAILED')
              : t('PENDING')}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'processedAt',
      header: t('PROCESSED_DATE'),
      cell: ({ row }) => (
        <div className="text-sm text-medium-emphasis">
          {row.original.processedAt ? new Date(row.original.processedAt).toLocaleString() : 'N/A'}
        </div>
      ),
    },
    {
      id: 'actions',
      header: t('ACTIONS'),
      cell: ({ row }) => {
        const email = row.original;
        return (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm">
                <Eye className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{email.subject}</DialogTitle>
                <DialogDescription>
                  {t('FROM')}: {email.sender} | {t('DATE')}: {new Date(email.receivedAt).toLocaleString()}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {email.category && (
                  <div>
                    <h4 className="font-semibold mb-2">{t('CATEGORY')}</h4>
                    <Badge>{email.category}</Badge>
                  </div>
                )}
                <div>
                  <h4 className="font-semibold mb-2">{t('ORIGINAL_EMAIL')}</h4>
                  <div className="bg-muted p-4 rounded-md">
                    <p className="text-sm whitespace-pre-wrap">{email.body || email.snippet}</p>
                  </div>
                </div>
                {email.summarizedContent && (
                  <div>
                    <h4 className="font-semibold mb-2">{t('AI_SUMMARY')}</h4>
                    <div className="bg-muted p-4 rounded-md">
                      <p className="text-sm whitespace-pre-wrap">{email.summarizedContent}</p>
                    </div>
                  </div>
                )}
                {email.aiPrompt && (
                  <div>
                    <h4 className="font-semibold mb-2">{t('AI_PROMPT')}</h4>
                    <div className="bg-muted p-4 rounded-md">
                      <p className="text-sm">{email.aiPrompt}</p>
                    </div>
                  </div>
                )}
                {email.error && (
                  <div>
                    <h4 className="font-semibold mb-2 text-destructive">{t('ERROR')}</h4>
                    <div className="bg-destructive/10 p-4 rounded-md">
                      <p className="text-sm text-destructive">{email.error}</p>
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        );
      },
    },
  ];
};

