import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiService, TaskTemplateListDto, TaskPriority, handleApiError } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

const TaskTemplates = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  const [templates, setTemplates] = useState<TaskTemplateListDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load templates when component mounts
  useEffect(() => {
    const loadTemplates = async () => {
      if (!user?.id) return;
      
      try {
        setIsLoading(true);
        
        // Get templates created by the current user (parents only)
        const templatesList = await apiService.getTaskTemplates({
          CreatedByUserId: user.id,
          IsActive: true,
          PageSize: 100
        });
        
        setTemplates(templatesList);
      } catch (error) {
        console.error('Error loading templates:', error);
        toast({
          title: t('templates.errors.loading'),
          description: handleApiError(error),
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadTemplates();
  }, [user?.id, toast]);

  const getPriorityColor = (priority: number): string => {
    switch (priority) {
      case 0: return 'bg-gray-100 text-gray-800'; // Normal
      case 1: return 'bg-orange-100 text-orange-800'; // High
      case 2: return 'bg-red-100 text-red-800'; // Urgent
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getPriorityLabel = (priority: number): string => {
    switch (priority) {
      case 0: return t('taskCreate.priorityOptions.normal');
      case 1: return t('taskCreate.priorityOptions.high');
      case 2: return t('taskCreate.priorityOptions.urgent');
      default: return t('taskCreate.priorityOptions.normal');
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    // Use Arabic locale for Arabic language, English for others
    const locale = isRTL ? 'ar-SA' : 'en-US';
    return date.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleCreateTemplate = () => {
    navigate('/templates/create');
  };

  const handleEditTemplate = (templateId: string) => {
    // TODO: Implement edit functionality
    console.log('Edit template:', templateId);
  };

  const handleDeleteTemplate = async (templateId: string) => {
    // TODO: Implement delete functionality
    console.log('Delete template:', templateId);
  };

  const handleUseTemplate = (templateId: string) => {
    // Navigate to task creation with template pre-filled
    navigate(`/tasks/create?templateId=${templateId}`);
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          <span className="ml-3 text-gray-600">{t('templates.loading')}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header Section */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-xl lg:text-2xl font-bold text-gray-900">
              {t('templates.title')}
            </h2>
            <p className="text-gray-500 mt-1 text-sm sm:text-sm">
              {t('templates.subtitle')}
            </p>
          </div>
          <button
            onClick={handleCreateTemplate}
            className="flex items-center gap-2 px-4 py-2 sm:px-4 sm:py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            <span className="hidden text-base sm:inline">{t('templates.createTemplate')}</span>
            <span className="text-base sm:hidden">{t('templates.create')}</span>
          </button>
        </div>
      </div>

      {/* Templates Grid */}
      {templates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => (
            <div
              key={template.id}
              className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                {/* Template Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {isRTL && template.arabicName ? template.arabicName : (template.name || t('templates.untitled'))}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {template.categoryName || t('templates.noCategory')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(template.defaultPriority)}`}>
                      {getPriorityLabel(template.defaultPriority)}
                    </span>
                  </div>
                </div>

                {/* Template Description */}
                {(template.description || template.arabicDescription) && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {isRTL && template.arabicDescription ? template.arabicDescription : template.description}
                  </p>
                )}

                {/* Template Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{t('templates.rewardPoints')}:</span>
                    <span className="font-medium text-green-600">+{template.defaultRewardPoints}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{t('templates.penaltyPoints')}:</span>
                    <span className="font-medium text-red-600">-{template.defaultPenaltyPoints}</span>
                  </div>
                  {template.estimatedDurationMinutes && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">{t('templates.duration')}:</span>
                      <span className="font-medium">{template.estimatedDurationMinutes} {t('templates.minutes')}</span>
                    </div>
                  )}
                </div>

                {/* Template Features */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {template.requiresApproval && (
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                      <span className="material-symbols-outlined text-xs mr-1">verified</span>
                      {t('templates.approvalRequired')}
                    </span>
                  )}
                  {template.requiresFileUpload && (
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-purple-100 text-purple-800">
                      <span className="material-symbols-outlined text-xs mr-1">attach_file</span>
                      {t('templates.fileUpload')}
                    </span>
                  )}
                </div>

                {/* Template Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="text-xs text-gray-500">
                    {t('templates.created')} {formatDate(template.createdAt)}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleUseTemplate(template.id)}
                      className="px-3 py-1.5 text-xs font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-md transition-colors"
                    >
                      {t('templates.useTemplate')}
                    </button>
                    <button
                      onClick={() => handleEditTemplate(template.id)}
                      className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm">edit</span>
                    </button>
                    <button
                      onClick={() => handleDeleteTemplate(template.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-gray-400 text-2xl">content_copy</span>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">{t('templates.empty.title')}</h3>
          <p className="text-gray-500 text-sm mb-6">
            {t('templates.empty.description')}
          </p>
          <button
            onClick={handleCreateTemplate}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            {t('templates.empty.createFirst')}
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskTemplates;
