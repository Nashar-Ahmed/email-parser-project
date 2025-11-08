import { useState } from 'react';
import { Button } from 'components/ui/button';
import { Loader2 } from 'lucide-react';

interface GoogleSSOButtonProps {
  onSuccess?: (data: { email: string; scopes?: string[]; isActive?: boolean }) => void;
  onError?: (error: string) => void;
  disabled?: boolean;
}

export function GoogleSSOButton({ onSuccess, onError, disabled }: GoogleSSOButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      
      // Get the auth URL from backend
      const response = await fetch('http://localhost:5000/api/auth/google', {
        method: 'GET',
      });
      
      const data = await response.json();
      
      if (!data.success || !data.authUrl) {
        throw new Error(data.message || 'Failed to get authorization URL');
      }

      // Open OAuth popup
      const width = 600;
      const height = 700;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2.5;
      
      const popup = window.open(
        data.authUrl,
        'Google Sign In',
        `width=${width},height=${height},left=${left},top=${top}`
      );

      // Listen for OAuth callback
      const checkPopup = setInterval(() => {
        if (!popup || popup.closed) {
          clearInterval(checkPopup);
          setIsLoading(false);
        }
      }, 1000);

      // Listen for message from callback handler
      const handleMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        
        if (event.data.type === 'GOOGLE_AUTH_SUCCESS') {
          clearInterval(checkPopup);
          setIsLoading(false);
          window.removeEventListener('message', handleMessage);
          
          if (onSuccess && event.data.data) {
            onSuccess(event.data.data);
          }
        } else if (event.data.type === 'GOOGLE_AUTH_ERROR') {
          clearInterval(checkPopup);
          setIsLoading(false);
          window.removeEventListener('message', handleMessage);
          
          if (onError) {
            onError(event.data.error || 'Authentication failed');
          }
        }
      };

      window.addEventListener('message', handleMessage);
    } catch (error) {
      setIsLoading(false);
      if (onError) {
        onError(error instanceof Error ? error.message : 'An error occurred');
      }
    }
  };

  return (
    <Button
      onClick={handleGoogleSignIn}
      disabled={disabled || isLoading}
      variant="outline"
      className="w-full"
    >
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Connecting...
        </>
      ) : (
        <>
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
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
          Sign in with Google
        </>
      )}
    </Button>
  );
}

