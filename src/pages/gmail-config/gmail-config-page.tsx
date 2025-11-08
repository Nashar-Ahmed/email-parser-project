import { useState, useEffect } from 'react';
import { Play, Square, CheckCircle2, XCircle, Activity } from 'lucide-react';
import { Button } from 'components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from 'components/ui/card';
import { Badge } from 'components/ui/badge';
import { Label } from 'components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'components/ui/select';
import {
  useGetAIPrompts,
  useCreateAIPrompt,
  useDeleteAIPrompt,
  useGetConnectedAccounts,
} from 'features/gmail-config';
import { AIPromptInput } from 'features/gmail-config/components/ai-prompt-input/ai-prompt-input';
import { AIPrompt } from 'features/gmail-config';
import { useToast } from 'hooks/use-toast';
import { GoogleSSOButton } from 'components/blocks/google-sso-button';
import { useSearchParams } from 'react-router-dom';
import { revokeGoogleAuth, startWorkflow, stopWorkflow, getWorkflowStatus } from 'features/gmail-config/services/gmail-config.service';

export function GmailConfigPage() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [aiPrompt, setAiPrompt] = useState('');
  const [showGoogleSSO, setShowGoogleSSO] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Selection state
  const [selectedAccountEmail, setSelectedAccountEmail] = useState<string>('');
  const [selectedPromptId, setSelectedPromptId] = useState<string>('');
  
  // Workflow status
  const [workflowStatus, setWorkflowStatus] = useState<any>(null);

  // Fetch connected accounts with React Query
  const { 
    data: connectedAccounts = [], 
    isLoading: isLoadingAccounts,
    refetch: refetchAccounts 
  } = useGetConnectedAccounts();

  // Only fetch prompts if there are connected accounts
  const { 
    data: savedPrompts = [], 
    isLoading: promptsLoading 
  } = useGetAIPrompts(connectedAccounts.length > 0);
  
  const { mutateAsync: createPrompt } = useCreateAIPrompt();
  const { mutateAsync: deletePrompt } = useDeleteAIPrompt();
  
  // Auto-select first account if available and none selected
  useEffect(() => {
    if (connectedAccounts.length > 0 && !selectedAccountEmail) {
      setSelectedAccountEmail(connectedAccounts[0].email);
    }
  }, [connectedAccounts, selectedAccountEmail]);
  
  // Fetch workflow status when account is selected
  useEffect(() => {
    if (selectedAccountEmail) {
      fetchWorkflowStatus(selectedAccountEmail);
    }
  }, [selectedAccountEmail]);

  // Check for OAuth callback success/error
  useEffect(() => {
    const success = searchParams.get('success');
    const error = searchParams.get('error');

    if (success === 'true') {
      toast({
        variant: 'success',
        title: 'Authentication Successful',
        description: 'Gmail account connected successfully',
      });
      refetchAccounts();
      // Clear the search params
      setSearchParams({});
    } else if (error) {
      toast({
        variant: 'destructive',
        title: 'Authentication Failed',
        description: decodeURIComponent(error),
      });
      // Clear the search params
      setSearchParams({});
    }
  }, [searchParams, setSearchParams, toast, refetchAccounts]);

  const handleSavePrompt = async (prompt: string, description?: string) => {
    try {
      await createPrompt({ prompt, description });
      toast({
        variant: 'success',
        title: 'Prompt Saved',
        description: 'AI prompt saved successfully',
      });
    } catch (error) {
      // Error handled by hook
    }
  };

  const handleSelectPrompt = (prompt: AIPrompt) => {
    setAiPrompt(prompt.prompt);
    setSelectedPromptId(prompt.itemId || '');
  };

  const handleDeletePrompt = async (promptId: string) => {
    try {
      await deletePrompt(promptId);
      // Clear selection if deleted prompt was selected
      if (selectedPromptId === promptId) {
        setSelectedPromptId('');
        setAiPrompt('');
      }
    } catch (error) {
      // Error handled by hook
    }
  };
  
  const fetchWorkflowStatus = async (email: string) => {
    try {
      const result = await getWorkflowStatus(email);
      if (result.success) {
        setWorkflowStatus(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch workflow status:', error);
    }
  };

  const handleRunAutomation = async () => {
    if (!selectedAccountEmail) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please select a Gmail account',
      });
      return;
    }

    if (!selectedPromptId) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please select an AI prompt',
      });
      return;
    }

    setIsProcessing(true);
    try {
      const result = await startWorkflow(selectedAccountEmail, selectedPromptId);
      
      if (result.success) {
        // Check if workflow was activated
        if (result.data?.activated === false) {
          toast({
            variant: 'default',
            title: 'Workflow Created',
            description: (
              <div className="space-y-2">
                <p>Workflow created successfully!</p>
                <p className="text-xs">Please activate it manually in n8n:</p>
                <a 
                  href={result.data.activationUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs underline"
                >
                  Open in n8n →
                </a>
              </div>
            ) as any,
            duration: 10000,
          });
        } else {
          toast({
            variant: 'success',
            title: 'Automation Started',
            description: `Email processing workflow is now active for ${selectedAccountEmail}`,
          });
        }
        
        // Refresh workflow status
        await fetchWorkflowStatus(selectedAccountEmail);
      } else {
        throw new Error(result.message || 'Failed to start workflow');
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Automation Failed',
        description: error instanceof Error ? error.message : 'Failed to start automation',
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleStopAutomation = async () => {
    if (!selectedAccountEmail) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please select a Gmail account',
      });
      return;
    }

    setIsProcessing(true);
    try {
      const result = await stopWorkflow(selectedAccountEmail);
      
      if (result.success) {
        toast({
          variant: 'success',
          title: 'Automation Stopped',
          description: `Email processing workflow has been stopped for ${selectedAccountEmail}`,
        });
        
        // Refresh workflow status
        await fetchWorkflowStatus(selectedAccountEmail);
      } else {
        throw new Error(result.message || 'Failed to stop workflow');
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Stop Failed',
        description: error instanceof Error ? error.message : 'Failed to stop automation',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGoogleAuthSuccess = (data: { email: string; scopes?: string[]; isActive?: boolean }) => {
    toast({
      variant: 'success',
      title: 'Authentication Successful',
      description: `Gmail account ${data.email} connected successfully`,
    });
    refetchAccounts();
    setShowGoogleSSO(false);
  };

  const handleGoogleAuthError = (error: string) => {
    toast({
      variant: 'destructive',
      title: 'Authentication Failed',
      description: error,
    });
  };

  const handleDisconnectAccount = async (email: string) => {
    try {
      const result = await revokeGoogleAuth(email);
      if (result.success) {
        toast({
          variant: 'success',
          title: 'Account Disconnected',
          description: `Gmail account ${email} has been disconnected`,
        });
        refetchAccounts();
      } else {
        throw new Error('Failed to disconnect account');
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Disconnection Failed',
        description: error instanceof Error ? error.message : 'Failed to disconnect account',
      });
    }
  };

  return (
    <div className="flex flex-col h-full w-full gap-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Gmail Configuration</h2>
        <p className="text-sm text-medium-emphasis mt-1">
          Configure Gmail for n8n automation
        </p>
      </div>

      {/* Connected Google Accounts Section */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Connected Gmail Accounts</CardTitle>
              <CardDescription>
                Manage your connected Google accounts for Gmail automation
              </CardDescription>
            </div>
            {!showGoogleSSO && (
              <Button variant="outline" onClick={() => setShowGoogleSSO(true)} size="sm">
                <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Connect New Account
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {showGoogleSSO && (
            <div className="mb-6 p-4 border rounded-lg bg-muted/30">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-medium">Add New Account</h4>
                <Button variant="ghost" size="sm" onClick={() => setShowGoogleSSO(false)}>
                  Cancel
                </Button>
              </div>
              <GoogleSSOButton
                onSuccess={handleGoogleAuthSuccess}
                onError={handleGoogleAuthError}
              />
            </div>
          )}

          {isLoadingAccounts ? (
            <div className="text-center py-8 text-medium-emphasis">Loading connected accounts...</div>
          ) : connectedAccounts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-medium-emphasis mb-4">No Gmail accounts connected yet</p>
              {!showGoogleSSO && (
                <Button onClick={() => setShowGoogleSSO(true)}>
                  <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Connect Your First Gmail Account
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {connectedAccounts.map((account) => (
                <div
                  key={account.email}
                  className="flex items-center justify-between p-4 border rounded-lg bg-card"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                    <div>
                      <p className="font-medium">{account.email}</p>
                      <p className="text-xs text-medium-emphasis">
                        {account.createdAt
                          ? `Connected ${new Date(account.createdAt).toLocaleDateString()}`
                          : 'Connected'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={account.isActive ? 'default' : 'secondary'}>
                      {account.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDisconnectAccount(account.email)}
                    >
                      <XCircle className="h-4 w-4 mr-1" />
                      Disconnect
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Prompt Section */}
      <Card>
        <CardHeader>
          <CardTitle>AI Prompt Configuration</CardTitle>
          <CardDescription>Configure AI instructions for email processing</CardDescription>
        </CardHeader>
        <CardContent>
          <AIPromptInput
            value={aiPrompt}
            savedPrompts={savedPrompts}
            onSave={handleSavePrompt}
            onSelectPrompt={handleSelectPrompt}
            onDelete={handleDeletePrompt}
            isLoading={promptsLoading}
          />
        </CardContent>
      </Card>

      {/* Run Automation Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Run Automation</CardTitle>
              <CardDescription>
                Select Gmail account and AI prompt to start processing emails
              </CardDescription>
            </div>
            {workflowStatus?.hasWorkflow && (
              <Badge variant={workflowStatus.active ? 'default' : 'secondary'} className="flex items-center gap-1">
                <Activity className="h-3 w-3" />
                {workflowStatus.active ? 'Active' : 'Inactive'}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Gmail Account Selector */}
          <div className="space-y-2">
            <Label htmlFor="gmail-account">Select Gmail Account</Label>
            <Select 
              value={selectedAccountEmail} 
              onValueChange={setSelectedAccountEmail}
              disabled={isLoadingAccounts || connectedAccounts.length === 0}
            >
              <SelectTrigger id="gmail-account">
                <SelectValue placeholder="Select a Gmail account" />
              </SelectTrigger>
              <SelectContent>
                {connectedAccounts.map((account) => (
                  <SelectItem key={account.email} value={account.email}>
                    <div className="flex items-center gap-2">
                      <span>{account.email}</span>
                      {account.isActive && (
                        <Badge variant="outline" className="text-xs">Active</Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {connectedAccounts.length === 0 && (
              <p className="text-xs text-medium-emphasis">
                No Gmail accounts connected. Please connect an account first.
              </p>
            )}
          </div>

          {/* AI Prompt Selector */}
          <div className="space-y-2">
            <Label htmlFor="ai-prompt">Select AI Prompt</Label>
            <Select 
              value={selectedPromptId} 
              onValueChange={setSelectedPromptId}
              disabled={promptsLoading || savedPrompts.length === 0}
            >
              <SelectTrigger id="ai-prompt">
                <SelectValue placeholder="Select an AI prompt" />
              </SelectTrigger>
              <SelectContent>
                {savedPrompts.map((prompt) => (
                  <SelectItem key={prompt.itemId} value={prompt.itemId || ''}>
                    <div className="flex items-center gap-2">
                      <span>{prompt.description || 'Untitled Prompt'}</span>
                      {prompt.isDefault && (
                        <Badge variant="secondary" className="text-xs">Default</Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {savedPrompts.length === 0 && (
              <p className="text-xs text-medium-emphasis">
                No AI prompts saved. Please create a prompt in the section above.
              </p>
            )}
          </div>

          {/* Workflow Status Info */}
          {workflowStatus?.hasWorkflow && (
            <div className="p-4 bg-muted/30 rounded-lg space-y-2">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                <span className="font-medium text-sm">Workflow Status</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-medium-emphasis">Status:</span>{' '}
                  <span className={workflowStatus.active ? 'text-green-600' : 'text-gray-600'}>
                    {workflowStatus.active ? 'Running' : 'Stopped'}
                  </span>
                </div>
                <div>
                  <span className="text-medium-emphasis">Email:</span>{' '}
                  <span>{workflowStatus.email}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-medium-emphasis">Workflow ID:</span>{' '}
                  <span className="font-mono">{workflowStatus.workflowId}</span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <Button
              onClick={handleRunAutomation}
              disabled={
                !selectedAccountEmail || 
                !selectedPromptId || 
                isProcessing || 
                (workflowStatus?.hasWorkflow && workflowStatus?.active)
              }
              size="lg"
              className="flex-1"
            >
              <Play className="h-4 w-4 mr-2" />
              {isProcessing ? 'Starting...' : workflowStatus?.hasWorkflow && workflowStatus?.active ? 'Already Running' : 'Start Automation'}
            </Button>
            
            {workflowStatus?.hasWorkflow && (
              <Button
                onClick={handleStopAutomation}
                disabled={isProcessing || !workflowStatus?.active}
                size="lg"
                variant="destructive"
                className="flex-1"
              >
                <Square className="h-4 w-4 mr-2" />
                {isProcessing ? 'Stopping...' : 'Stop Automation'}
              </Button>
            )}
          </div>

          {/* Helpful Info */}
          <div className="text-xs text-medium-emphasis space-y-1">
            <p>• The workflow will check for new emails every minute</p>
            <p>• Emails will be analyzed using Azure OpenAI GPT-4.1-mini</p>
            <p>• Processed results will be saved to MongoDB</p>
            <p>• View processed emails in the &ldquo;Processed Emails&rdquo; page</p>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
