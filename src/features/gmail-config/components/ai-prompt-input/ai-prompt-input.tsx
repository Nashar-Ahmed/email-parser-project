import { useState } from 'react';
import { Textarea } from 'components/ui/textarea';
import { Label } from 'components/ui/label';
import { Button } from 'components/ui/button';
import { Save, Plus, Trash2, Check } from 'lucide-react';
import { Input } from 'components/ui/input';
import { Badge } from 'components/ui/badge';
import { AIPrompt } from '../../types/gmail-config.types';

interface AIPromptInputProps {
  value?: string;
  savedPrompts?: AIPrompt[];
  onSave?: (prompt: string, description?: string) => void | Promise<void>;
  onSelectPrompt?: (prompt: AIPrompt) => void;
  onDelete?: (promptId: string) => void | Promise<void>;
  isLoading?: boolean;
  placeholder?: string;
}

export function AIPromptInput({
  value: initialValue = '',
  savedPrompts = [],
  onSave,
  onSelectPrompt,
  onDelete,
  isLoading = false,
  placeholder,
}: AIPromptInputProps) {
  const [prompt, setPrompt] = useState(initialValue);
  const [description, setDescription] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null);

  const handleSave = async () => {
    if (prompt.trim() && onSave) {
      await onSave(prompt.trim(), description.trim() || undefined);
      setPrompt('');
      setDescription('');
      setIsCreating(false);
    }
  };

  const handleSelectPrompt = (selectedPrompt: AIPrompt) => {
    setPrompt(selectedPrompt.prompt);
    setSelectedPromptId(selectedPrompt.itemId || null);
    setIsCreating(false);
    if (onSelectPrompt) {
      onSelectPrompt(selectedPrompt);
    }
  };

  const handleDelete = async (e: React.MouseEvent, promptId: string) => {
    e.stopPropagation();
    if (onDelete) {
      await onDelete(promptId);
      if (selectedPromptId === promptId) {
        setPrompt('');
        setSelectedPromptId(null);
      }
    }
  };

  const handleNewPrompt = () => {
    setPrompt('');
    setDescription('');
    setSelectedPromptId(null);
    setIsCreating(true);
  };

  return (
    <div className="space-y-4">
      {/* Saved Prompts List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">Saved AI Prompts</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleNewPrompt}
            disabled={isLoading}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Prompt
          </Button>
        </div>

        {savedPrompts.length === 0 ? (
          <div className="text-center py-6 border rounded-lg bg-muted/30">
            <p className="text-sm text-medium-emphasis mb-3">No saved prompts yet</p>
            <Button
              type="button"
              size="sm"
              onClick={handleNewPrompt}
              disabled={isLoading}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Prompt
            </Button>
          </div>
        ) : (
          <div className="space-y-2 max-h-[300px] overflow-y-auto border rounded-lg p-2">
            {savedPrompts.map((savedPrompt) => (
              <div
                key={savedPrompt.itemId}
                className={`p-3 border rounded-lg cursor-pointer hover:bg-surface transition-colors ${
                  selectedPromptId === savedPrompt.itemId ? 'border-primary bg-primary/5' : ''
                }`}
                onClick={() => handleSelectPrompt(savedPrompt)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {selectedPromptId === savedPrompt.itemId && (
                        <Check className="h-4 w-4 text-primary flex-shrink-0" />
                      )}
                      <div className="font-medium text-sm truncate">
                        {savedPrompt.description || 'Untitled Prompt'}
                      </div>
                      {savedPrompt.isDefault && (
                        <Badge variant="default" className="text-xs">Default</Badge>
                      )}
                    </div>
                    <div className="text-xs text-medium-emphasis mt-1 line-clamp-2">
                      {savedPrompt.prompt}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 flex-shrink-0"
                    onClick={(e) => savedPrompt.itemId && handleDelete(e, savedPrompt.itemId)}
                    disabled={isLoading}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Prompt Form */}
      {isCreating && (
        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          <div className="flex items-center justify-between">
            <Label className="text-base font-semibold">Create New Prompt</Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsCreating(false)}
            >
              Cancel
            </Button>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="prompt-description">Prompt Name/Description</Label>
            <Input
              id="prompt-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Extract Action Items, Categorize Emails, etc."
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ai-prompt">AI Instructions</Label>
            <Textarea
              id="ai-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                placeholder ||
                'Example: Analyze this email and extract key information, respond with action items, or categorize it...'
              }
              className="min-h-[120px]"
              disabled={isLoading}
            />
            <p className="text-xs text-medium-emphasis">
              Enter detailed instructions for the AI on how to process emails.
            </p>
          </div>

          <div className="flex justify-end">
            <Button
              type="button"
              onClick={handleSave}
              disabled={!prompt.trim() || isLoading}
            >
              <Save className="h-4 w-4 mr-2" />
              Save Prompt
            </Button>
          </div>
        </div>
      )}

      {/* Current Active Prompt Display */}
      {selectedPromptId && !isCreating && (
        <div className="p-4 border rounded-lg bg-surface">
          <Label className="text-sm font-medium mb-2 block">Active Prompt</Label>
          <div className="text-sm text-medium-emphasis whitespace-pre-wrap">
            {prompt}
          </div>
        </div>
      )}
    </div>
  );
}

