import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiService, TaskDto, TaskStatus, FileType, ApprovalStatus, handleApiError } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import TaskApprovalModal from "@/components/modals/TaskApprovalModal";
import { getAbsoluteFileUrl } from "@/utils/urlUtils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const TaskDetails = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  
  const [task, setTask] = useState<TaskDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{url: string, type: 'audio' | 'image', name: string} | null>(null);

  // Load task details
  const loadTaskDetails = async () => {
    if (!taskId) return;
    
    try {
      setIsLoading(true);
      const taskData = await apiService.getTask(taskId);
      setTask(taskData);
    } catch (error) {
      console.error('Error loading task details:', error);
      toast({
        title: t('taskDetails.error.loading'),
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTaskDetails();
  }, [taskId]);

  const handleStartTask = async () => {
    if (!taskId) return;
    
    try {
      await apiService.startTask(taskId);
      toast({
        title: t('tasks.startSuccess'),
        description: t('tasks.startSuccessDescription'),
        variant: "default",
      });
      loadTaskDetails();
    } catch (error) {
      console.error('Error starting task:', error);
      toast({
        title: t('tasks.startError'),
        description: handleApiError(error),
        variant: "destructive",
      });
    }
  };

  const handleSubmitTask = () => {
    if (taskId) {
      navigate(`/tasks/${taskId}/submit`);
    }
  };

  const handleApprovalModalClose = () => {
    setIsApprovalModalOpen(false);
  };

  const handleApprovalSubmitted = () => {
    loadTaskDetails();
  };

  const handleViewAudio = () => {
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

  const handleViewImage = () => {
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

  const getStatusBadge = (status: TaskStatus) => {
    const statusConfig = {
      [TaskStatus.Pending]: { label: t('tasks.pending'), variant: 'outline' as const, className: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
      [TaskStatus.InProgress]: { label: t('tasks.inProgress'), variant: 'outline' as const, className: 'bg-blue-100 text-blue-800 border-blue-300' },
      [TaskStatus.Completed]: { label: t('tasks.completed'), variant: 'outline' as const, className: 'bg-green-100 text-green-800 border-green-300' },
      [TaskStatus.Approved]: { label: t('tasks.approved'), variant: 'outline' as const, className: 'bg-green-100 text-green-800 border-green-300' },
      [TaskStatus.Rejected]: { label: t('tasks.rejected'), variant: 'outline' as const, className: 'bg-red-100 text-red-800 border-red-300' },
      [TaskStatus.Overdue]: { label: t('taskDetails.overdue'), variant: 'outline' as const, className: 'bg-red-100 text-red-800 border-red-300' },
      [TaskStatus.Cancelled]: { label: t('taskDetails.cancelled'), variant: 'outline' as const, className: 'bg-gray-100 text-gray-800 border-gray-300' },
    };

    const config = statusConfig[status] || statusConfig[TaskStatus.Pending];
    return <Badge variant={config.variant} className={config.className}>{config.label}</Badge>;
  };

  const getPriorityBadge = (priority: number) => {
    const priorityConfig = {
      0: { label: t('taskCreate.priorityOptions.normal'), className: 'bg-gray-100 text-gray-800' },
      1: { label: t('taskCreate.priorityOptions.high'), className: 'bg-orange-100 text-orange-800' },
      2: { label: t('taskCreate.priorityOptions.urgent'), className: 'bg-red-100 text-red-800' },
    };

    const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig[0];
    return <Badge variant="outline" className={config.className}>{config.label}</Badge>;
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return t('taskDetails.noDate');
    const date = new Date(dateString);
    return date.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDateOnly = (dateString: string | null | undefined) => {
    if (!dateString) return t('taskDetails.noDate');
    const date = new Date(dateString);
    return date.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          <span className="ml-3 text-gray-600">{t('common.loading')}</span>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <span className="material-symbols-outlined text-6xl text-gray-400 mb-4">task</span>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('taskDetails.notFound')}</h2>
          <p className="text-gray-600 mb-6">{t('taskDetails.notFoundDescription')}</p>
          <Button onClick={() => navigate('/tasks')}>
            <span className="material-symbols-outlined mr-2">arrow_back</span>
            {t('taskDetails.backToTasks')}
          </Button>
        </div>
      </div>
    );
  }

  const hasSubmissions = task.submissions && task.submissions.length > 0;
  const latestSubmission = hasSubmissions ? task.submissions![task.submissions!.length - 1] : null;
  const hasApprovals = task.approvals && task.approvals.length > 0;
  const latestApproval = hasApprovals ? task.approvals![task.approvals!.length - 1] : null;

  return (
    <div className="max-w-4xl mx-auto pb-8">
      {/* Header */}
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/tasks')}
          className={`mb-4 ${isRTL ? 'mr-auto' : 'ml-0'}`}
        >
          <span className={`material-symbols-outlined ${isRTL ? 'ml-2' : 'mr-2'}`}>
            {isRTL ? 'arrow_forward' : 'arrow_back'}
          </span>
          {t('taskDetails.backToTasks')}
        </Button>

        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1">
            <h1 className={`text-2xl sm:text-3xl font-bold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
              {task.title || t('taskDetails.untitledTask')}
            </h1>
            <div className="flex flex-wrap gap-2 items-center">
              {getStatusBadge(task.status)}
              {getPriorityBadge(task.priority)}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 flex-wrap">
            {user?.role === 'Child' && task.status === TaskStatus.Pending && (
              <Button onClick={handleStartTask} className="bg-green-500 hover:bg-green-600">
                <span className="material-symbols-outlined mr-2">play_arrow</span>
                {t('taskDetails.startTask')}
              </Button>
            )}

            {user?.role === 'Child' && task.status === TaskStatus.InProgress && (
              <Button onClick={handleSubmitTask} className="bg-primary-500 hover:bg-primary-600">
                <span className="material-symbols-outlined mr-2">send</span>
                {t('taskDetails.submitTask')}
              </Button>
            )}

            {user?.role === 'Parent' && task.status === TaskStatus.Completed && task.requiresApproval && (
              <Button onClick={() => setIsApprovalModalOpen(true)} className="bg-blue-500 hover:bg-blue-600">
                <span className="material-symbols-outlined mr-2">check_circle</span>
                {t('taskDetails.reviewTask')}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-6">
        {/* Task Information Card */}
        <Card>
          <CardHeader>
            <CardTitle className={isRTL ? 'text-right' : 'text-left'}>{t('taskDetails.taskInformation')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Description */}
            {task.description && (
              <div>
                <h3 className={`font-semibold text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('taskDetails.description')}
                </h3>
                <p className={`text-gray-600 ${isRTL ? 'text-right' : 'text-left'}`}>{task.description}</p>
              </div>
            )}

            {/* Instructions */}
            {task.instructions && (
              <>
                <Separator />
                <div>
                  <h3 className={`font-semibold text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('taskDetails.instructions')}
                  </h3>
                  <div 
                    className={`text-gray-600 prose prose-sm max-w-none ${isRTL ? 'text-right' : 'text-left'}`}
                    dangerouslySetInnerHTML={{ __html: task.instructions }}
                  />
                </div>
              </>
            )}

            <Separator />

            {/* Task Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className={`font-semibold text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('taskDetails.assignedTo')}
                </h3>
                <p className={`text-gray-600 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {task.assignedToName || t('taskDetails.unknown')}
                </p>
              </div>

              <div>
                <h3 className={`font-semibold text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('taskDetails.assignedBy')}
                </h3>
                <p className={`text-gray-600 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {task.assignedByName || t('taskDetails.unknown')}
                </p>
              </div>

              <div>
                <h3 className={`font-semibold text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('taskDetails.rewardPoints')}
                </h3>
                <p className={`text-green-600 font-semibold ${isRTL ? 'text-right' : 'text-left'}`}>
                  +{task.rewardPoints} {t('common.points')}
                </p>
              </div>

              <div>
                <h3 className={`font-semibold text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('taskDetails.penaltyPoints')}
                </h3>
                <p className={`text-red-600 font-semibold ${isRTL ? 'text-right' : 'text-left'}`}>
                  -{task.penaltyPoints} {t('common.points')}
                </p>
              </div>

              {task.estimatedDurationMinutes && (
                <div>
                  <h3 className={`font-semibold text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('taskDetails.estimatedDuration')}
                  </h3>
                  <p className={`text-gray-600 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {task.estimatedDurationMinutes} {t('taskDetails.minutes')}
                  </p>
                </div>
              )}

              <div>
                <h3 className={`font-semibold text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('taskDetails.dueDate')}
                </h3>
                <p className={`text-gray-600 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {formatDateOnly(task.dueDate)}
                </p>
              </div>

              <div>
                <h3 className={`font-semibold text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('taskDetails.createdAt')}
                </h3>
                <p className={`text-gray-600 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {formatDate(task.createdAt)}
                </p>
              </div>

              {task.completedAt && (
                <div>
                  <h3 className={`font-semibold text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('taskDetails.completedAt')}
                  </h3>
                  <p className={`text-gray-600 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {formatDate(task.completedAt)}
                  </p>
                </div>
              )}
            </div>

            <Separator />

            {/* Task Settings */}
            <div className="space-y-2">
              <h3 className={`font-semibold text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                {t('taskDetails.taskSettings')}
              </h3>
              <div className="flex flex-wrap gap-2">
                {task.requiresApproval && (
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    <span className="material-symbols-outlined text-sm mr-1">check_circle</span>
                    {t('taskDetails.requiresApproval')}
                  </Badge>
                )}
                {task.requiresFileUpload && (
                  <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                    <span className="material-symbols-outlined text-sm mr-1">upload_file</span>
                    {t('taskDetails.requiresFileUpload')}
                  </Badge>
                )}
                {task.useHijriCalendar && (
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    <span className="material-symbols-outlined text-sm mr-1">calendar_month</span>
                    {t('taskDetails.hijriCalendar')}
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submissions Card */}
        {hasSubmissions && (
          <Card>
            <CardHeader>
              <CardTitle className={isRTL ? 'text-right' : 'text-left'}>{t('taskDetails.submissions')}</CardTitle>
              <CardDescription className={isRTL ? 'text-right' : 'text-left'}>
                {t('taskDetails.submissionsDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {task.submissions!.map((submission, index) => (
                <div key={submission.id} className="mb-4 last:mb-0">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className={`font-medium text-gray-700 ${isRTL ? 'text-right' : 'text-left'}`}>
                        {submission.submittedByName || t('taskDetails.unknown')}
                      </p>
                      <p className={`text-sm text-gray-500 ${isRTL ? 'text-right' : 'text-left'}`}>
                        {formatDate(submission.submittedAt)}
                      </p>
                    </div>
                    {index === task.submissions!.length - 1 && (
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        {t('taskDetails.latest')}
                      </Badge>
                    )}
                  </div>
                  
                  {submission.submissionText && (
                    <p className={`text-gray-600 mb-3 ${isRTL ? 'text-right' : 'text-left'}`}>
                      {submission.submissionText}
                    </p>
                  )}

                  <div className="flex gap-2 flex-wrap">
                    {submission.audioUrl && (
                      <Button variant="outline" size="sm" onClick={handleViewAudio}>
                        <span className="material-symbols-outlined text-sm mr-2">audiotrack</span>
                        {t('taskDetails.viewAudio')}
                      </Button>
                    )}
                    {submission.imageUrl && (
                      <Button variant="outline" size="sm" onClick={handleViewImage}>
                        <span className="material-symbols-outlined text-sm mr-2">image</span>
                        {t('taskDetails.viewImage')}
                      </Button>
                    )}
                  </div>

                  {index < task.submissions!.length - 1 && <Separator className="mt-4" />}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Approval Card */}
        {hasApprovals && latestApproval && (
          <Card>
            <CardHeader>
              <CardTitle className={isRTL ? 'text-right' : 'text-left'}>{t('taskDetails.approval')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className={`font-semibold text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('taskDetails.approvalStatus')}
                  </h3>
                  <div className="flex items-center gap-2">
                    {latestApproval.status === ApprovalStatus.Approved && (
                      <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">
                        <span className="material-symbols-outlined text-sm mr-1">check_circle</span>
                        {t('taskApproval.status.approved')}
                      </Badge>
                    )}
                    {latestApproval.status === ApprovalStatus.Rejected && (
                      <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">
                        <span className="material-symbols-outlined text-sm mr-1">cancel</span>
                        {t('taskApproval.status.rejected')}
                      </Badge>
                    )}
                    {latestApproval.status === ApprovalStatus.NeedsRevision && (
                      <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">
                        <span className="material-symbols-outlined text-sm mr-1">edit</span>
                        {t('taskApproval.status.needsRevision')}
                      </Badge>
                    )}
                  </div>
                </div>

                {latestApproval.comments && (
                  <>
                    <Separator />
                    <div>
                      <h3 className={`font-semibold text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                        {t('taskDetails.approvalComments')}
                      </h3>
                      <p className={`text-gray-600 ${isRTL ? 'text-right' : 'text-left'}`}>
                        {latestApproval.comments}
                      </p>
                    </div>
                  </>
                )}

                <Separator />

                <div>
                  <h3 className={`font-semibold text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('taskDetails.approvedAt')}
                  </h3>
                  <p className={`text-gray-600 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {formatDate(latestApproval.approvedAt)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Task Approval Modal */}
      <TaskApprovalModal
        isOpen={isApprovalModalOpen}
        onClose={handleApprovalModalClose}
        task={task}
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
                  <p className="text-sm text-gray-500 mt-2">{t('taskDetails.audioSubmission')}</p>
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
                    <p className="text-gray-500 mt-2">{t('taskDetails.imageLoadError')}</p>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">{t('taskDetails.imageSubmission')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskDetails;

