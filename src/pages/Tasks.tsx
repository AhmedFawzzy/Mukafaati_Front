import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiService, TaskListDto, TaskStatus, FileType, handleApiError } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import TaskCreationChoiceModal from "@/components/modals/TaskCreationChoiceModal";
import TaskApprovalModal from "@/components/modals/TaskApprovalModal";
import { getAbsoluteFileUrl } from "@/utils/urlUtils";

// Extended interface that includes UI-specific properties
interface Task extends TaskListDto {
  icon: string;
  iconColor: string;
  bgColor: string;
  category: "daily" | "monthly";
  deadline: string; // Formatted deadline for display
}

const Tasks = () => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isChoiceModalOpen, setIsChoiceModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | null>(null);
  const [selectedFile, setSelectedFile] = useState<{ url: string, type: 'audio' | 'image', name: string } | null>(null);
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const [selectedTaskForApproval, setSelectedTaskForApproval] = useState<TaskListDto | null>(null);

  // Load tasks function
  const loadTasks = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);

      // Use different API endpoints based on user role
      let tasksList: TaskListDto[];

      if (user.role === 'Parent') {
        // For parents, get all tasks for their children
        tasksList = await apiService.getMyChildrenTasks({
          PageSize: 100, // Get all tasks for now
          Status: statusFilter ?? undefined
        });
      } else if (user.role === 'Child' && user.childId) {
        // For children, get tasks using their childId
        tasksList = await apiService.getChildTasks(user.childId, {
          PageSize: 100, // Get all tasks for now
          Status: statusFilter ?? undefined
        });
      } else {
        // Fallback for other roles or if childId is not available
        tasksList = await apiService.getTasks({
          AssignedToUserId: user.id,
          PageSize: 100, // Get all tasks for now
          Status: statusFilter ?? undefined
        });
      }

      // Transform API data to include UI properties
      const transformedTasks: Task[] = tasksList.map(task => ({
        ...task,
        icon: getTaskIcon(task.title || ''),
        iconColor: getTaskIconColor(task.priority),
        bgColor: getTaskBgColor(task.priority),
        category: getTaskCategory(task.dueDate, task.title),
        deadline: formatDeadline(task.dueDate),
      }));

      setTasks(transformedTasks);

    } catch (error) {
      console.error('Error loading tasks:', error);
      toast({
        title: "Error Loading Tasks",
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Helper functions for UI properties
  const getTaskIcon = (title: string): string => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('math') || lowerTitle.includes('homework')) return 'menu_book';
    if (lowerTitle.includes('piano') || lowerTitle.includes('music')) return 'music_note';
    if (lowerTitle.includes('read') || lowerTitle.includes('book')) return 'auto_stories';
    if (lowerTitle.includes('tidy') || lowerTitle.includes('room')) return 'home';
    if (lowerTitle.includes('yard') || lowerTitle.includes('garden')) return 'yard';
    if (lowerTitle.includes('closet') || lowerTitle.includes('organize')) return 'checkroom';
    if (lowerTitle.includes('volunteer') || lowerTitle.includes('help')) return 'volunteer_activism';
    return 'assignment';
  };

  const getTaskIconColor = (priority: number): string => {
    switch (priority) {
      case 0: return 'text-gray-500'; // Normal
      case 1: return 'text-orange-500'; // High
      case 2: return 'text-red-500'; // Urgent
      default: return 'text-blue-500';
    }
  };

  const getTaskBgColor = (priority: number): string => {
    switch (priority) {
      case 0: return 'bg-gray-100'; // Normal
      case 1: return 'bg-orange-100'; // High
      case 2: return 'bg-red-100'; // Urgent
      default: return 'bg-blue-100';
    }
  };

  const getTaskCategory = (dueDate: string | null, title?: string | null): "daily" | "monthly" => {
    // Enhanced categorization logic based on due date and title patterns
    if (!dueDate) {
      // If no due date, check title for patterns
      const lowerTitle = (title || '').toLowerCase();
      if (lowerTitle.includes('daily') || lowerTitle.includes('every day')) {
        return 'daily';
      }
      if (lowerTitle.includes('monthly') || lowerTitle.includes('challenge') || lowerTitle.includes('project')) {
        return 'monthly';
      }
      return 'daily'; // Default to daily
    }

    const due = new Date(dueDate);
    const now = new Date();
    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    // If due within 3 days, consider it daily
    if (diffDays <= 3) return 'daily';

    // If due within 30 days, consider it monthly
    if (diffDays <= 30) return 'monthly';

    // For longer periods, check title patterns
    const lowerTitle = (title || '').toLowerCase();
    if (lowerTitle.includes('challenge') || lowerTitle.includes('project') || lowerTitle.includes('goal')) {
      return 'monthly';
    }

    return 'monthly'; // Default to monthly for longer-term tasks
  };

  const formatDeadline = useMemo(() => {
    return (dueDate: string | null): string => {
      if (!dueDate) return t('tasks.deadline.noDeadline');

      const due = new Date(dueDate);
      const now = new Date();
      const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays < 0) return t('tasks.deadline.overdue');
      if (diffDays === 0) return t('tasks.deadline.dueToday');
      if (diffDays === 1) return t('tasks.deadline.dueTomorrow');
      if (diffDays <= 7) {
        // Use string interpolation for dynamic day count
        if (isRTL) {
          return `مستحق خلال ${diffDays} أيام`;
        } else {
          return `Due in ${diffDays} days`;
        }
      }

      return due.toLocaleDateString();
    };
  }, [t, isRTL]);

  // Load tasks when component mounts and auth is ready
  useEffect(() => {
    // Wait for auth to complete loading before fetching tasks
    if (!isAuthLoading && user?.id) {
      loadTasks();
    } else if (!isAuthLoading && !user) {
      // Auth loaded but no user, stop loading
      setIsLoading(false);
    }
  }, [isAuthLoading, user?.id, user?.role, user?.childId, statusFilter]);

  // Update task deadlines when language changes
  useEffect(() => {
    if (tasks.length > 0) {
      const updatedTasks = tasks.map(task => ({
        ...task,
        deadline: formatDeadline(task.dueDate),
      }));
      setTasks(updatedTasks);
    }
  }, [formatDeadline, tasks.length]);

  // Helper function to parse allowed file types
  const parseAllowedFileTypes = (allowedFileTypes: FileType[] | null | undefined): FileType[] => {
    if (!allowedFileTypes || !Array.isArray(allowedFileTypes)) {
      return [];
    }

    return allowedFileTypes.filter(type => typeof type === 'number' && !isNaN(type)) as FileType[];
  };

  const handleTaskToggle = (taskId: string) => {
    setTasks(tasks.map(task =>
      task.id === taskId ? { ...task, status: task.status === TaskStatus.Completed ? TaskStatus.Pending : TaskStatus.Completed } : task
    ));
  };

  const handleRecord = (taskId: string) => {
    navigate(`/tasks/${taskId}/submit`);
  };

  const handlePhoto = (taskId: string) => {
    navigate(`/tasks/${taskId}/submit`);
  };

  const handleStartTask = async (taskId: string) => {
    try {
      await apiService.startTask(taskId);

      // Show success message
      toast({
        title: t('tasks.startSuccess'),
        description: t('tasks.startSuccessDescription'),
        variant: "default",
      });

      // Reload tasks to get updated status
      loadTasks();
    } catch (error) {
      console.error('Error starting task:', error);
      toast({
        title: t('tasks.startError'),
        description: handleApiError(error),
        variant: "destructive",
      });
    }
  };

  const handleViewAudio = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task?.submissions && task.submissions.length > 0) {
      const latestSubmission = task.submissions[task.submissions.length - 1];
      if (latestSubmission.audioUrl) {
        const absoluteUrl = getAbsoluteFileUrl(latestSubmission.audioUrl);
        if (absoluteUrl) {
          setSelectedFile({
            url: absoluteUrl,
            type: 'audio',
            name: `Audio submission for ${task.title || 'task'}`
          });
        }
      }
    }
  };

  const handleViewImage = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task?.submissions && task.submissions.length > 0) {
      const latestSubmission = task.submissions[task.submissions.length - 1];
      if (latestSubmission.imageUrl) {
        const absoluteUrl = getAbsoluteFileUrl(latestSubmission.imageUrl);
        if (absoluteUrl) {
          setSelectedFile({
            url: absoluteUrl,
            type: 'image',
            name: `Image submission for ${task.title || 'task'}`
          });
        }
      }
    }
  };

  const closeFileViewer = () => {
    setSelectedFile(null);
  };

  const handleTaskClick = (task: Task) => {
    // Navigate to task details page
    navigate(`/tasks/${task.id}`);
  };

  const handleApprovalModalClose = () => {
    setIsApprovalModalOpen(false);
    setSelectedTaskForApproval(null);
  };

  const handleApprovalSubmitted = () => {
    // Reload tasks to get updated approval status
    loadTasks();
  };


  const dailyTasks = tasks.filter(task => task.category === "daily" && task.status !== TaskStatus.Approved);
  const monthlyTasks = tasks.filter(task => task.category === "monthly" && task.status !== TaskStatus.Approved);
  const approvedTasks = tasks.filter(task => task.status === TaskStatus.Approved);

  // Show loading state while auth or tasks are loading
  if (isAuthLoading || isLoading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          <span className="ml-3 text-gray-600">{t('common.loading')}</span>
        </div>
      </div>
    );
  }

  const getCurrentDate = () => {
    const today = new Date();
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    };
    // Use Arabic locale for Arabic language, English for others
    const locale = isRTL ? 'ar-SA' : 'en-US';
    return today.toLocaleDateString(locale, options);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header Section */}
      <div className="mb-6 sm:mb-8">
        <div className={`flex flex-col sm:flex-row sm:items-center gap-4 ${isRTL ? 'sm:justify-between' : 'sm:justify-between'}`}>
          <div className={isRTL ? 'text-right' : 'text-left'}>
            <h2 className="text-xl sm:text-xl lg:text-2xl font-bold text-gray-900">
              {user?.role === 'Parent' ? `${t('dashboard.welcome')}, ${user?.name || t('roles.parent')}!` : `${t('dashboard.welcome')}, ${user?.name || 'Alex'}!`}
            </h2>
            <p className="text-gray-500 mt-1 text-sm sm:text-sm">
              {user?.role === 'Parent'
                ? t('tasks.parentDescription')
                : t('tasks.childDescription')
              }
            </p>
          </div>
          {user?.role !== 'Child' && (
            <button
              onClick={() => setIsChoiceModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 sm:px-4 sm:py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors shadow-sm"
            >
              <span className={`material-symbols-outlined text-sm ${isRTL ? 'ml-2' : 'mr-2'}`}>add</span>
              <span className="hidden text-base sm:inline">{t('tasks.createTask')}</span>
              <span className="text-base sm:hidden">{t('tasks.createTask')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Status Filter */}
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <label htmlFor="statusFilter" className="text-sm font-medium text-gray-700">
            Filter by Status:
          </label>
          <select
            id="statusFilter"
            value={statusFilter === null ? 'all' : statusFilter.toString()}
            onChange={(e) => setStatusFilter(e.target.value === 'all' ? null : parseInt(e.target.value) as TaskStatus)}
            className="px-4 py-2 rounded-lg border-2 border-gray-200 bg-white text-sm font-medium text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 transition-all cursor-pointer hover:border-gray-300"
          >
            <option value="all">All</option>
            <option value={TaskStatus.Pending}>Pending</option>
            <option value={TaskStatus.InProgress}>In Progress</option>
            <option value={TaskStatus.Completed}>Completed</option>
            <option value={TaskStatus.Approved}>Approved</option>
            <option value={TaskStatus.Rejected}>Rejected</option>
            <option value={TaskStatus.Overdue}>Overdue</option>
            <option value={TaskStatus.Cancelled}>Cancelled</option>
          </select>
        </div>
      </div>

      {/* Daily Tasks Section */}
      <div className="mb-8 sm:mb-10">
        <div className={`flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-2 ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
          <h3 className={`text-lg sm:text-lg font-bold text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>
            {user?.role === 'Parent' ? t('tasks.dailyTasksParent') : t('tasks.dailyTasks')}
          </h3>
          <div className={`flex items-center gap-2 text-gray-500 text-sm sm:text-sm ${isRTL ? 'flex-row-reverse' : ''}`}>
            <span className="material-symbols-outlined text-sm sm:text-sm">
              calendar_today
            </span>
            <span>{t('tasks.today')}, {getCurrentDate()}</span>
          </div>
        </div>

        <div className="space-y-3 sm:space-y-4">
          {dailyTasks.length > 0 ? (
            dailyTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={handleTaskToggle}
                onRecord={handleRecord}
                onPhoto={handlePhoto}
                onStart={handleStartTask}
                onViewAudio={handleViewAudio}
                onViewImage={handleViewImage}
                onTaskClick={handleTaskClick}
                userRole={user?.role}
                parseAllowedFileTypes={parseAllowedFileTypes}
              />
            ))
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-gray-400 text-2xl">check_circle</span>
              </div>
              <h4 className={`text-lg font-medium text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                {t('tasks.noDailyTasks')}
              </h4>
              <p className={`text-gray-500 text-sm ${isRTL ? 'text-right' : 'text-left'}`}>
                {user?.role === 'Parent'
                  ? t('tasks.noDailyTasksParent')
                  : t('tasks.noDailyTasksChild')
                }
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Monthly Challenges Section */}
      <div>
        <h3 className={`text-lg sm:text-lg font-bold text-gray-900 mb-4 ${isRTL ? 'text-right' : 'text-left'}`}>
          {user?.role === 'Parent' ? t('tasks.monthlyChallengesParent') : t('tasks.monthlyChallenges')}
        </h3>
        <div className="space-y-3 sm:space-y-4">
          {monthlyTasks.length > 0 ? (
            monthlyTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={handleTaskToggle}
                onRecord={handleRecord}
                onPhoto={handlePhoto}
                onStart={handleStartTask}
                onViewAudio={handleViewAudio}
                onViewImage={handleViewImage}
                onTaskClick={handleTaskClick}
                userRole={user?.role}
                parseAllowedFileTypes={parseAllowedFileTypes}
              />
            ))
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-gray-400 text-2xl">emoji_events</span>
              </div>
              <h4 className={`text-lg font-medium text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                {t('tasks.noMonthlyChallenges')}
              </h4>
              <p className={`text-gray-500 text-sm ${isRTL ? 'text-right' : 'text-left'}`}>
                {user?.role === 'Parent'
                  ? t('tasks.noMonthlyChallengesParent')
                  : t('tasks.noMonthlyChallengesChild')
                }
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Approved Tasks Section */}
      {user?.role === 'Parent' && (
        <div className="mt-8 sm:mt-10">
          <h3 className={`text-lg sm:text-lg font-bold text-gray-900 mb-4 ${isRTL ? 'text-right' : 'text-left'}`}>
            {t('tasks.approvedTasks')}
          </h3>
          <div className="space-y-3 sm:space-y-4">
            {approvedTasks.length > 0 ? (
              approvedTasks.map((task) => (
                <ApprovedTaskCard
                  key={task.id}
                  task={task}
                  onViewAudio={handleViewAudio}
                  onViewImage={handleViewImage}
                  parseAllowedFileTypes={parseAllowedFileTypes}
                />
              ))
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-gray-400 text-2xl">check_circle</span>
                </div>
                <h4 className={`text-lg font-medium text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('tasks.noApprovedTasks')}
                </h4>
                <p className={`text-gray-500 text-sm ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('tasks.noApprovedTasksDescription')}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Task Creation Choice Modal */}
      <TaskCreationChoiceModal
        isOpen={isChoiceModalOpen}
        onClose={() => setIsChoiceModalOpen(false)}
      />

      {/* Task Approval Modal */}
      <TaskApprovalModal
        isOpen={isApprovalModalOpen}
        onClose={handleApprovalModalClose}
        task={selectedTaskForApproval}
        onApprovalSubmitted={handleApprovalSubmitted}
      />

      {/* File Viewer Modal */}
      {selectedFile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] w-full overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">{selectedFile.name}</h3>
              <button
                onClick={closeFileViewer}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            {/* Content */}
            <div className="p-4">
              {selectedFile.type === 'audio' ? (
                <div className="text-center">
                  <audio controls className="w-full max-w-md mx-auto">
                    <source src={selectedFile.url} type="audio/mpeg" />
                    <source src={selectedFile.url} type="audio/wav" />
                    <source src={selectedFile.url} type="audio/ogg" />
                    Your browser does not support the audio element.
                  </audio>
                  <p className="text-sm text-gray-500 mt-2">Audio submission</p>
                </div>
              ) : (
                <div className="text-center">
                  <img
                    src={selectedFile.url}
                    alt={selectedFile.name}
                    className="max-w-full max-h-[60vh] mx-auto rounded-lg shadow-lg"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <div className="hidden text-center py-8">
                    <span className="material-symbols-outlined text-4xl text-gray-400">broken_image</span>
                    <p className="text-gray-500 mt-2">Failed to load image</p>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Image submission</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

// Task Card Component
interface TaskCardProps {
  task: Task;
  onToggle: (taskId: string) => void;
  onRecord: (taskId: string) => void;
  onPhoto: (taskId: string) => void;
  onStart: (taskId: string) => void;
  onViewAudio: (taskId: string) => void;
  onViewImage: (taskId: string) => void;
  onTaskClick: (task: Task) => void;
  userRole?: string;
  parseAllowedFileTypes: (allowedFileTypes: FileType[] | null | undefined) => FileType[];
}

const TaskCard = ({ task, onToggle, onRecord, onPhoto, onStart, onViewAudio, onViewImage, onTaskClick, userRole, parseAllowedFileTypes }: TaskCardProps) => {
  const { isRTL } = useLanguage();
  const isClickable = true; // All task cards are now clickable


  return (
    <div
      className={`flex items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-xl border border-gray-200 shadow-sm transition-shadow cursor-pointer hover:shadow-md hover:bg-gray-50`}
      onClick={() => onTaskClick(task)}
    >
      {/* Task Icon */}
      <div className={`${task.iconColor} flex items-center justify-center rounded-lg ${task.bgColor} shrink-0 w-10 h-10 sm:w-12 sm:h-12`}>
        <span className="material-symbols-outlined text-2xl sm:text-3xl">
          {task.icon}
        </span>
      </div>

      {/* Task Content */}
      <div className="flex-1 min-w-0">
        <p className={`text-gray-800 font-medium text-sm sm:text-base lg:text-lg ${task.status === TaskStatus.Completed ? 'line-through text-gray-500' : ''}`}>
          {isRTL && task.arabicTitle ? task.arabicTitle : task.title}
        </p>
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
          <p className="text-gray-500 text-xs sm:text-sm">
            {task.deadline}
          </p>
          {task.assignedToName && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 gap-1">
              <span className="material-symbols-outlined text-[10px]">person</span>
              {task.assignedToName}
            </span>
          )}
          {task.reviewerUserName && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800 gap-1">
              <span className="material-symbols-outlined text-[10px]">rate_review</span>
              {task.reviewerUserName}
            </span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* For children, show start button for pending tasks (TaskStatus.Pending = 0) */}
        {userRole === 'Child' && task.status === TaskStatus.Pending && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStart(task.id);
            }}
            className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
          >
            <span className="material-symbols-outlined text-lg sm:text-xl">play_arrow</span>
            <span className="text-sm font-medium">Start</span>
          </button>
        )}

        {/* For children, show submit task button for in-progress tasks */}
        {userRole === 'Child' && task.status === TaskStatus.InProgress && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRecord(task.id);
            }}
            className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-medium"
          >
            <span className="material-symbols-outlined text-lg sm:text-xl">send</span>
            <span className="text-sm font-medium">Submit Task</span>
          </button>
        )}

        {/* For completed tasks, show photo and audio buttons based on allowed file types */}
        {task.status === TaskStatus.Completed && task.requiresFileUpload && (
          <div className="flex items-center gap-2">
            {parseAllowedFileTypes(task.allowedFileTypes).includes(FileType.Audio) && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewAudio(task.id);
                }}
                className="flex items-center gap-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors font-medium"
              >
                <span className="material-symbols-outlined text-lg">audiotrack</span>
                <span className="text-sm">Audio</span>
              </button>
            )}
            {parseAllowedFileTypes(task.allowedFileTypes).includes(FileType.Image) && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewImage(task.id);
                }}
                className="flex items-center gap-1 px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors font-medium"
              >
                <span className="material-symbols-outlined text-lg">image</span>
                <span className="text-sm">Photo</span>
              </button>
            )}
          </div>
        )}

        {/* For parents, show status indicator */}
        {userRole === 'Parent' && (
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${task.status === TaskStatus.Completed
              ? 'bg-green-100 text-green-800'
              : task.status === TaskStatus.Pending
                ? 'bg-yellow-100 text-yellow-800'
                : task.status === TaskStatus.Overdue
                  ? 'bg-red-100 text-red-800'
                  : task.status === TaskStatus.Approved
                    ? 'bg-blue-100 text-blue-800'
                    : task.status === TaskStatus.Rejected
                      ? 'bg-red-100 text-red-800'
                      : 'bg-gray-100 text-gray-800'
              }`}>
              {task.status === TaskStatus.Completed ? 'Completed' :
                task.status === TaskStatus.Pending ? 'Pending' :
                  task.status === TaskStatus.Overdue ? 'Overdue' :
                    task.status === TaskStatus.Approved ? 'Approved' :
                      task.status === TaskStatus.Rejected ? 'Rejected' :
                        task.status === TaskStatus.Cancelled ? 'Cancelled' :
                          'In Progress'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

// Approved Task Card Component (similar to TaskCard but without approval actions)
interface ApprovedTaskCardProps {
  task: Task;
  onViewAudio: (taskId: string) => void;
  onViewImage: (taskId: string) => void;
  parseAllowedFileTypes: (allowedFileTypes: FileType[] | null | undefined) => FileType[];
}

const ApprovedTaskCard = ({ task, onViewAudio, onViewImage, parseAllowedFileTypes }: ApprovedTaskCardProps) => {
  const { isRTL } = useLanguage();

  return (
    <div className="flex items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      {/* Task Icon */}
      <div className={`${task.iconColor} flex items-center justify-center rounded-lg ${task.bgColor} shrink-0 w-10 h-10 sm:w-12 sm:h-12`}>
        <span className="material-symbols-outlined text-2xl sm:text-3xl">
          {task.icon}
        </span>
      </div>

      {/* Task Content */}
      <div className="flex-1 min-w-0">
        <p className="text-gray-800 font-medium text-sm sm:text-base lg:text-lg line-through text-gray-500">
          {isRTL && task.arabicTitle ? task.arabicTitle : task.title}
        </p>
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
          <p className="text-gray-500 text-xs sm:text-sm">
            {task.deadline}
          </p>
          {task.assignedToName && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 gap-1">
              <span className="material-symbols-outlined text-[10px]">person</span>
              {task.assignedToName}
            </span>
          )}
          {task.reviewerUserName && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800 gap-1">
              <span className="material-symbols-outlined text-[10px]">rate_review</span>
              {task.reviewerUserName}
            </span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Show photo and audio buttons based on allowed file types */}
        {task.requiresFileUpload && (
          <div className="flex items-center gap-2">
            {parseAllowedFileTypes(task.allowedFileTypes).includes(FileType.Audio) && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewAudio(task.id);
                }}
                className="flex items-center gap-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors font-medium"
              >
                <span className="material-symbols-outlined text-lg">audiotrack</span>
                <span className="text-sm">Audio</span>
              </button>
            )}
            {parseAllowedFileTypes(task.allowedFileTypes).includes(FileType.Image) && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewImage(task.id);
                }}
                className="flex items-center gap-1 px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors font-medium"
              >
                <span className="material-symbols-outlined text-lg">image</span>
                <span className="text-sm">Photo</span>
              </button>
            )}
          </div>
        )}

        {/* Status indicator */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            <span className="material-symbols-outlined text-sm mr-1">check_circle</span>
            Approved
          </span>
        </div>
      </div>
    </div>
  );
};

export default Tasks;
