import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiService, CreateTaskDto, TaskPriority, ChildListDto, FileType, handleApiError } from "@/services/api";

interface TaskForm {
  taskName: string;
  template: string;
  repetition: string;
  rewardType: string;
  rewardValue: string;
  penaltyValue: string;
  assignedToUserId: string;
  description: string;
  instructions: string;
  priority: TaskPriority;
  requiresApproval: boolean;
  requiresFileUpload: boolean;
  allowedFileTypes: FileType[];
  estimatedDurationMinutes: string;
  dueDate: string;
  useHijriCalendar: boolean;
  customTitle: string;
}

const TaskCreate = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  
  const [formData, setFormData] = useState<TaskForm>({
    taskName: "",
    template: "",
    repetition: "Daily",
    rewardType: "Points",
    rewardValue: "",
    penaltyValue: "0",
    assignedToUserId: "",
    description: "",
    instructions: "",
    priority: TaskPriority.Normal,
    requiresApproval: false,
    requiresFileUpload: false,
    allowedFileTypes: [FileType.Image],
    estimatedDurationMinutes: "",
    dueDate: "",
    useHijriCalendar: false,
    customTitle: "",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [children, setChildren] = useState<ChildListDto[]>([]);
  const [isLoadingChildren, setIsLoadingChildren] = useState(true);

  const templates = [
    "Choose a template or create new",
    "Quran Memorization",
    "Daily Study", 
    "Course Lessons",
    "Math Homework",
    "Reading Practice",
    "Chores",
    "Exercise"
  ];

  const repetitionOptions = [
    "Daily",
    "Weekly", 
    "Monthly",
    "One-time"
  ];

  const rewardTypes = [
    "Points",
    "Coins",
    "Virtual Money"
  ];

  const priorityOptions = [
    { value: TaskPriority.Normal, label: "Normal" },
    { value: TaskPriority.High, label: "High" },
    { value: TaskPriority.Urgent, label: "Urgent" }
  ];

  const fileTypeOptions = [
    { value: FileType.Audio, label: "Audio" },
    { value: FileType.Image, label: "Image" },
    { value: FileType.Video, label: "Video" },
    { value: FileType.Document, label: "Document" },
    { value: FileType.Record, label: "Audio Recording" }
  ];

  // Load children when component mounts
  useEffect(() => {
    const loadChildren = async () => {
      if (!user?.id) return;
      
      try {
        setIsLoadingChildren(true);
        const childrenList = await apiService.getChildrenList(user.id);
        setChildren(childrenList);
        
        // Auto-select first child if available
        if (childrenList.length > 0) {
          setFormData(prev => ({
            ...prev,
            assignedToUserId: childrenList[0].id
          }));
        }
      } catch (error) {
        console.error('Error loading children:', error);
        toast({
          title: t('taskCreate.error.loadingChildren'),
          description: t('taskCreate.error.loadingChildrenDescription'),
          variant: "destructive",
        });
      } finally {
        setIsLoadingChildren(false);
      }
    };

    loadChildren();
  }, [user?.id, toast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
              type === 'number' ? parseInt(value) || 0 :
              name === 'priority' ? parseInt(value) as TaskPriority : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.taskName.trim()) {
      newErrors.taskName = t('taskCreate.errors.taskNameRequired');
    }

    if (!formData.assignedToUserId) {
      newErrors.assignedToUserId = t('taskCreate.errors.selectChild');
    }

    if (!formData.rewardValue || parseInt(formData.rewardValue) <= 0) {
      newErrors.rewardValue = t('taskCreate.errors.validRewardValue');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const taskData: CreateTaskDto = {
        assignedToUserId: formData.assignedToUserId,
        title: formData.taskName,
        description: formData.description || null,
        instructions: formData.instructions || null,
        rewardPoints: parseInt(formData.rewardValue),
        penaltyPoints: parseInt(formData.penaltyValue),
        estimatedDurationMinutes: formData.estimatedDurationMinutes ? parseInt(formData.estimatedDurationMinutes) : null,
        dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
        priority: formData.priority,
        requiresApproval: formData.requiresApproval,
        requiresFileUpload: formData.requiresFileUpload,
        allowedFileTypes: formData.requiresFileUpload ? formData.allowedFileTypes : null,
        useHijriCalendar: formData.useHijriCalendar,
        templateId: null, // Could be implemented later
        customTitle: formData.customTitle || null
      };

      await apiService.createTask(taskData);

      toast({
        title: t('taskCreate.success.title'),
        description: t('taskCreate.success.description', { taskName: formData.taskName }),
      });

      // Reset form
      setFormData({
        taskName: "",
        template: "",
        repetition: "Daily",
        rewardType: "Points",
        rewardValue: "",
        penaltyValue: "0",
        assignedToUserId: children.length > 0 ? children[0].id : "",
        description: "",
        instructions: "",
        priority: TaskPriority.Normal,
        requiresApproval: false,
        requiresFileUpload: false,
        allowedFileTypes: [FileType.Image],
        estimatedDurationMinutes: "",
        dueDate: "",
        useHijriCalendar: false,
        customTitle: "",
      });

      // Navigate back to tasks page
      navigate("/tasks");
    } catch (error) {
      console.error('Error creating task:', error);
      toast({
        title: t('taskCreate.error.title'),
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

  return (
    <div className="w-full">
      {/* Back Button */}
      <div className="mb-4">
        <button
          onClick={() => navigate("/tasks")}
          className={`flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors ${isRTL ? 'flex-row-reverse' : ''}`}
        >
          <span className="material-symbols-outlined">arrow_back</span>
          <span>{t('taskCreate.backToTasks')}</span>
        </button>
      </div>

      {/* Header Section */}
      <div className={`mb-6 sm:mb-8 text-center ${isRTL ? 'text-right' : 'text-left'}`}>
        <div className="mb-4 inline-flex items-center justify-center rounded-full bg-green-100 p-3 text-green-600">
          <span className="material-symbols-outlined text-2xl">assignment_add</span>
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-gray-900">
          {t('taskCreate.createNewTask')}
        </h1>
        <p className="mt-2 text-sm sm:text-base lg:text-lg text-green-600">
          {t('taskCreate.createNewTaskDescription')}
        </p>
      </div>

      {/* Form Container */}
      <div className="rounded-lg border border-green-200 bg-white p-4 sm:p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Child Selection */}
          <div>
            <label className={`block text-sm font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="assignedToUserId">
              {t('taskCreate.assignToChild')}
            </label>
            <div className="mt-1">
              {isLoadingChildren ? (
                <div className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 text-gray-500">
                  {t('common.loading')}
                </div>
              ) : (
                <select
                  className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 focus:border-green-500 focus:ring-green-500 text-gray-900"
                  id="assignedToUserId"
                  name="assignedToUserId"
                  value={formData.assignedToUserId}
                  onChange={handleChange}
                  required
                >
                  <option value="">{t('taskCreate.selectChild')}</option>
                  {children.map((child) => (
                    <option key={child.id} value={child.id}>
                      {child.fullName || child.firstName || t('taskCreate.child')}
                    </option>
                  ))}
                </select>
              )}
              {errors.assignedToUserId && (
                <p className="mt-1 text-sm text-red-600">{errors.assignedToUserId}</p>
              )}
            </div>
          </div>

          {/* Task Name */}
          <div>
            <label className={`block text-sm font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="taskName">
              {t('taskCreate.taskName')}
            </label>
            <div className="mt-1">
              <input
                className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                id="taskName"
                name="taskName"
                placeholder={t('taskCreate.taskNamePlaceholder')}
                type="text"
                value={formData.taskName}
                onChange={handleChange}
                required
              />
              {errors.taskName && (
                <p className="mt-1 text-sm text-red-600">{errors.taskName}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className={`block text-sm font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="description">
              {t('taskCreate.description')} ({t('common.optional')})
            </label>
            <div className="mt-1">
              <textarea
                className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                id="description"
                name="description"
                placeholder={t('taskCreate.descriptionPlaceholder')}
                rows={3}
                value={formData.description}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Instructions */}
          <div>
            <label className={`block text-sm font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="instructions">
              {t('taskCreate.instructions')} ({t('common.optional')})
            </label>
            <div className="mt-1">
              <textarea
                className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                id="instructions"
                name="instructions"
                placeholder={t('taskCreate.instructionsPlaceholder')}
                rows={3}
                value={formData.instructions}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Template Selection */}
          <div>
            <label className={`block text-sm font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="template">
              {t('taskCreate.selectTemplate')}
            </label>
            <div className="mt-1">
              <select
                className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 focus:border-green-500 focus:ring-green-500 text-gray-900"
                id="template"
                name="template"
                value={formData.template}
                onChange={handleChange}
              >
                {templates.map((template) => (
                  <option key={template} value={template === templates[0] ? "" : template}>
                    {template === templates[0] ? t('taskCreate.chooseTemplateOrCreate') : template}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Repetition */}
          <div>
            <label className={`block text-sm font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="repetition">
              {t('taskCreate.repetition')}
            </label>
            <div className="mt-1">
              <select
                className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 focus:border-green-500 focus:ring-green-500 text-gray-900"
                id="repetition"
                name="repetition"
                value={formData.repetition}
                onChange={handleChange}
              >
                {repetitionOptions.map((option) => (
                  <option key={option} value={option}>
                    {t(`taskCreate.repetitionOptions.${option.toLowerCase().replace('-', '')}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Reward Settings Grid */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-3">
            {/* Reward Type */}
            <div>
              <label className={`block text-sm font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="rewardType">
                {t('taskCreate.rewardType')}
              </label>
              <div className="mt-1">
                <select
                  className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 focus:border-green-500 focus:ring-green-500 text-gray-900"
                  id="rewardType"
                  name="rewardType"
                  value={formData.rewardType}
                  onChange={handleChange}
                >
                  {rewardTypes.map((type) => (
                    <option key={type} value={type}>
                      {t(`taskCreate.rewardTypes.${type.toLowerCase().replace(' ', '')}`)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Reward Value */}
            <div>
              <label className={`block text-sm font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="rewardValue">
                {t('taskCreate.rewardValue')}
              </label>
              <div className="mt-1">
                <input
                  className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                  id="rewardValue"
                  name="rewardValue"
                  placeholder={t('taskCreate.rewardValuePlaceholder')}
                  type="number"
                  min="1"
                  value={formData.rewardValue}
                  onChange={handleChange}
                  required
                />
                {errors.rewardValue && (
                  <p className="mt-1 text-sm text-red-600">{errors.rewardValue}</p>
                )}
              </div>
            </div>

            {/* Penalty Value */}
            <div>
              <label className={`block text-sm font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="penaltyValue">
                {t('taskCreate.penaltyValue')}
              </label>
              <div className="mt-1">
                <input
                  className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                  id="penaltyValue"
                  name="penaltyValue"
                  placeholder={t('taskCreate.penaltyValuePlaceholder')}
                  type="number"
                  min="0"
                  value={formData.penaltyValue}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Task Settings Grid */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2">
            {/* Priority */}
            <div>
              <label className={`block text-sm font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="priority">
                {t('taskCreate.priority')}
              </label>
              <div className="mt-1">
                <select
                  className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 focus:border-green-500 focus:ring-green-500 text-gray-900"
                  id="priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                >
                  {priorityOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {t(`taskCreate.priorityOptions.${option.label.toLowerCase()}`)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Due Date */}
            <div>
              <label className={`block text-sm font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="dueDate">
                {t('taskCreate.dueDate')} ({t('common.optional')})
              </label>
              <div className="mt-1">
                <input
                  className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 focus:border-green-500 focus:ring-green-500 text-gray-900"
                  id="dueDate"
                  name="dueDate"
                  type="datetime-local"
                  value={formData.dueDate}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Additional Task Settings Grid */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2">
            {/* Estimated Duration */}
            <div>
              <label className={`block text-sm font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="estimatedDurationMinutes">
                {t('taskCreate.estimatedDuration')}
              </label>
              <div className="mt-1">
                <input
                  className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                  id="estimatedDurationMinutes"
                  name="estimatedDurationMinutes"
                  placeholder={t('taskCreate.estimatedDurationPlaceholder')}
                  type="number"
                  min="1"
                  value={formData.estimatedDurationMinutes}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Custom Title */}
            <div>
              <label className={`block text-sm font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="customTitle">
                {t('taskCreate.customTitle')} ({t('common.optional')})
              </label>
              <div className="mt-1">
                <input
                  className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                  id="customTitle"
                  name="customTitle"
                  placeholder={t('taskCreate.customTitlePlaceholder')}
                  type="text"
                  value={formData.customTitle}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Task Options */}
          <div className="space-y-4">
            <h3 className={`text-lg font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>{t('taskCreate.taskOptions')}</h3>
            
            <div className={`flex items-center ${isRTL ? '' : ''}`}>
              <input
                id="requiresApproval"
                name="requiresApproval"
                type="checkbox"
                checked={formData.requiresApproval}
                onChange={handleChange}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <label htmlFor="requiresApproval" className={`block text-sm text-gray-900 ${isRTL ? 'mr-2' : 'ml-2'}`}>
                {t('taskCreate.requiresApproval')}
              </label>
            </div>

            <div className={`flex items-center ${isRTL ? '' : ''}`}>
              <input
                id="requiresFileUpload"
                name="requiresFileUpload"
                type="checkbox"
                checked={formData.requiresFileUpload}
                onChange={handleChange}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <label htmlFor="requiresFileUpload" className={`block text-sm text-gray-900 ${isRTL ? 'mr-2' : 'ml-2'}`}>
                {t('taskCreate.requiresFileUpload')}
              </label>
            </div>

            <div className={`flex items-center ${isRTL ? '' : ''}`}>
              <input
                id="useHijriCalendar"
                name="useHijriCalendar"
                type="checkbox"
                checked={formData.useHijriCalendar}
                onChange={handleChange}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <label htmlFor="useHijriCalendar" className={`block text-sm text-gray-900 ${isRTL ? 'mr-2' : 'ml-2'}`}>
                {t('taskCreate.useHijriCalendar')}
              </label>
            </div>
          </div>

          {/* File Type Selection - Only show when file upload is required */}
          {formData.requiresFileUpload && (
            <div>
              <label className={`block text-sm font-medium text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                {t('taskCreate.allowedFileTypes')}
              </label>
              <div className="space-y-2">
                {fileTypeOptions.map((option) => (
                  <div key={option.value} className={`flex items-center ${isRTL ? '' : ''}`}>
                    <input
                      id={`fileType-${option.value}`}
                      type="checkbox"
                      checked={formData.allowedFileTypes.includes(option.value)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData(prev => ({
                            ...prev,
                            allowedFileTypes: [...prev.allowedFileTypes, option.value]
                          }));
                        } else {
                          setFormData(prev => ({
                            ...prev,
                            allowedFileTypes: prev.allowedFileTypes.filter(type => type !== option.value)
                          }));
                        }
                      }}
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                    />
                    <label htmlFor={`fileType-${option.value}`} className={`block text-sm text-gray-900 ${isRTL ? 'mr-2' : 'ml-2'}`}>
                      {t(`taskCreate.fileTypes.${option.label.toLowerCase().replace(' ', '')}`)}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className={`flex flex-col sm:flex-row items-center justify-end gap-3 sm:gap-4 pt-4 ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
            <button
              type="button"
              onClick={handleCancel}
              className="w-full sm:w-auto rounded-lg bg-gray-100 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-200 transition-colors"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto rounded-lg bg-primary-500 px-6 py-3 text-sm font-bold text-white hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {t('taskCreate.creating')}
                </div>
              ) : (
                t('taskCreate.createTask')
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskCreate;
