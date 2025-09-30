import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface RoleGuardProps {
  children: ReactNode;
  requiredRoles: string[];
  fallback?: ReactNode;
  requireAll?: boolean; // If true, user must have ALL roles; if false, user needs ANY role
}

const RoleGuard = ({ 
  children, 
  requiredRoles, 
  fallback = null, 
  requireAll = false 
}: RoleGuardProps) => {
  const { user, hasAnyRole } = useAuth();

  if (!user) {
    return <>{fallback}</>;
  }

  const hasAccess = requireAll 
    ? requiredRoles.every(role => user.role === role)
    : hasAnyRole(requiredRoles);

  return hasAccess ? <>{children}</> : <>{fallback}</>;
};

export default RoleGuard;
