import { ReactNode, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface AuthGuardProps {
  children: ReactNode;
  onUnauthorized?: () => void;
}

const AuthGuard = ({ children, onUnauthorized }: AuthGuardProps) => {
  const { isAuthenticated, token, refreshToken, logout } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const checkTokenExpiration = async () => {
      if (!token || !isAuthenticated) return;

      try {
        // Decode JWT token to check expiration
        const payload = JSON.parse(atob(token.split('.')[1]));
        const currentTime = Date.now() / 1000;
        const expirationTime = payload.exp;

        // If token expires in less than 5 minutes, try to refresh
        if (expirationTime - currentTime < 300) {
          const refreshed = await refreshToken();
          if (!refreshed) {
            toast({
              title: "Session Expired",
              description: "Your session has expired. Please log in again.",
              variant: "destructive",
            });
            await logout();
            onUnauthorized?.();
          }
        }
      } catch (error) {
        console.error('Token validation error:', error);
        // If token is malformed, logout immediately
        await logout();
        onUnauthorized?.();
      }
    };

    // Check token expiration every minute
    const interval = setInterval(checkTokenExpiration, 60000);
    
    // Initial check
    checkTokenExpiration();

    return () => clearInterval(interval);
  }, [token, isAuthenticated, refreshToken, logout, onUnauthorized, toast]);

  return <>{children}</>;
};

export default AuthGuard;
