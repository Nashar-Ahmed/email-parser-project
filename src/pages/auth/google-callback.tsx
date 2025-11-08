import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

export function GoogleCallbackPage() {
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // Prevent duplicate processing
    if (isProcessing) {
      console.log('⚠️  Already processing OAuth callback, skipping duplicate');
      return;
    }

    const handleCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const error = urlParams.get('error');

      // Mark as processing to prevent duplicate useEffect runs
      if (code) {
        setIsProcessing(true);
      }

      if (error) {
        // Send error to parent window
        if (window.opener) {
          window.opener.postMessage(
            {
              type: 'GOOGLE_AUTH_ERROR',
              error: error,
            },
            window.location.origin
          );
          window.close();
        } else {
          navigate('/gmail-config?error=' + encodeURIComponent(error));
        }
        return;
      }

      if (!code) {
        if (window.opener) {
          window.opener.postMessage(
            {
              type: 'GOOGLE_AUTH_ERROR',
              error: 'No authorization code received',
            },
            window.location.origin
          );
          window.close();
        } else {
          navigate('/gmail-config?error=no_code');
        }
        return;
      }

      try {
        // Exchange code for tokens
        const response = await fetch(
          `http://localhost:5000/api/auth/google/callback?code=${code}`,
          {
            method: 'GET',
          }
        );

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.message || 'Authentication failed');
        }

        // Send success to parent window
        if (window.opener) {
          window.opener.postMessage(
            {
              type: 'GOOGLE_AUTH_SUCCESS',
              data: data.data,
            },
            window.location.origin
          );
          window.close();
        } else {
          navigate('/gmail-config?success=true');
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        
        // Parse error response for better user-friendly messages
        let userFriendlyMessage = errorMessage;
        
        if (errorMessage.includes('expired or already used')) {
          userFriendlyMessage = 'Your authorization expired. Please try connecting again.';
        } else if (errorMessage.includes('DUPLICATE_CODE') || errorMessage.includes('already been processed')) {
          userFriendlyMessage = 'This authorization was already processed. Please start a new connection.';
        } else if (errorMessage.includes('INVALID_GRANT')) {
          userFriendlyMessage = 'Authorization code is invalid. Please try connecting again with a fresh authorization.';
        } else if (errorMessage.includes('invalid_grant')) {
          userFriendlyMessage = 'Google authorization failed. Please close this window and try connecting again.';
        }
        
        console.error('❌ OAuth error:', errorMessage);
        console.log('📝 User-friendly message:', userFriendlyMessage);
        
        if (window.opener) {
          window.opener.postMessage(
            {
              type: 'GOOGLE_AUTH_ERROR',
              error: userFriendlyMessage,
            },
            window.location.origin
          );
          window.close();
        } else {
          navigate('/gmail-config?error=' + encodeURIComponent(userFriendlyMessage));
        }
      }
    };

    handleCallback();
  }, [navigate, isProcessing]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="mt-4 text-lg">Processing authentication...</p>
    </div>
  );
}

