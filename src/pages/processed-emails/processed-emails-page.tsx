import { useState, useCallback, useEffect } from 'react';
import { Mail, CheckCircle2, XCircle, Clock, Eye, FileText, Tag } from 'lucide-react';
import DataTable from 'components/blocks/data-table/data-table';
import { Badge } from 'components/ui/badge';
import { Input } from 'components/ui/input';
import { Button } from 'components/ui/button';
import { useGetProcessedEmails } from 'features/processed-emails/hooks/use-processed-emails';
import { ProcessedEmail } from 'features/processed-emails/types/processed-email.types';
import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from 'components/ui/dialog';

interface PaginationState {
  pageIndex: number;
  pageSize: number;
  totalCount: number;
}

export function ProcessedEmailsPage() {
  const [filters, setFilters] = useState({
    status: '',
    senderEmail: '',
    subject: '',
  });

  const [paginationState, setPaginationState] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
    totalCount: 0,
  });

  const queryParams = {
    page: paginationState.pageIndex,
    pageSize: paginationState.pageSize,
    filter: {
      status: filters.status,
      senderEmail: filters.senderEmail,
    },
  };

  const { data, isLoading, error } = useGetProcessedEmails(queryParams);

  useEffect(() => {
    if (data?.totalCount !== undefined) {
      setPaginationState((prev) => ({
        ...prev,
        totalCount: data.totalCount,
      }));
    }
  }, [data?.totalCount]);

  const handlePaginationChange = useCallback(
    (newPagination: { pageIndex: number; pageSize: number }) => {
      setPaginationState((prev) => ({
        ...prev,
        pageIndex: newPagination.pageIndex,
        pageSize: newPagination.pageSize,
      }));
    },
    []
  );

  const handleSearch = useCallback(
    (field: 'status' | 'senderEmail' | 'subject', value: string) => {
      setFilters((prev) => ({
        ...prev,
        [field]: value,
      }));
      setPaginationState((prev) => ({
        ...prev,
        pageIndex: 0,
      }));
    },
    []
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
      case 'processed':
        return <CheckCircle2 className="h-4 w-4 text-success" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-destructive" />;
      case 'pending':
      case 'processing':
        return <Clock className="h-4 w-4 text-warning" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
      case 'processed':
        return (
          <Badge variant="default" className="bg-success">
            Processed
          </Badge>
        );
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>;
      case 'processing':
        return <Badge variant="secondary">Processing</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getCategoryBadge = (category?: string) => {
    if (!category) return null;
    
    const colors: Record<string, string> = {
      work: 'bg-blue-500',
      personal: 'bg-green-500',
      notification: 'bg-purple-500',
      marketing: 'bg-orange-500',
      spam: 'bg-red-500',
    };

    return (
      <Badge className={colors[category] || 'bg-gray-500'}>
        {category.charAt(0).toUpperCase() + category.slice(1)}
      </Badge>
    );
  };

  const columns: ColumnDef<ProcessedEmail>[] = [
    {
      accessorKey: 'subject',
      header: 'Subject',
      cell: ({ row }) => (
        <div className="flex flex-col gap-1 max-w-md">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-medium-emphasis flex-shrink-0" />
            <span className="font-medium truncate">{row.original.subject || 'No Subject'}</span>
          </div>
          {row.original.category && (
            <div className="ml-6">{getCategoryBadge(row.original.category)}</div>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'sender',
      header: 'From',
      cell: ({ row }) => (
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">{row.original.sender}</span>
          <span className="text-xs text-medium-emphasis">{row.original.senderAddress || row.original.sender}</span>
        </div>
      ),
    },
    {
      accessorKey: 'summarizedContent',
      header: 'Summary',
      cell: ({ row }) => (
        <div className="max-w-xs">
          <p className="text-sm text-medium-emphasis truncate">
            {row.original.summarizedContent || row.original.snippet || 'No summary available'}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'attachments',
      header: 'Attachments',
      cell: ({ row }) => {
        const count = row.original.attachmentCount || row.original.attachments?.length || 0;
        return count > 0 ? (
          <div className="flex items-center gap-1 text-sm">
            <FileText className="h-4 w-4" />
            <span>{count}</span>
          </div>
        ) : (
          <span className="text-sm text-medium-emphasis">-</span>
        );
      },
    },
    {
      accessorKey: 'receivedAt',
      header: 'Received',
      cell: ({ row }) => {
        try {
          const date = new Date(row.original.receivedAt);
          if (!isNaN(date.getTime())) {
            return (
              <span className="text-sm">
                {format(date, 'MMM dd, yyyy HH:mm')}
              </span>
            );
          }
          return <span className="text-sm">{row.original.receivedAt}</span>;
        } catch {
          return <span className="text-sm">{row.original.receivedAt}</span>;
        }
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {getStatusIcon(row.original.status)}
          {getStatusBadge(row.original.status)}
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const email = row.original;
        return (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm">
                <Eye className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[900px] max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{email.subject}</DialogTitle>
                <DialogDescription className="flex flex-col gap-1">
                  <span>From: {email.sender} ({email.senderAddress || email.sender})</span>
                  <span>Received: {new Date(email.receivedAt).toLocaleString()}</span>
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {/* AI Analysis */}
                {(email.category || email.priority || email.sentiment) && (
                  <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
                    {email.category && (
                      <div>
                        <h5 className="text-xs font-semibold text-medium-emphasis mb-1">Category</h5>
                        {getCategoryBadge(email.category)}
                      </div>
                    )}
                    {email.priority && (
                      <div>
                        <h5 className="text-xs font-semibold text-medium-emphasis mb-1">Priority</h5>
                        <Badge>{email.priority}</Badge>
                      </div>
                    )}
                    {email.sentiment && (
                      <div>
                        <h5 className="text-xs font-semibold text-medium-emphasis mb-1">Sentiment</h5>
                        <Badge>{email.sentiment}</Badge>
                      </div>
                    )}
                  </div>
                )}

                {/* Summary */}
                {email.summarizedContent && (
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Tag className="h-4 w-4" />
                      AI Summary
                    </h4>
                    <div className="bg-muted p-4 rounded-md">
                      <p className="text-sm">{email.summarizedContent}</p>
                    </div>
                  </div>
                )}

                {/* Action Items */}
                {email.actionItems && email.actionItems.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Action Items</h4>
                    <ul className="list-disc list-inside bg-muted p-4 rounded-md space-y-1">
                      {email.actionItems.map((item, idx) => (
                        <li key={idx} className="text-sm">{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Tags */}
                {email.tags && email.tags.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {email.tags.map((tag, idx) => (
                        <Badge key={idx} variant="outline">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Original Email Content */}
                <div>
                  <h4 className="font-semibold mb-2">Email Content</h4>
                  <div className="bg-muted p-4 rounded-md max-h-60 overflow-y-auto">
                    <p className="text-sm whitespace-pre-wrap">
                      {email.actualContent || email.body || email.snippet || 'No content'}
                    </p>
                  </div>
                </div>

                {/* Attachments */}
                {email.attachments && email.attachments.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Attachments ({email.attachments.length})</h4>
                    <div className="space-y-2">
                      {email.attachments.map((att, idx) => (
                        <div key={idx} className="flex items-center gap-2 p-2 bg-muted rounded-md">
                          <FileText className="h-4 w-4" />
                          <span className="text-sm flex-1">{att.filename}</span>
                          <span className="text-xs text-medium-emphasis">
                            {(att.size / 1024).toFixed(2)} KB
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Error */}
                {email.error && (
                  <div>
                    <h4 className="font-semibold mb-2 text-destructive">Error</h4>
                    <div className="bg-destructive/10 p-4 rounded-md">
                      <p className="text-sm text-destructive">{email.error}</p>
                    </div>
                  </div>
                )}

                {/* Metadata */}
                <div className="text-xs text-medium-emphasis space-y-1 pt-4 border-t">
                  <p>Email ID: {email.emailId}</p>
                  <p>Message ID: {email.messageId}</p>
                  {email.processedAt && (
                    <p>Processed: {new Date(email.processedAt).toLocaleString()}</p>
                  )}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        );
      },
    },
  ];

  const renderFilterToolbar = () => (
    <div className="flex flex-col gap-4 p-4 border rounded-lg">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Filter by Status</label>
          <Input
            placeholder="completed, failed, pending..."
            value={filters.status}
            onChange={(e) => handleSearch('status', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Filter by Sender Email</label>
          <Input
            placeholder="Enter email address"
            value={filters.senderEmail}
            onChange={(e) => handleSearch('senderEmail', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Filter by Subject</label>
          <Input
            placeholder="Enter subject keywords"
            value={filters.subject}
            onChange={(e) => handleSearch('subject', e.target.value)}
          />
        </div>
      </div>
    </div>
  );

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-8">
        <XCircle className="h-12 w-12 text-destructive" />
        <div className="text-center">
          <h3 className="text-lg font-semibold">Error loading processed emails</h3>
          <p className="text-sm text-medium-emphasis mt-1">
            {error instanceof Error ? error.message : 'An error occurred'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full gap-6 p-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Processed Emails</h2>
        <p className="text-sm text-medium-emphasis mt-1">
          View and manage all emails processed by your n8n automation workflow
        </p>
      </div>

      <DataTable
        data={data?.data || []}
        columns={columns}
        isLoading={isLoading}
        error={error}
        toolbar={() => renderFilterToolbar()}
        pagination={{
          pageIndex: paginationState.pageIndex,
          pageSize: paginationState.pageSize,
          totalCount: paginationState.totalCount,
        }}
        onPaginationChange={handlePaginationChange}
        manualPagination={true}
      />
    </div>
  );
}
