// API Configuration and Base Service
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5062';

// Types based on API schema
export interface AuthResponse {
  token: string | null;
  user: UserResponse;
}

export interface UserResponse {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  role: string | null;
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
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  password: string | null;
  role: UserRole;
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
  schoolInfo: SchoolInfo;
  dailySchedule: DailySchedule;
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
  Yearly = 5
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
}

export interface CreateTaskFromTemplateDto {
  assignedToUserId: string;
  customTitle?: string | null;
  dueDate?: string | null; // ISO date-time
  useHijriCalendar: boolean;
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
  Video = 3,
  Document = 4,
  Record = 5  // Audio recording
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
  description?: string | null;
  instructions?: string | null;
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
  description?: string | null;
  estimatedDurationMinutes?: number | null;
  defaultRewardPoints: number;
  defaultPenaltyPoints: number;
  requiresApproval: boolean;
  requiresFileUpload: boolean;
  defaultPriority: TaskPriority;
  isSystemTemplate: boolean;
  isActive: boolean;
  categoryName?: string | null;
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
  description?: string | null;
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

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Auth endpoints
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/api/Auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    if (response.token) {
      this.token = response.token;
      localStorage.setItem('authToken', response.token);
    }
    
    return response;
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

  // Children endpoints
  async createChild(childData: CreateChildDto, parentId: string, profileImage?: File): Promise<ChildDto> {
    if (profileImage) {
      // Use multipart/form-data for file upload
      return this.createChildWithImage(childData, parentId, profileImage);
    } else {
      // Use JSON for regular data
      return this.request<ChildDto>(`/api/Children?parentId=${parentId}`, {
        method: 'POST',
        body: JSON.stringify(childData),
      });
    }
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

  async getTask(id: string): Promise<TaskDto> {
    return this.request<TaskDto>(`/api/Tasks/${id}`);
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

  async getTaskCategories(): Promise<TaskCategoryListDto[]> {
    return this.request<TaskCategoryListDto[]>('/api/TaskTemplates/categories');
  }

  async getTaskCategory(id: string): Promise<TaskCategoryDto> {
    return this.request<TaskCategoryDto>(`/api/TaskTemplates/categories/${id}`);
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

export const handleApiError = (error: any): string => {
  if (error instanceof ApiError) {
    return error.message;
  }
  
  if (error.message) {
    return error.message;
  }
  
  return 'An unexpected error occurred. Please try again.';
};
