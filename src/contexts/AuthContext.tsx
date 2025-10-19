import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService, UserResponse, LoginRequest, RegisterRequest, UserRole, handleApiError } from '@/services/api';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  arabicRole?: string;
  isActive: boolean;
  profileImageUrl?: string;
  childId?: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User | null>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<boolean>;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing auth on app start
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const savedToken = localStorage.getItem('authToken');
        const savedUser = localStorage.getItem('user');
        
        if (savedToken && savedUser) {
          setToken(savedToken);
          apiService.setToken(savedToken);
          
          try {
            // Verify token is still valid by fetching current user
            const userResponse = await apiService.getCurrentUser();
            const userData: User = {
              id: userResponse.id,
              name: `${userResponse.firstName || ''} ${userResponse.lastName || ''}`.trim() || 'User',
              email: userResponse.email || '',
              role: userResponse.role || 'Parent',
              arabicRole: userResponse.arabicRole || undefined,
              isActive: userResponse.isActive,
              profileImageUrl: userResponse.profileImageUrl || undefined,
              childId: userResponse.childId || null,
            };
            setUser(userData);
          } catch (error) {
            console.error('Token validation failed:', error);
            // Token is invalid, clear everything
            clearAuth();
          }
        } else {
          // Fallback to demo mode for development
          if (savedUser) {
            try {
              const demoUser = JSON.parse(savedUser);
              setUser(demoUser);
            } catch (error) {
              console.error('Error parsing saved user data:', error);
              localStorage.removeItem('user');
            }
          }
        }
      } catch (error) {
        console.error('Error checking auth:', error);
        clearAuth();
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Helper function to clear authentication
  const clearAuth = () => {
    setUser(null);
    setToken(null);
    apiService.setToken(null);
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  };

  const login = async (email: string, password: string): Promise<User | null> => {
    try {
      setIsLoading(true);
      
      const loginRequest: LoginRequest = {
        email,
        password,
      };
      
      const response = await apiService.login(loginRequest);
      
      if (response.user && response.token) {
        const userData: User = {
          id: response.user.id,
          name: `${response.user.firstName || ''} ${response.user.lastName || ''}`.trim() || 'User',
          email: response.user.email || '',
          role: response.user.role || 'Parent',
          arabicRole: response.user.arabicRole || undefined,
          isActive: response.user.isActive,
          profileImageUrl: response.user.profileImageUrl || undefined,
          childId: response.user.childId || null,
        };
        
        setUser(userData);
        setToken(response.token);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('authToken', response.token);
        return userData;
      }
      
      return null;
    } catch (error) {
      console.error('Login error:', error);
      // For demo purposes, fallback to mock login
      if (email && password) {
        const userData: User = {
          id: '1',
          name: 'Parent User',
          email: email,
          role: 'Parent',
          isActive: true,
        };
        
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        return userData;
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      const [firstName, ...lastNameParts] = name.split(' ');
      const lastName = lastNameParts.join(' ') || null;
      
      const registerRequest: RegisterRequest = {
        firstName: firstName || null,
        lastName,
        email,
        password,
        role: UserRole.Parent, // Default to Parent role
      };
      
      const response = await apiService.register(registerRequest);
      
      if (response.user && response.token) {
        const userData: User = {
          id: response.user.id,
          name: `${response.user.firstName || ''} ${response.user.lastName || ''}`.trim() || 'User',
          email: response.user.email || '',
          role: response.user.role || 'Parent',
          arabicRole: response.user.arabicRole || undefined,
          isActive: response.user.isActive,
          profileImageUrl: response.user.profileImageUrl || undefined,
          childId: response.user.childId || null,
        };
        
        setUser(userData);
        setToken(response.token);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('authToken', response.token);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Registration error:', error);
      // For demo purposes, fallback to mock registration
      if (name && email && password) {
        const userData: User = {
          id: '1',
          name: name,
          email: email,
          role: 'Parent',
          isActive: true,
        };
        
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        return true;
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await apiService.logout();
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearAuth();
    }
  };

  const refreshToken = async (): Promise<boolean> => {
    try {
      if (!token) return false;
      
      const response = await apiService.refreshToken();
      if (response.token) {
        setToken(response.token);
        apiService.setToken(response.token);
        localStorage.setItem('authToken', response.token);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      clearAuth();
      return false;
    }
  };

  // Role-based access control helpers
  const hasRole = (role: string): boolean => {
    return user?.role === role;
  };

  const hasAnyRole = (roles: string[]): boolean => {
    return user ? roles.includes(user.role) : false;
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    login,
    register,
    logout,
    refreshToken,
    hasRole,
    hasAnyRole,
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
