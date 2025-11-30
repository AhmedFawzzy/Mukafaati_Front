// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5062',
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
};

// Example configurations for different environments
export const API_ENDPOINTS = {
  // Auth endpoints
  LOGIN: '/api/Auth/login',
  REGISTER: '/api/Auth/register',
  LOGOUT: '/api/Auth/logout',
  ME: '/api/Auth/me',
  REFRESH_TOKEN: '/api/Auth/refresh-token',

  // Children endpoints
  CHILDREN: '/api/Children',
  CHILD_BY_ID: (id: string) => `/api/Children/${id}`,

  // Future endpoints (when implemented)
  TASKS: '/api/Tasks',
  PENDING_APPROVAL: '/api/Tasks/pending-approval',
  REWARDS: '/api/Rewards',
  WALLET: '/api/Wallet',
  USERS: '/api/Users',
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;
