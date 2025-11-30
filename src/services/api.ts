// API Configuration and Base Service
import type { NotificationDto } from '@/types/notification';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5062';

// Helper function to get auth headers
const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('authToken');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// Types based on API schema
export interface AuthResponse {
  token: string | null;
  user: UserResponse;
}

export interface AuthResponseWrapper {
  isSuccess: boolean;
  message: string;
  arabicMessage: string;
  data: AuthResponse;
}

export interface UserResponse {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  role: string | null;
  arabicRole: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  profileImageUrl: string | null;
  childId: string | null;
}

export interface LoginRequest {
  email: string | null;
  password: string | null;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface CreateFamilyDto {
  name: string | null;
  arabicName: string | null;
  description: string | null;
  arabicDescription: string | null;
}

export interface CreateInvitationDto {
  invitedEmail: string | null;
  invitedRole: number; // FamilyRole enum: 1, 2, 3, 4
  relationshipType: number; // RelationType enum
  message: string | null;
  expirationDays: number;
}

export interface FamilyDto {
  id: string;
  name: string | null;
  arabicName: string | null;
  description: string | null;
  arabicDescription: string | null;
  createdAt: string;
  updatedAt: string | null;
  ownerId: string;
  ownerName: string | null;
}

export interface FamilyDtoApiResponse {
  isSuccess: boolean;
  message: string;
  data?: FamilyDto;
}

export interface CreateChildDto {
  firstName: string | null;
  lastName: string | null;
  dateOfBirth: string; // ISO date-time
  gender: Gender;
  schoolInfo: SchoolInfo;
  dailySchedule: DailySchedule;
  watcherId: string | null;
  reviewerId: string | null;
}

export interface ChildDto {
  id: string;
  createdAt: string;
  updatedAt: string | null;
  firstName: string | null;
  lastName: string | null;
  dateOfBirth: string;
  gender: Gender;
  age: number;
  profileImageUrl: string | null;
  schoolInfo: SchoolInfo | null;
  dailySchedule: DailySchedule | null;
  wallet: Wallet;
  isActive: boolean;
  lastActiveAt: string | null;
  parentId: string;
  watcherId: string | null;
  reviewerId: string | null;
  parentName: string | null;
  watcherName: string | null;
  reviewerName: string | null;
}

export interface ChildListDto {
  id: string;
  firstName: string | null;
  fullName: string | null;
  age: number;
  profileImageUrl: string | null;
  isActive: boolean;
  lastActiveAt: string | null;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  progressPercentage: number;
  createdAt: string;
  email: string | null;
}

export interface SchoolInfo {
  schoolName: string | null;
  educationType: EducationType;
  grade: string | null;
  className: string | null;
}

export interface DailySchedule {
  wakeUpTime: string; // time format
  sleepTime: string; // time format
  schoolStartTime: string | null;
  schoolEndTime: string | null;
  studyTime: string | null;
  playTime: string | null;
}

export interface Wallet {
  balance: number;
  totalEarned: number;
  totalSpent: number;
  totalPenalties: number;
}

export enum Gender {
  Male = 1,
  Female = 2
}

export enum EducationType {
  PublicSchool = 1,
  PrivateSchool = 2,
  Homeschool = 3,
  OnlineSchool = 4,
  Other = 5
}

export enum UserRole {
  Parent = 1,
  Child = 2,
  Watcher = 3,
  Reviewer = 4,
  Admin = 5
}

export enum TaskPriority {
  Normal = 0,
  High = 1,
  Urgent = 2
}

export enum TaskStatus {
  Pending = 0,
  InProgress = 1,
  Completed = 2,
  Approved = 3,
  Rejected = 4,
  Overdue = 5,
  Cancelled = 6
}

export enum RecurrencePattern {
  None = 1,
  Daily = 2,
  Weekly = 3,
  Monthly = 4,
  Yearly = 5,
  Custom = 6
}

// Task-related interfaces
export interface CreateTaskDto {
  assignedToUserId: string;
  title?: string | null;
  description?: string | null;
  instructions?: string | null;
  rewardPoints: number;
  penaltyPoints: number;
  estimatedDurationMinutes?: number | null;
  dueDate?: string | null; // ISO date-time
  priority: TaskPriority;
  requiresApproval: boolean;
  requiresFileUpload: boolean;
  allowedFileTypes?: FileType[] | null;
  useHijriCalendar: boolean;
  templateId?: string | null;
  customTitle?: string | null;
  categoryId?: string | null;
  reviewerUserId?: string | null;
  recurrencePattern?: RecurrencePattern | null;
}

export interface CreateTaskFromTemplateDto {
  assignedToUserId: string;
  customTitle?: string | null;
  dueDate?: string | null; // ISO date-time
  useHijriCalendar: boolean;
  reviewerUserId?: string | null;
  recurrencePattern?: RecurrencePattern | null;
}

export interface TaskDto {
  id: string;
  createdAt: string;
  updatedAt?: string | null;
  assignedToUserId: string;
  assignedByUserId: string;
  title?: string | null;
  description?: string | null;
  instructions?: string | null;
  rewardPoints: number;
  penaltyPoints: number;
  estimatedDurationMinutes?: number | null;
  dueDate?: string | null;
  requiresApproval: boolean;
  requiresFileUpload: boolean;
  allowedFileTypes?: FileType[] | null;
  recurrencePattern: RecurrencePattern;
  recurrenceEndDate?: string | null;
  recurrenceConfig?: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  useHijriCalendar: boolean;
  completedAt?: string | null;
  approvedAt?: string | null;
  approvedByUserId?: string | null;
  originalTemplateId?: string | null;
  assignedToName?: string | null;
  assignedByName?: string | null;
  approvedByName?: string | null;
  templateName?: string | null;
  submissions?: TaskSubmissionDto[] | null;
  approvals?: TaskApprovalDto[] | null;
}

export interface TaskListDto {
  id: string;
  createdAt: string;
  updatedAt?: string | null;
  assignedToUserId: string;
  title?: string | null;
  arabicTitle?: string | null;
  description?: string | null;
  rewardPoints: number;
  penaltyPoints: number;
  estimatedDurationMinutes?: number | null;
  dueDate?: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  requiresApproval: boolean;
  requiresFileUpload: boolean;
  allowedFileTypes?: FileType[] | null;
  completedAt?: string | null;
  approvedAt?: string | null;
  assignedToName?: string | null;
  assignedByName?: string | null;
  reviewerUserName?: string | null;
  templateName?: string | null;
  isOverdue: boolean;
  submissions?: TaskSubmissionDto[] | null;
}

export interface TaskSubmissionDto {
  id: string;
  createdAt: string;
  updatedAt?: string | null;
  taskId: string;
  submittedByUserId: string;
  submissionText?: string | null;
  audioUrl?: string | null;
  audioSize?: number | null;
  imageUrl?: string | null;
  imageSize?: number | null;
  submittedAt: string;
  submittedByName?: string | null;
}

export interface CreateTaskSubmissionDto {
  taskId: string;
  submissionText?: string | null;
  audioUrl?: string | null;
  audioSize?: number | null;
  imageUrl?: string | null;
  imageSize?: number | null;
}

export enum FileType {
  Audio = 1,
  Image = 2,
  Document = 3
}

export interface TaskApprovalDto {
  id: string;
  taskId: string;
  approvedAt: string;
  approvedByUserId: string;
  status: ApprovalStatus;
  comments?: string | null;
}

export enum ApprovalStatus {
  Approved = 1,
  Rejected = 2,
  NeedsRevision = 3
}

// Dashboard landing DTOs
export interface ChildOverviewDto {
  id: string;
  name?: string | null;
  age: number;
  points: number;
  completedTasks: number;
  avatar?: string | null;
}

export interface ActivityItemDto {
  createdAt: string; // ISO date-time
  childName?: string | null;
  description?: string | null;
  pointsChange?: number | null;
}

export interface PendingApprovalDto {
  taskId: string;
  title?: string | null;
  childName?: string | null;
  submittedAt: string; // ISO date-time
  rewardPoints: number;
}

export interface LandingPageDto {
  children?: ChildOverviewDto[] | null;
  recentActivities?: ActivityItemDto[] | null;
  pendingApprovals?: PendingApprovalDto[] | null;
}

export interface CreateTaskApprovalDto {
  taskId: string;
  status: ApprovalStatus;
  comments?: string | null;
}

// Task Template Interfaces
export interface CreateTaskTemplateDto {
  categoryId: string;
  name?: string | null;
  description?: string | null;
  instructions?: string | null;
  estimatedDurationMinutes?: number | null;
  defaultRewardPoints: number;
  defaultPenaltyPoints: number;
  requiresApproval: boolean;
  requiresFileUpload: boolean;
  allowedFileTypes?: FileType[] | null;
  defaultPriority: TaskPriority;
}

export interface TaskTemplateDto {
  id: string;
  createdAt: string;
  updatedAt?: string | null;
  categoryId: string;
  name?: string | null;
  arabicName?: string | null;
  description?: string | null;
  arabicDescription?: string | null;
  instructions?: string | null;
  arabicInstructions?: string | null;
  estimatedDurationMinutes?: number | null;
  defaultRewardPoints: number;
  defaultPenaltyPoints: number;
  requiresApproval: boolean;
  requiresFileUpload: boolean;
  allowedFileTypes?: FileType[] | null;
  defaultPriority: TaskPriority;
  isSystemTemplate: boolean;
  createdByUserId?: string | null;
  isActive: boolean;
  categoryName?: string | null;
  createdByName?: string | null;
}

export interface TaskTemplateListDto {
  id: string;
  createdAt: string;
  updatedAt?: string | null;
  categoryId: string;
  name?: string | null;
  arabicName?: string | null;
  description?: string | null;
  arabicDescription?: string | null;
  instructions?: string | null;
  arabicInstructions?: string | null;
  estimatedDurationMinutes?: number | null;
  defaultRewardPoints: number;
  defaultPenaltyPoints: number;
  requiresApproval: boolean;
  requiresFileUpload: boolean;
  defaultPriority: TaskPriority;
  isSystemTemplate: boolean;
  isActive: boolean;
  categoryName?: string | null;
  categoryIcon?: string | null;
  categoryColor?: string | null;
  createdByName?: string | null;
}

// Task Category Interfaces
export interface CreateTaskCategoryDto {
  name?: string | null;
  description?: string | null;
  icon?: string | null;
  color?: string | null;
  isDefault: boolean;
}

export interface TaskCategoryDto {
  id: string;
  createdAt: string;
  updatedAt?: string | null;
  name?: string | null;
  arabicName?: string | null;
  description?: string | null;
  arabicDescription?: string | null;
  icon?: string | null;
  color?: string | null;
  isDefault: boolean;
  templateCount: number;
}

export interface TaskCategoryListDto {
  id: string;
  createdAt: string;
  updatedAt?: string | null;
  name?: string | null;
  description?: string | null;
  icon?: string | null;
  color?: string | null;
  isDefault: boolean;
  templateCount: number;
  isActive: boolean;
}

export interface UpdateTaskCategoryDto {
  name?: string | null;
  description?: string | null;
  icon?: string | null;
  color?: string | null;
}

export interface ProblemDetails {
  type: string | null;
  title: string | null;
  status: number | null;
  detail: string | null;
  instance: string | null;
}

// User Profile Interfaces
export interface Address {
  street?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  postalCode?: string | null;
}

export interface UserDto {
  id: string;
  createdAt: string;
  updatedAt?: string | null;
  firstName?: string | null;
  arabicFirstName?: string | null;
  lastName?: string | null;
  arabicLastName?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  role: UserRole;
  isActive: boolean;
  lastLoginAt?: string | null;
  profileImageUrl?: string | null;
  address?: Address | null;
  childId?: string | null;
  roleNames?: string[] | null;
}

export interface UpdateUserDto {
  firstName?: string | null;
  arabicFirstName?: string | null;
  lastName?: string | null;
  arabicLastName?: string | null;
  phoneNumber?: string | null;
  profileImageUrl?: string | null;
  address?: Address | null;
}

// API Service Class
class ApiService {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('authToken');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const errorData: ProblemDetails = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      // Handle empty responses (like logout)
      if (response.status === 200 && response.headers.get('content-length') === '0') {
        return {} as T;
      }

      const result = await response.json();

      // Handle new response format {isSuccess, message, data}
      if (result && typeof result === 'object' && 'isSuccess' in result) {
        if (result.isSuccess && result.data !== undefined) {
          return result.data;
        } else {
          throw new Error(result.message || 'API request failed');
        }
      }

      // Fallback to direct response for backward compatibility
      return result;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Auth endpoints
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await this.request<AuthResponse>('/api/Auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });

      console.log('Login API response:', response);

      if (response.token) {
        this.token = response.token;
        localStorage.setItem('authToken', response.token);
      }

      return response;
    } catch (error) {
      console.error('Login API error:', error);
      throw error;
    }
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/api/Auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (response.token) {
      this.token = response.token;
      localStorage.setItem('authToken', response.token);
    }

    return response;
  }

  async logout(): Promise<void> {
    await this.request('/api/Auth/logout', {
      method: 'POST',
    });

    this.token = null;
    localStorage.removeItem('authToken');
  }

  async getCurrentUser(): Promise<UserResponse> {
    return this.request<UserResponse>('/api/Auth/me');
  }

  async refreshToken(): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/api/Auth/refresh-token', {
      method: 'POST',
    });

    if (response.token) {
      this.token = response.token;
      localStorage.setItem('authToken', response.token);
    }

    return response;
  }

  // Family endpoints
  async createFamily(familyData: CreateFamilyDto): Promise<FamilyDto> {
    return this.request<FamilyDto>('/api/families', {
      method: 'POST',
      body: JSON.stringify(familyData),
    });
  }

  async getFamilyTree(): Promise<{ owner: { id: string; name: string; image: string | null }; members: Array<{ id: string; name: string; image: string | null; relationToOwner: string; relationTypeToOwner: number; children: Array<{ id: string; name: string; image: string | null; isMember: boolean }> }> }> {
    // This endpoint returns wrapped response {isSuccess, message, data}
    // So we need to handle it manually instead of using request() which extracts data
    const url = `${this.baseURL}/api/families/tree/centered`;

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = new Error(errorData.message || `HTTP error! status: ${response.status}`);
      // Add status code to error for better error handling
      (error as any).status = response.status;
      throw error;
    }

    const result = await response.json();

    if (result.isSuccess && result.data) {
      return result.data;
    } else {
      throw new Error(result.message || 'Failed to fetch family tree');
    }
  }

  async inviteFamilyMember(invitationData: CreateInvitationDto): Promise<void> {
    console.log('inviteFamilyMember called with:', invitationData);
    console.log('Base URL:', this.baseURL);
    console.log('Token:', this.token ? 'Present' : 'Missing');

    const url = `${this.baseURL}/api/families/invitations`;
    console.log('Request URL:', url);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
      body: JSON.stringify(invitationData),
    });

    console.log('Response status:', response.status);
    console.log('Response ok:', response.ok);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Error response:', errorData);
      const error = new Error(errorData.message || `HTTP error! status: ${response.status}`);
      (error as any).status = response.status;
      throw error;
    }

    const result = await response.json();
    console.log('Response result:', result);

    // Handle wrapped response format {isSuccess, message, data}
    if (result && typeof result === 'object' && 'isSuccess' in result) {
      if (!result.isSuccess) {
        throw new Error(result.message || 'Failed to send invitation');
      }
      // If successful, return void
      return;
    }

    // If not wrapped, assume success
    return;
  }

  // Children endpoints
  async createChild(childData: CreateChildDto, parentId: string, profileImage?: File, password?: string): Promise<ChildDto> {
    // API always expects multipart/form-data format
    const formData = new FormData();

    // Add all form fields according to API specification
    if (childData.firstName) formData.append('FirstName', childData.firstName);
    if (childData.lastName) formData.append('LastName', childData.lastName);
    if (password) formData.append('Password', password);
    formData.append('DateOfBirth', childData.dateOfBirth);
    formData.append('Gender', childData.gender.toString());

    // School info
    if (childData.schoolInfo.schoolName) formData.append('SchoolInfo.SchoolName', childData.schoolInfo.schoolName);
    formData.append('SchoolInfo.EducationType', childData.schoolInfo.educationType.toString());
    if (childData.schoolInfo.grade) formData.append('SchoolInfo.Grade', childData.schoolInfo.grade);
    if (childData.schoolInfo.className) formData.append('SchoolInfo.ClassName', childData.schoolInfo.className);

    // Daily schedule
    formData.append('DailySchedule.WakeUpTime', childData.dailySchedule.wakeUpTime);
    formData.append('DailySchedule.SleepTime', childData.dailySchedule.sleepTime);
    if (childData.dailySchedule.schoolStartTime) formData.append('DailySchedule.SchoolStartTime', childData.dailySchedule.schoolStartTime);
    if (childData.dailySchedule.schoolEndTime) formData.append('DailySchedule.SchoolEndTime', childData.dailySchedule.schoolEndTime);
    if (childData.dailySchedule.studyTime) formData.append('DailySchedule.StudyTime', childData.dailySchedule.studyTime);
    if (childData.dailySchedule.playTime) formData.append('DailySchedule.PlayTime', childData.dailySchedule.playTime);

    // Optional fields
    if (childData.watcherId) formData.append('WatcherId', childData.watcherId);
    if (childData.reviewerId) formData.append('ReviewerId', childData.reviewerId);

    // Profile image
    if (profileImage) {
      formData.append('ProfileImage', profileImage);
    }

    const url = `${this.baseURL}/api/Children?parentId=${parentId}`;

    const config: RequestInit = {
      method: 'POST',
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        // Don't set Content-Type for FormData, let browser set it with boundary
      },
      body: formData,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        errorData.message || errorData.detail || errorData.title || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        errorData
      );
    }

    const result = await response.json();

    // Handle wrapped response format {isSuccess, message, data}
    if (result && typeof result === 'object' && 'isSuccess' in result) {
      if (!result.isSuccess) {
        throw new ApiError(result.message || 'Failed to create child', response.status, result);
      }
      return result.data;
    }

    // If not wrapped, return directly
    return result;
  }

  async createChildWithCredentials(childData: CreateChildDto, parentId: string, email: string, password: string, profileImage?: File): Promise<ChildDto> {
    const formData = new FormData();

    // Add all form fields according to API specification
    if (childData.firstName) formData.append('FirstName', childData.firstName);
    if (childData.lastName) formData.append('LastName', childData.lastName);
    formData.append('Email', email);
    formData.append('Password', password);
    formData.append('DateOfBirth', childData.dateOfBirth);
    formData.append('Gender', childData.gender.toString());

    // School info
    if (childData.schoolInfo.schoolName) formData.append('SchoolInfo.SchoolName', childData.schoolInfo.schoolName);
    formData.append('SchoolInfo.EducationType', childData.schoolInfo.educationType.toString());
    if (childData.schoolInfo.grade) formData.append('SchoolInfo.Grade', childData.schoolInfo.grade);
    if (childData.schoolInfo.className) formData.append('SchoolInfo.ClassName', childData.schoolInfo.className);

    // Daily schedule
    formData.append('DailySchedule.WakeUpTime', childData.dailySchedule.wakeUpTime);
    formData.append('DailySchedule.SleepTime', childData.dailySchedule.sleepTime);
    if (childData.dailySchedule.schoolStartTime) formData.append('DailySchedule.SchoolStartTime', childData.dailySchedule.schoolStartTime);
    if (childData.dailySchedule.schoolEndTime) formData.append('DailySchedule.SchoolEndTime', childData.dailySchedule.schoolEndTime);
    if (childData.dailySchedule.studyTime) formData.append('DailySchedule.StudyTime', childData.dailySchedule.studyTime);
    if (childData.dailySchedule.playTime) formData.append('DailySchedule.PlayTime', childData.dailySchedule.playTime);

    // Optional fields
    if (childData.watcherId) formData.append('WatcherId', childData.watcherId);
    if (childData.reviewerId) formData.append('ReviewerId', childData.reviewerId);

    // Profile image
    if (profileImage) {
      formData.append('ProfileImage', profileImage);
    }

    const url = `${this.baseURL}/api/Children?parentId=${parentId}`;

    const config: RequestInit = {
      method: 'POST',
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        // Don't set Content-Type for FormData, let browser set it with boundary
      },
      body: formData,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        errorData.detail || errorData.title || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        errorData
      );
    }

    return response.json();
  }

  private async createChildWithImage(childData: CreateChildDto, parentId: string, profileImage: File): Promise<ChildDto> {
    const formData = new FormData();

    // Add all form fields according to API specification
    if (childData.firstName) formData.append('FirstName', childData.firstName);
    if (childData.lastName) formData.append('LastName', childData.lastName);
    formData.append('DateOfBirth', childData.dateOfBirth);
    formData.append('Gender', childData.gender.toString());

    // School info
    if (childData.schoolInfo.schoolName) formData.append('SchoolInfo.SchoolName', childData.schoolInfo.schoolName);
    formData.append('SchoolInfo.EducationType', childData.schoolInfo.educationType.toString());
    if (childData.schoolInfo.grade) formData.append('SchoolInfo.Grade', childData.schoolInfo.grade);
    if (childData.schoolInfo.className) formData.append('SchoolInfo.ClassName', childData.schoolInfo.className);

    // Daily schedule
    formData.append('DailySchedule.WakeUpTime', childData.dailySchedule.wakeUpTime);
    formData.append('DailySchedule.SleepTime', childData.dailySchedule.sleepTime);
    if (childData.dailySchedule.schoolStartTime) formData.append('DailySchedule.SchoolStartTime', childData.dailySchedule.schoolStartTime);
    if (childData.dailySchedule.schoolEndTime) formData.append('DailySchedule.SchoolEndTime', childData.dailySchedule.schoolEndTime);
    if (childData.dailySchedule.studyTime) formData.append('DailySchedule.StudyTime', childData.dailySchedule.studyTime);
    if (childData.dailySchedule.playTime) formData.append('DailySchedule.PlayTime', childData.dailySchedule.playTime);

    // Optional fields
    if (childData.watcherId) formData.append('WatcherId', childData.watcherId);
    if (childData.reviewerId) formData.append('ReviewerId', childData.reviewerId);

    // Profile image
    formData.append('ProfileImage', profileImage);

    const url = `${this.baseURL}/api/Children?parentId=${parentId}`;

    const config: RequestInit = {
      method: 'POST',
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        // Don't set Content-Type for FormData, let browser set it with boundary
      },
      body: formData,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        errorData.detail || errorData.title || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        errorData
      );
    }

    return response.json();
  }

  async getChild(id: string): Promise<ChildDto> {
    return this.request<ChildDto>(`/api/Children/${id}`);
  }

  async getChildrenList(parentId: string): Promise<ChildListDto[]> {
    return this.request<ChildListDto[]>(`/api/Children?parentId=${parentId}`);
  }

  async getUsers(role?: UserRole): Promise<UserResponse[]> {
    const queryParams = new URLSearchParams();
    if (role) queryParams.append('role', role.toString());

    // We want all active users
    queryParams.append('isActive', 'true');
    queryParams.append('pageSize', '100'); // Get enough users

    const response = await this.request<any>(`/api/Users?${queryParams.toString()}`);

    // Handle paginated response
    if (response && response.items) {
      return response.items;
    }

    return [];
  }

  // Task endpoints
  async createTask(taskData: CreateTaskDto): Promise<TaskDto> {
    return this.request<TaskDto>('/api/Tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
  }

  async getTasks(params?: {
    Status?: TaskStatus;
    Priority?: TaskPriority;
    AssignedToUserId?: string;
    AssignedByUserId?: string;
    DueFrom?: string;
    DueTo?: string;
    RequiresApproval?: boolean;
    RequiresFileUpload?: boolean;
    IsOverdue?: boolean;
    SearchTerm?: string;
    Page?: number;
    PageSize?: number;
    SortBy?: string;
    SortDirection?: string;
  }): Promise<TaskListDto[]> {
    const queryParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/api/Tasks?${queryString}` : '/api/Tasks';

    return this.request<TaskListDto[]>(endpoint);
  }

  async getPendingApprovalTasks(): Promise<TaskListDto[]> {
    return this.request<TaskListDto[]>('/api/Tasks/pending-approval');
  }

  async getTask(id: string): Promise<TaskDto> {
    return this.request<TaskDto>(`/api/Tasks/${id}`);
  }

  async startTask(id: string): Promise<TaskDto> {
    return this.request<TaskDto>(`/api/Tasks/${id}/start`, {
      method: 'POST',
    });
  }

  async completeTask(id: string): Promise<TaskDto> {
    return this.request<TaskDto>(`/api/Tasks/${id}/complete`, {
      method: 'POST',
    });
  }

  async submitTaskCompletion(id: string, submissionData?: CreateTaskSubmissionDto): Promise<TaskDto> {
    // For now, we'll use the complete endpoint
    // If there's a separate submission endpoint, we can update this later
    if (submissionData) {
      // If we have submission data, we might need to handle it differently
      // For now, just complete the task
      console.log('Submission data:', submissionData);
    }

    return this.completeTask(id);
  }

  async createTaskSubmission(submissionData: CreateTaskSubmissionDto): Promise<TaskSubmissionDto> {
    return this.request<TaskSubmissionDto>('/api/TaskSubmissions', {
      method: 'POST',
      body: JSON.stringify(submissionData),
    });
  }

  async createTaskSubmissionWithFiles(
    taskId: string,
    submissionText: string | null,
    audioFile?: File,
    imageFile?: File
  ): Promise<TaskSubmissionDto> {
    const formData = new FormData();

    formData.append('TaskId', taskId);
    if (submissionText) {
      formData.append('SubmissionText', submissionText);
    }
    if (audioFile) {
      formData.append('AudioFile', audioFile);
    }
    if (imageFile) {
      formData.append('ImageFile', imageFile);
    }

    const url = `${this.baseURL}/api/TaskSubmissions/with-files`;

    const config: RequestInit = {
      method: 'POST',
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        // Don't set Content-Type for FormData, let browser set it with boundary
      },
      body: formData,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        errorData.detail || errorData.title || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        errorData
      );
    }

    return response.json();
  }

  // File upload methods for task submissions
  async uploadAudioFile(file: File): Promise<{ fileUrl: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const url = `${this.baseURL}/api/TaskSubmissions/upload/audio`;

    const config: RequestInit = {
      method: 'POST',
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        // Don't set Content-Type for FormData, let browser set it with boundary
      },
      body: formData,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        errorData.detail || errorData.title || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        errorData
      );
    }

    return response.json();
  }

  async uploadImageFile(file: File): Promise<{ fileUrl: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const url = `${this.baseURL}/api/TaskSubmissions/upload/image`;

    const config: RequestInit = {
      method: 'POST',
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        // Don't set Content-Type for FormData, let browser set it with boundary
      },
      body: formData,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        errorData.detail || errorData.title || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        errorData
      );
    }

    return response.json();
  }

  async getMyChildrenTasks(params?: {
    Status?: TaskStatus;
    Priority?: TaskPriority;
    AssignedToUserId?: string;
    AssignedByUserId?: string;
    DueFrom?: string;
    DueTo?: string;
    RequiresApproval?: boolean;
    RequiresFileUpload?: boolean;
    IsOverdue?: boolean;
    SearchTerm?: string;
    Page?: number;
    PageSize?: number;
    SortBy?: string;
    SortDirection?: string;
  }): Promise<TaskListDto[]> {
    const queryParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/api/Tasks/my-children?${queryString}` : '/api/Tasks/my-children';

    return this.request<TaskListDto[]>(endpoint);
  }

  async getChildTasks(childId: string, params?: {
    Status?: TaskStatus;
    Priority?: TaskPriority;
    AssignedToUserId?: string;
    AssignedByUserId?: string;
    DueFrom?: string;
    DueTo?: string;
    RequiresApproval?: boolean;
    RequiresFileUpload?: boolean;
    IsOverdue?: boolean;
    SearchTerm?: string;
    Page?: number;
    PageSize?: number;
    SortBy?: string;
    SortDirection?: string;
  }): Promise<TaskListDto[]> {
    const queryParams = new URLSearchParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/api/Tasks/child/${childId}?${queryString}` : `/api/Tasks/child/${childId}`;

    return this.request<TaskListDto[]>(endpoint);
  }

  // Task Template API Methods
  async createTaskTemplate(templateData: CreateTaskTemplateDto): Promise<TaskTemplateDto> {
    return this.request<TaskTemplateDto>('/api/TaskTemplates', {
      method: 'POST',
      body: JSON.stringify(templateData),
    });
  }

  async getTaskTemplates(params?: {
    CategoryId?: string;
    IsActive?: boolean;
    IsSystemTemplate?: boolean;
    CreatedByUserId?: string;
    SearchTerm?: string;
    Page?: number;
    PageSize?: number;
    SortBy?: string;
    SortDirection?: string;
  }): Promise<TaskTemplateListDto[]> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const queryString = queryParams.toString();
    const endpoint = queryString ? `/api/TaskTemplates?${queryString}` : '/api/TaskTemplates';
    return this.request<TaskTemplateListDto[]>(endpoint);
  }

  async getTaskTemplate(id: string): Promise<TaskTemplateDto> {
    return this.request<TaskTemplateDto>(`/api/TaskTemplates/${id}`);
  }

  async updateTaskTemplate(id: string, templateData: Partial<CreateTaskTemplateDto>): Promise<TaskTemplateDto> {
    return this.request<TaskTemplateDto>(`/api/TaskTemplates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(templateData),
    });
  }

  async createTaskFromTemplate(templateId: string, taskData: CreateTaskFromTemplateDto): Promise<TaskDto> {
    return this.request<TaskDto>(`/api/TaskTemplates/${templateId}/create-task`, {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
  }

  // Task Category API Methods
  async createTaskCategory(categoryData: CreateTaskCategoryDto): Promise<TaskCategoryDto> {
    return this.request<TaskCategoryDto>('/api/TaskTemplates/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  }

  async getTaskCategories(): Promise<TaskCategoryDto[]> {
    return this.request<TaskCategoryDto[]>('/api/TaskTemplates/categories');
  }

  async updateTaskCategory(id: string, categoryData: UpdateTaskCategoryDto): Promise<TaskCategoryDto> {
    return this.request<TaskCategoryDto>(`/api/TaskTemplates/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData),
    });
  }

  async deleteTaskCategory(id: string): Promise<void> {
    return this.request<void>(`/api/TaskTemplates/categories/${id}`, {
      method: 'DELETE',
    });
  }

  async createTaskApproval(approvalData: CreateTaskApprovalDto): Promise<TaskApprovalDto> {
    return this.request<TaskApprovalDto>('/api/TaskApprovals', {
      method: 'POST',
      body: JSON.stringify(approvalData),
    });
  }

  // Dashboard endpoints
  async getLandingPage(): Promise<LandingPageDto> {
    return this.request<LandingPageDto>('/api/Dashboard/landing');
  }

  // Utility methods
  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('authToken', token);
    } else {
      localStorage.removeItem('authToken');
    }
  }

  getToken(): string | null {
    return this.token;
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  // User search endpoint
  async searchUsers(query: string): Promise<UserResponse[]> {
    if (!query || query.trim().length === 0) {
      return [];
    }

    const queryParams = new URLSearchParams();
    queryParams.append('query', query.trim());

    return this.request<UserResponse[]>(`/api/Users/search?${queryParams.toString()}`);
  }

  // Notification endpoints
  async getNotifications(params?: {
    unreadOnly?: boolean;
    page?: number;
    pageSize?: number;
  }): Promise<NotificationDto[]> {
    const queryParams = new URLSearchParams();

    if (params) {
      if (params.unreadOnly !== undefined) {
        queryParams.append('unreadOnly', params.unreadOnly.toString());
      }
      if (params.page !== undefined) {
        queryParams.append('page', params.page.toString());
      }
      if (params.pageSize !== undefined) {
        queryParams.append('pageSize', params.pageSize.toString());
      }
    }

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/api/notifications?${queryString}` : '/api/notifications';

    // Handle wrapped response format
    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (result && typeof result === 'object' && 'isSuccess' in result) {
      if (!result.isSuccess) {
        throw new Error(result.message || 'Failed to fetch notifications');
      }
      return result.data || [];
    }

    return result || [];
  }

  async getUnreadNotificationCount(): Promise<number> {
    const url = `${this.baseURL}/api/notifications/unread/count`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (result && typeof result === 'object' && 'isSuccess' in result) {
      if (!result.isSuccess) {
        throw new Error(result.message || 'Failed to fetch unread count');
      }
      return result.data || 0;
    }

    return result || 0;
  }

  async markNotificationAsRead(notificationId: string): Promise<NotificationDto> {
    const url = `${this.baseURL}/api/notifications/${notificationId}/read`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (result && typeof result === 'object' && 'isSuccess' in result) {
      if (!result.isSuccess) {
        throw new Error(result.message || 'Failed to mark notification as read');
      }
      return result.data;
    }

    return result;
  }

  async markAllNotificationsAsRead(): Promise<void> {
    const url = `${this.baseURL}/api/notifications/read-all`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (result && typeof result === 'object' && 'isSuccess' in result && !result.isSuccess) {
      throw new Error(result.message || 'Failed to mark all notifications as read');
    }
  }

  async deleteNotification(notificationId: string): Promise<void> {
    const url = `${this.baseURL}/api/notifications/${notificationId}`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (result && typeof result === 'object' && 'isSuccess' in result && !result.isSuccess) {
      throw new Error(result.message || 'Failed to delete notification');
    }
  }

  // Chatbot endpoints
  async sendChatMessage(
    message: string,
    conversationHistory?: Array<{ role: string; content: string }>
  ): Promise<{ response: string | null; timestamp: string }> {
    return this.request<{ response: string | null; timestamp: string }>('/api/Chatbot/chat', {
      method: 'POST',
      body: JSON.stringify({
        message,
        conversationHistory: conversationHistory || null,
      }),
    });
  }

  // Family Invitation endpoints
  async getInvitation(familyId: string, invitationId: string): Promise<any> {
    const url = `${this.baseURL}/api/families/${familyId}/invitations/${invitationId}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (result && typeof result === 'object' && 'isSuccess' in result) {
      if (!result.isSuccess) {
        throw new Error(result.message || 'Failed to fetch invitation');
      }
      return result.data;
    }

    return result;
  }

  async acceptInvitation(familyId: string, invitationId: string): Promise<void> {
    const url = `${this.baseURL}/api/families/${familyId}/invitations/${invitationId}/accept`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (result && typeof result === 'object' && 'isSuccess' in result && !result.isSuccess) {
      throw new Error(result.message || 'Failed to accept invitation');
    }
  }

  async rejectInvitation(familyId: string, invitationId: string): Promise<void> {
    const url = `${this.baseURL}/api/families/${familyId}/invitations/${invitationId}/reject`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    if (result && typeof result === 'object' && 'isSuccess' in result && !result.isSuccess) {
      throw new Error(result.message || 'Failed to reject invitation');
    }
  }

  // User Profile endpoints
  async getUserById(userId: string): Promise<UserDto> {
    return this.request<UserDto>(`/api/Users/${userId}`);
  }

  async updateUser(userId: string, userData: UpdateUserDto): Promise<UserDto> {
    return this.request<UserDto>(`/api/Users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }
}

// Create and export API instance
export const apiService = new ApiService(API_BASE_URL);

// Helper functions for common operations
export const formatDateForAPI = (date: Date): string => {
  return date.toISOString();
};

export const formatTimeForAPI = (time: string): string => {
  // Convert "HH:MM" format to API time format
  return time;
};

export const calculateAge = (dateOfBirth: string): number => {
  const birthDate = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age;
};

// Error handling utilities
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public details?: ProblemDetails
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Reward DTOs
export interface RewardDto {
  id: string;
  title: string;
  arabicTitle?: string;
  cost: number;
  moneyPrice?: number;
  image: string;
  category: string;
  arabicCategory?: string;
  createdAt: string;
  updatedAt?: string;
  isActive: boolean;
}

export interface CreateRewardDto {
  title: string;
  cost: number;
  image: string;
  category: string;
}

export interface UpdateRewardDto {
  title?: string;
  cost?: number;
  image?: string;
  category?: string;
  isActive?: boolean;
}

// Balance DTOs
export interface BalanceDto {
  currentBalance: number;
  totalEarned: number;
  totalSpent: number;
}

export interface UpdateBalanceDto {
  childId: string;
  amount: number;
  type: 'earned' | 'spent';
  description: string;
  taskId?: string;
  rewardId?: string;
}

// Transaction DTOs
export interface TransactionDto {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'earned' | 'spent';
}

export interface CreateTransactionDto {
  childId: string;
  description: string;
  amount: number;
  type: 'earned' | 'spent';
  taskId?: string;
  rewardId?: string;
}

// Reward Redemption DTOs
export interface RewardRedemptionDto {
  id: string;
  childId: string;
  rewardId: string;
  pointsSpent: number;
  redeemedAt: string;
  status: 'pending' | 'approved' | 'denied';
  notes?: string;
}

export interface RedeemRewardDto {
  childId: string;
  rewardId: string;
}

export interface RedemptionResponseDto {
  success: boolean;
  message: string;
  newBalance: number;
  error?: string;
}

// Child Reward Orders DTOs
export interface RewardRedemptionDto {
  id: string;
  createdAt: string;
  updatedAt?: string;
  childId: string;
  rewardId: string;
  pointsSpent: number;
  redeemedAt: string;
  status: 'pending' | 'approved' | 'denied';
  notes?: string;
}

export interface RewardPurchaseDto {
  id: string;
  createdAt: string;
  updatedAt?: string;
  childId: string;
  rewardItemId: string;
  purchaseDate: string;
  pointsSpent: number;
  status: 'pending' | 'completed' | 'cancelled';
  notes?: string;
}

export interface ChildRewardOrderDto {
  childId: string;
  childName?: string;
  childProfileImage?: string;
  totalRedemptions: number;
  totalPurchases: number;
  totalPointsSpent: number;
  totalCurrencySpent: number;
  pendingRedemptions: number;
  pendingDeliveries: number;
  recentRedemptions?: RewardRedemptionDto[];
  recentPurchases?: RewardPurchaseDto[];
}

export interface ParentChildrenRewardOrdersDto {
  parentId: string;
  parentName?: string;
  totalChildren: number;
  totalRedemptions: number;
  totalPurchases: number;
  totalPointsSpent: number;
  totalCurrencySpent: number;
  totalPendingRedemptions: number;
  totalPendingDeliveries: number;
  children?: ChildRewardOrderDto[];
}

// API Response wrappers
export interface ApiResponse<T> {
  isSuccess: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

// Rewards API
export const rewardsApi = {
  // Get all rewards
  getAll: async (): Promise<RewardDto[]> => {
    const response = await fetch(`${API_BASE_URL}/api/Rewards`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new ApiError('Failed to fetch rewards', response.status);
    }

    const result: ApiResponse<RewardDto[]> = await response.json();

    if (result.isSuccess && Array.isArray(result.data)) {
      return result.data;
    }

    // Return empty array if no valid data found
    return [];
  },

  // Get featured rewards
  getFeatured: async (): Promise<RewardDto[]> => {
    const response = await fetch(`${API_BASE_URL}/api/Rewards/featured`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new ApiError('Failed to fetch featured rewards', response.status);
    }

    const result: ApiResponse<RewardDto[]> = await response.json();

    if (result.isSuccess && Array.isArray(result.data)) {
      return result.data;
    }

    // Return empty array if no valid data found
    return [];
  },

  // Get reward by ID
  getById: async (id: string): Promise<RewardDto> => {
    const response = await fetch(`${API_BASE_URL}/api/Rewards/${id}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new ApiError('Failed to fetch reward', response.status);
    }

    const result: ApiResponse<RewardDto> = await response.json();

    if (result.isSuccess && result.data) {
      return result.data;
    }

    throw new ApiError(result.message || 'Invalid reward data received', response.status);
  },

  // Create reward (Admin only)
  create: async (reward: CreateRewardDto): Promise<RewardDto> => {
    const response = await fetch(`${API_BASE_URL}/api/Rewards`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(reward),
    });

    if (!response.ok) {
      throw new ApiError('Failed to create reward', response.status);
    }

    const result: ApiResponse<RewardDto> = await response.json();

    if (result.isSuccess && result.data) {
      return result.data;
    }

    throw new ApiError(result.message || 'Failed to create reward', response.status);
  },

  // Update reward (Admin only)
  update: async (id: string, reward: UpdateRewardDto): Promise<RewardDto> => {
    const response = await fetch(`${API_BASE_URL}/api/Rewards/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(reward),
    });

    if (!response.ok) {
      throw new ApiError('Failed to update reward', response.status);
    }

    const result: ApiResponse<RewardDto> = await response.json();

    if (result.isSuccess && result.data) {
      return result.data;
    }

    throw new ApiError(result.message || 'Failed to update reward', response.status);
  },

  // Delete reward (Admin only)
  delete: async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/api/Rewards/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new ApiError('Failed to delete reward', response.status);
    }
  },

  // Get child reward orders (Parent/Admin only)
  getChildOrders: async (): Promise<ParentChildrenRewardOrdersDto> => {
    const response = await fetch(`${API_BASE_URL}/api/Rewards/child-orders`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new ApiError('Failed to fetch child reward orders', response.status);
    }

    const result: ApiResponse<ParentChildrenRewardOrdersDto> = await response.json();

    if (result.isSuccess && result.data) {
      return result.data;
    }

    throw new ApiError(result.message || 'Failed to fetch child reward orders', response.status);
  },

  // Upload image for reward (Parent/Admin only)
  uploadImage: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('authToken');
    const response = await fetch(`${API_BASE_URL}/api/Rewards/upload/image`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });

    if (!response.ok) {
      throw new ApiError('Failed to upload image', response.status);
    }

    const result: ApiResponse<{ imageUrl: string }> = await response.json();

    if (result.isSuccess && result.data?.imageUrl) {
      return result.data.imageUrl;
    }

    throw new ApiError(result.message || 'Failed to upload image', response.status);
  },
};

// Balance API
export const balanceApi = {
  // Get child's balance
  getChildBalance: async (childId: string): Promise<BalanceDto> => {
    const response = await fetch(`${API_BASE_URL}/api/children/${childId}/Balance`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new ApiError('Failed to fetch balance', response.status);
    }

    const result: ApiResponse<BalanceDto> = await response.json();

    if (result.isSuccess && result.data) {
      return result.data;
    }

    // Return default balance if no valid data found
    return {
      currentBalance: 0,
      totalEarned: 0,
      totalSpent: 0
    };
  },

  // Update child's balance
  updateBalance: async (childId: string, update: UpdateBalanceDto): Promise<BalanceDto> => {
    const response = await fetch(`${API_BASE_URL}/api/children/${childId}/Balance`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(update),
    });

    if (!response.ok) {
      throw new ApiError('Failed to update balance', response.status);
    }

    const result: ApiResponse<BalanceDto> = await response.json();

    if (result.isSuccess && result.data) {
      return result.data;
    }

    throw new ApiError(result.message || 'Failed to update balance', response.status);
  },
};

// Transactions API
export const transactionsApi = {
  // Get child's transactions
  getChildTransactions: async (childId: string): Promise<TransactionDto[]> => {
    const response = await fetch(`${API_BASE_URL}/api/Transactions/children/${childId}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new ApiError('Failed to fetch transactions', response.status);
    }

    const result: ApiResponse<TransactionDto[]> = await response.json();

    if (result.isSuccess && Array.isArray(result.data)) {
      return result.data;
    }

    // Return empty array if no valid data found
    return [];
  },

  // Create transaction
  create: async (transaction: CreateTransactionDto): Promise<TransactionDto> => {
    const response = await fetch(`${API_BASE_URL}/api/Transactions`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(transaction),
    });

    if (!response.ok) {
      throw new ApiError('Failed to create transaction', response.status);
    }

    const result: ApiResponse<TransactionDto> = await response.json();

    if (result.isSuccess && result.data) {
      return result.data;
    }

    throw new ApiError(result.message || 'Failed to create transaction', response.status);
  },
};

// Reward Redemption API
export const redemptionApi = {
  // Redeem reward
  redeem: async (redemption: RedeemRewardDto): Promise<RedemptionResponseDto> => {
    const response = await fetch(`${API_BASE_URL}/api/RewardRedemption/redeem`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(redemption),
    });

    if (!response.ok) {
      throw new ApiError('Failed to redeem reward', response.status);
    }

    const result: ApiResponse<RedemptionResponseDto> = await response.json();

    if (result.isSuccess && result.data) {
      return result.data;
    }

    // Return default response if no valid data found
    return {
      success: false,
      message: result.message || 'Invalid response received',
      newBalance: 0,
      error: 'Invalid response format'
    };
  },

  // Get child's redemptions
  getChildRedemptions: async (childId: string): Promise<RewardRedemptionDto[]> => {
    const response = await fetch(`${API_BASE_URL}/api/RewardRedemption/children/${childId}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new ApiError('Failed to fetch redemptions', response.status);
    }

    const result: ApiResponse<RewardRedemptionDto[]> = await response.json();

    if (result.isSuccess && Array.isArray(result.data)) {
      return result.data;
    }

    // Return empty array if no valid data found
    return [];
  },

  // Approve redemption (Parent/Admin only)
  approve: async (id: string, notes?: string): Promise<RewardRedemptionDto> => {
    const response = await fetch(`${API_BASE_URL}/api/RewardRedemption/${id}/approve`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ notes }),
    });

    if (!response.ok) {
      throw new ApiError('Failed to approve redemption', response.status);
    }

    const result: ApiResponse<RewardRedemptionDto> = await response.json();

    if (result.isSuccess && result.data) {
      return result.data;
    }

    throw new ApiError(result.message || 'Failed to approve redemption', response.status);
  },

  // Deny redemption (Parent/Admin only)
  deny: async (id: string, notes?: string): Promise<RewardRedemptionDto> => {
    const response = await fetch(`${API_BASE_URL}/api/RewardRedemption/${id}/deny`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ notes }),
    });

    if (!response.ok) {
      throw new ApiError('Failed to deny redemption', response.status);
    }

    const result: ApiResponse<RewardRedemptionDto> = await response.json();

    if (result.isSuccess && result.data) {
      return result.data;
    }

    throw new ApiError(result.message || 'Failed to deny redemption', response.status);
  },
};

export const handleApiError = (error: any): string => {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error.message) {
    return error.message;
  }

  return 'An unexpected error occurred. Please try again.';
};
