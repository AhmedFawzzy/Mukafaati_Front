import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiService, CreateTaskFromTemplateDto, TaskTemplateDto, ChildListDto, handleApiError, UserResponse, RecurrencePattern } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

interface TaskFromTemplateForm {
  assignedToUserId: string;
  customTitle: string;
  dueDate: string;
  useHijriCalendar: boolean;
  reviewerUserId: string;
  recurrencePattern: string;
}

const TaskCreateFromTemplate = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();

  const [template, setTemplate] = useState<TaskTemplateDto | null>(null);
  const [children, setChildren] = useState<ChildListDto[]>([]);
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(true);
  const [isLoadingChildren, setIsLoadingChildren] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<TaskFromTemplateForm>({
    assignedToUserId: "",
    customTitle: "",
    dueDate: "",
    useHijriCalendar: false,
    reviewerUserId: "",
    recurrencePattern: "None",
  });

  const templateId = searchParams.get('templateId');

  // Load template and children when component mounts
  useEffect(() => {
    const loadData = async () => {
      if (!templateId || !user?.id) return;

      try {
        // Load template, children, and users in parallel
        const [templateData, childrenData, usersData] = await Promise.all([
          apiService.getTaskTemplate(templateId),
          apiService.getChildrenList(user.id),
          apiService.getUsers()
        ]);

        setTemplate(templateData);
        setChildren(childrenData);
        setUsers(usersData);

        // Set default values
        if (childrenData.length > 0) {
          setFormData(prev => ({
            ...prev,
            assignedToUserId: childrenData[0].id,
            customTitle: templateData.name || ""
          }));
        }
      } catch (error) {
        console.error('Error loading data:', error);
        toast({
          title: t('taskCreateFromTemplate.error.loadingData'),
          description: handleApiError(error),
          variant: "destructive",
        });
      } finally {
        setIsLoadingTemplate(false);
        setIsLoadingChildren(false);
        setIsLoadingUsers(false);
      }
    };

    loadData();
  }, [templateId, user?.id, toast]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.assignedToUserId) {
      toast({
        title: t('taskCreateFromTemplate.errors.validationError'),
        description: t('taskCreateFromTemplate.errors.selectChild'),
        variant: "destructive",
      });
      return false;
    }

    if (!formData.customTitle.trim()) {
      toast({
        title: t('taskCreateFromTemplate.errors.validationError'),
        description: t('taskCreateFromTemplate.errors.enterTitle'),
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !templateId) {
      return;
    }

    setIsSubmitting(true);

    try {
      const taskData: CreateTaskFromTemplateDto = {
        assignedToUserId: formData.assignedToUserId,
        customTitle: formData.customTitle.trim() || null,
        dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
        useHijriCalendar: formData.useHijriCalendar,
        reviewerUserId: formData.reviewerUserId || null,
        recurrencePattern: formData.recurrencePattern === "Daily" ? RecurrencePattern.Daily :
          formData.recurrencePattern === "Weekly" ? RecurrencePattern.Weekly :
            formData.recurrencePattern === "Monthly" ? RecurrencePattern.Monthly :
              formData.recurrencePattern === "Custom" ? RecurrencePattern.Custom :
                RecurrencePattern.None
      };

      await apiService.createTaskFromTemplate(templateId, taskData);

      toast({
        title: t('taskCreateFromTemplate.success.title'),
        description: t('taskCreateFromTemplate.success.description', { title: formData.customTitle }),
      });

      // Reset form
      setFormData({
        assignedToUserId: children.length > 0 ? children[0].id : "",
        customTitle: template?.name || "",
        dueDate: "",
        useHijriCalendar: false,
        reviewerUserId: "",
        recurrencePattern: "None",
      });

      navigate("/tasks");
    } catch (error) {
      console.error('Error creating task from template:', error);
      toast({
        title: t('taskCreateFromTemplate.error.creatingTask'),
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/tasks");
  };

  // Show loading state
  if (isLoadingTemplate || isLoadingChildren || isLoadingUsers) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className={`flex items-center justify-center h-64 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          <span className={`text-gray-600 ${isRTL ? 'mr-3' : 'ml-3'}`}>{t('taskCreateFromTemplate.loading')}</span>
        </div>
      </div>
    );
  }

  // Show error if template not found
  if (!template) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-red-400 text-2xl">error</span>
          </div>
          <h3 className={`text-lg font-medium text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('taskCreateFromTemplate.templateNotFound.title')}</h3>
          <p className={`text-gray-500 text-sm mb-6 ${isRTL ? 'text-right' : 'text-left'}`}>
            {t('taskCreateFromTemplate.templateNotFound.description')}
          </p>
          <button
            onClick={handleCancel}
            className={`inline-flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            <span className="material-symbols-outlined text-sm">{isRTL ? 'arrow_forward' : 'arrow_back'}</span>
            {t('taskCreateFromTemplate.backToTasks')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-8">
        <h2 className={`text-3xl sm:text-4xl font-bold text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>{t('taskCreateFromTemplate.title')}</h2>
        <p className={`text-gray-600 mt-2 text-base sm:text-lg ${isRTL ? 'text-right' : 'text-left'}`}>
          {t('taskCreateFromTemplate.subtitle', { templateName: isRTL && template.arabicName ? template.arabicName : template.name })}
        </p>
      </header>

      {/* Template Preview */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
        <h3 className={`text-lg font-semibold text-blue-900 mb-3 ${isRTL ? 'text-right' : 'text-left'}`}>{t('taskCreateFromTemplate.templateDetails')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className={isRTL ? 'text-right' : 'text-left'}>
            <span className="font-medium text-blue-800">{t('taskCreateFromTemplate.name')}:</span>
            <span className={`text-blue-700 ${isRTL ? 'mr-2' : 'ml-2'}`}>{isRTL && template.arabicName ? template.arabicName : template.name}</span>
          </div>
          <div className={isRTL ? 'text-right' : 'text-left'}>
            <span className="font-medium text-blue-800">{t('taskCreateFromTemplate.category')}:</span>
            <span className={`text-blue-700 ${isRTL ? 'mr-2' : 'ml-2'}`}>{template.categoryName || t('taskCreateFromTemplate.noCategory')}</span>
          </div>
          <div className={isRTL ? 'text-right' : 'text-left'}>
            <span className="font-medium text-blue-800">{t('taskCreateFromTemplate.rewardPoints')}:</span>
            <span className={`text-green-600 font-medium ${isRTL ? 'mr-2' : 'ml-2'}`}>+{template.defaultRewardPoints}</span>
          </div>
          <div className={isRTL ? 'text-right' : 'text-left'}>
            <span className="font-medium text-blue-800">{t('taskCreateFromTemplate.penaltyPoints')}:</span>
            <span className={`text-red-600 font-medium ${isRTL ? 'mr-2' : 'ml-2'}`}>-{template.defaultPenaltyPoints}</span>
          </div>
          {template.description && (
            <div className={`md:col-span-2 ${isRTL ? 'text-right' : 'text-left'}`}>
              <span className="font-medium text-blue-800">{t('taskCreateFromTemplate.description')}:</span>
              <p className={`mt-1 text-blue-700 ${isRTL ? 'text-right' : 'text-left'}`}>{isRTL && template.arabicDescription ? template.arabicDescription : template.description}</p>
            </div>
          )}
          {template.instructions && (
            <div className={`md:col-span-2 ${isRTL ? 'text-right' : 'text-left'}`}>
              <span className="font-medium text-blue-800">{t('taskCreateFromTemplate.instructions')}:</span>
              <p className={`mt-1 text-blue-700 ${isRTL ? 'text-right' : 'text-left'}`}>{isRTL && template.arabicInstructions ? template.arabicInstructions : template.instructions}</p>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 sm:p-8 rounded-xl shadow-md border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="assignedToUserId">
              {t('taskCreateFromTemplate.assignToChild')} *
            </label>
            <select
              id="assignedToUserId"
              name="assignedToUserId"
              value={formData.assignedToUserId}
              onChange={handleInputChange}
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
              required
            >
              <option value="">{t('taskCreateFromTemplate.selectChild')}</option>
              {children.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.fullName || child.firstName || t('taskCreateFromTemplate.child')}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="reviewerUserId">
              {t('taskCreate.assignReviewer')} <span className="text-gray-500 font-normal">({t('common.optional')})</span>
            </label>
            {isLoadingUsers ? (
              <div className="w-full bg-white border border-gray-300 text-gray-500 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                  {t('common.loading')}
                </div>
              </div>
            ) : (
              <select
                id="reviewerUserId"
                name="reviewerUserId"
                value={formData.reviewerUserId}
                onChange={handleInputChange}
                className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
              >
                <option value="">{t('taskCreate.selectReviewer')}</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.firstName} {user.lastName} ({user.role})
                  </option>
                ))}
              </select>
            )}
          </div>
          <div>
            <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="dueDate">
              {t('taskCreateFromTemplate.dueDate')}
            </label>
            <input
              type="datetime-local"
              id="dueDate"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleInputChange}
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
            />
          </div>
          <div>
            <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="recurrencePattern">
              {t('taskCreate.repetition')}
            </label>
            <select
              id="recurrencePattern"
              name="recurrencePattern"
              value={formData.recurrencePattern}
              onChange={handleInputChange}
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
            >
              <option value="None">{t('taskCreate.repetitionOptions.none')}</option>
              <option value="Daily">{t('taskCreate.repetitionOptions.daily')}</option>
              <option value="Weekly">{t('taskCreate.repetitionOptions.weekly')}</option>
              <option value="Monthly">{t('taskCreate.repetitionOptions.monthly')}</option>
              <option value="Custom">{t('taskCreate.repetitionOptions.custom')}</option>
            </select>
          </div>
        </div>

        <div>
          <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="customTitle">
            {t('taskCreateFromTemplate.taskTitle')} *
          </label>
          <input
            type="text"
            id="customTitle"
            name="customTitle"
            value={formData.customTitle}
            onChange={handleInputChange}
            placeholder={t('taskCreateFromTemplate.titlePlaceholder')}
            className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
            required
          />
          <p className={`text-xs text-gray-500 mt-1 ${isRTL ? 'text-right' : 'text-left'}`}>
            {t('taskCreateFromTemplate.titleHelp')}
          </p>
        </div>

        <div className={`flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className={isRTL ? 'text-right' : 'text-left'}>
            <label className="text-sm font-medium text-gray-700" htmlFor="useHijriCalendar">
              {t('taskCreateFromTemplate.useHijriCalendar')}
            </label>
            <p className="text-xs text-gray-500">{t('taskCreateFromTemplate.hijriCalendarHelp')}</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              id="useHijriCalendar"
              name="useHijriCalendar"
              checked={formData.useHijriCalendar}
              onChange={handleInputChange}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary/50 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
          </label>
        </div>

        <div className={`flex justify-end space-x-4 pt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button
            type="button"
            onClick={handleCancel}
            className="px-6 py-3 rounded-lg text-sm font-bold bg-gray-200 text-gray-800 hover:bg-gray-300 transition-colors"
          >
            {t('taskCreateFromTemplate.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 rounded-lg text-sm font-bold bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? t('taskCreateFromTemplate.creating') : t('taskCreateFromTemplate.createTask')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TaskCreateFromTemplate;
