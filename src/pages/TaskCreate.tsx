import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiService, CreateTaskDto, TaskPriority, ChildListDto, FileType, TaskCategoryDto, handleApiError, UserResponse, RecurrencePattern } from "@/services/api";
import RichTextEditor from "@/components/ui/RichTextEditor";

interface TaskForm {
  taskName: string;
  categoryId: string;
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
  reviewerUserId: string;
  recurrencePattern: string;
}

const TaskCreate = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();

  const [formData, setFormData] = useState<TaskForm>({
    taskName: "",
    categoryId: "",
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
    reviewerUserId: "",
    recurrencePattern: "None",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [children, setChildren] = useState<ChildListDto[]>([]);
  const [isLoadingChildren, setIsLoadingChildren] = useState(true);
  const [categories, setCategories] = useState<TaskCategoryDto[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);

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

  // Load categories when component mounts
  useEffect(() => {
    const loadCategories = async () => {
      try {
        setIsLoadingCategories(true);
        const categoriesList = await apiService.getTaskCategories();
        setCategories(categoriesList);

        // Auto-select first category if available
        if (categoriesList.length > 0) {
          setFormData(prev => ({
            ...prev,
            categoryId: categoriesList[0].id
          }));
        }
      } catch (error) {
        console.error('Error loading categories:', error);
        toast({
          title: t('taskCreate.error.loadingCategories'),
          description: t('taskCreate.error.loadingCategoriesDescription'),
          variant: "destructive",
        });
      } finally {
        setIsLoadingCategories(false);
      }
    };

    loadCategories();
  }, [toast]);

  // Load users when component mounts
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setIsLoadingUsers(true);
        const usersList = await apiService.getUsers();
        setUsers(usersList);
      } catch (error) {
        console.error('Error loading users:', error);
        // Don't show error toast for users as it's optional
      } finally {
        setIsLoadingUsers(false);
      }
    };

    loadUsers();
  }, []);

  const repetitionOptions = [
    "Daily",
    "Weekly",
    "Monthly",
    "One-time",
    "Custom"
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
    { value: FileType.Document, label: "Document" }
  ];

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
        customTitle: formData.customTitle || null,
        categoryId: formData.categoryId || null,
        reviewerUserId: formData.reviewerUserId || null,
        recurrencePattern: formData.recurrencePattern === "Daily" ? RecurrencePattern.Daily :
          formData.recurrencePattern === "Weekly" ? RecurrencePattern.Weekly :
            formData.recurrencePattern === "Monthly" ? RecurrencePattern.Monthly :
              formData.recurrencePattern === "Custom" ? RecurrencePattern.Custom :
                RecurrencePattern.None
      };

      await apiService.createTask(taskData);

      toast({
        title: t('taskCreate.success.title'),
        description: t('taskCreate.success.description', { taskName: formData.taskName }),
      });

      // Reset form
      setFormData({
        taskName: "",
        categoryId: categories.length > 0 ? categories[0].id : "",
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
        reviewerUserId: "",
        recurrencePattern: "None",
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
    <div className="max-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <div className=" mx-auto  py-8">
        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/tasks")}
            className={`group flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-all duration-200 ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            <span className="material-symbols-outlined group-hover:-translate-x-1 transition-transform duration-200">arrow_back</span>
            <span className="font-medium">{t('taskCreate.backToTasks')}</span>
          </button>
        </div>

        {/* Header Section */}
        <div className={`mb-8 text-center ${isRTL ? 'text-right' : 'text-left'}`}>
          <div className="mb-6 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-green-500 to-emerald-600 p-4 text-white shadow-lg">
            <span className="material-symbols-outlined text-3xl">assignment_add</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 mb-4">
            {t('taskCreate.createNewTask')}
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            {t('taskCreate.createNewTaskDescription')}
          </p>
        </div>

        {/* Form Container */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information Section */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-500 text-white">
                  <span className="material-symbols-outlined text-xl">person</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{t('taskCreate.basicInformation')}</h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Child Selection */}
                <div className="lg:col-span-2">
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="assignedToUserId">
                    {t('taskCreate.assignToChild')}
                  </label>
                  <div className="relative">
                    {isLoadingChildren ? (
                      <div className="block w-full rounded-xl border-2 border-blue-200 bg-white px-4 py-4 text-gray-500 shadow-sm">
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                          {t('common.loading')}
                        </div>
                      </div>
                    ) : (
                      <select
                        className="block w-full rounded-xl border-2 border-blue-200 bg-white px-4 py-4 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-gray-900 shadow-sm transition-all duration-200 hover:border-blue-300"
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
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">error</span>
                        {errors.assignedToUserId}
                      </p>
                    )}
                  </div>
                </div>

                {/* Reviewer Selection */}
                <div className="lg:col-span-2">
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="reviewerUserId">
                    {t('taskCreate.assignReviewer')} <span className="text-gray-500 font-normal">({t('common.optional')})</span>
                  </label>
                  <div className="relative">
                    {isLoadingUsers ? (
                      <div className="block w-full rounded-xl border-2 border-blue-200 bg-white px-4 py-4 text-gray-500 shadow-sm">
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                          {t('common.loading')}
                        </div>
                      </div>
                    ) : (
                      <select
                        className="block w-full rounded-xl border-2 border-blue-200 bg-white px-4 py-4 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-gray-900 shadow-sm transition-all duration-200 hover:border-blue-300"
                        id="reviewerUserId"
                        name="reviewerUserId"
                        value={formData.reviewerUserId}
                        onChange={handleChange}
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
                </div>

                {/* Task Name */}
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="taskName">
                    {t('taskCreate.taskName')}
                  </label>
                  <div className="relative">
                    <input
                      className="block w-full rounded-xl border-2 border-blue-200 bg-white px-4 py-4 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-gray-900 shadow-sm transition-all duration-200 hover:border-blue-300"
                      id="taskName"
                      name="taskName"
                      placeholder={t('taskCreate.taskNamePlaceholder')}
                      type="text"
                      value={formData.taskName}
                      onChange={handleChange}
                      required
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">edit</span>
                    </div>
                    {errors.taskName && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">error</span>
                        {errors.taskName}
                      </p>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="description">
                    {t('taskCreate.description')} <span className="text-gray-500 font-normal">({t('common.optional')})</span>
                  </label>
                  <div className="relative">
                    <textarea
                      className="block w-full rounded-xl border-2 border-blue-200 bg-white px-4 py-4 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-gray-900 shadow-sm transition-all duration-200 hover:border-blue-300 resize-none"
                      id="description"
                      name="description"
                      placeholder={t('taskCreate.descriptionPlaceholder')}
                      rows={3}
                      value={formData.description}
                      onChange={handleChange}
                    />
                    <div className="absolute top-3 right-3">
                      <span className="material-symbols-outlined text-gray-400 text-sm">description</span>
                    </div>
                  </div>
                </div>

                {/* Instructions */}
                <div className="lg:col-span-2">
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="instructions">
                    {t('taskCreate.instructions')} <span className="text-gray-500 font-normal">({t('common.optional')})</span>
                  </label>
                  <RichTextEditor
                    value={formData.instructions}
                    onChange={(value) => setFormData(prev => ({ ...prev, instructions: value }))}
                    placeholder={t('taskCreate.instructionsPlaceholder')}
                    minHeight="200px"
                  />
                </div>
              </div>
            </div>

            {/* Task Configuration Section */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-500 text-white">
                  <span className="material-symbols-outlined text-xl">settings</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{t('taskCreate.taskConfiguration')}</h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category Selection */}
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="categoryId">
                    {t('taskCreate.selectCategory')}
                  </label>
                  <div className="relative">
                    {isLoadingCategories ? (
                      <div className="block w-full rounded-xl border-2 border-purple-200 bg-white px-4 py-4 text-gray-500 shadow-sm">
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-500"></div>
                          {t('common.loading')}
                        </div>
                      </div>
                    ) : (
                      <select
                        className="block w-full rounded-xl border-2 border-purple-200 bg-white px-4 py-4 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 text-gray-900 shadow-sm transition-all duration-200 hover:border-purple-300"
                        id="categoryId"
                        name="categoryId"
                        value={formData.categoryId}
                        onChange={handleChange}
                        required
                      >
                        <option value="">{t('taskCreate.selectCategory')}</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {isRTL && category.arabicName ? category.arabicName : (category.name || t('taskCreate.category'))}
                          </option>
                        ))}
                      </select>
                    )}
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">category</span>
                    </div>
                  </div>
                </div>

                {/* Repetition */}
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="repetition">
                    {t('taskCreate.repetition')}
                  </label>
                  <div className="relative">
                    <select
                      className="block w-full rounded-xl border-2 border-purple-200 bg-white px-4 py-4 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 text-gray-900 shadow-sm transition-all duration-200 hover:border-purple-300"
                      id="repetition"
                      name="recurrencePattern"
                      value={formData.recurrencePattern}
                      onChange={handleChange}
                    >
                      <option value="None">{t('taskCreate.repetitionOptions.none')}</option>
                      <option value="Daily">{t('taskCreate.repetitionOptions.daily')}</option>
                      <option value="Weekly">{t('taskCreate.repetitionOptions.weekly')}</option>
                      <option value="Monthly">{t('taskCreate.repetitionOptions.monthly')}</option>
                      <option value="Custom">{t('taskCreate.repetitionOptions.custom')}</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">repeat</span>
                    </div>
                  </div>
                </div>

                {/* Priority */}
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="priority">
                    {t('taskCreate.priority')}
                  </label>
                  <div className="relative">
                    <select
                      className="block w-full rounded-xl border-2 border-purple-200 bg-white px-4 py-4 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 text-gray-900 shadow-sm transition-all duration-200 hover:border-purple-300"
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
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">flag</span>
                    </div>
                  </div>
                </div>

                {/* Due Date */}
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="dueDate">
                    {t('taskCreate.dueDate')} <span className="text-gray-500 font-normal">({t('common.optional')})</span>
                  </label>
                  <div className="relative">
                    <input
                      className="block w-full rounded-xl border-2 border-purple-200 bg-white px-4 py-4 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 text-gray-900 shadow-sm transition-all duration-200 hover:border-purple-300"
                      id="dueDate"
                      name="dueDate"
                      type="datetime-local"
                      value={formData.dueDate}
                      onChange={handleChange}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">schedule</span>
                    </div>
                  </div>
                </div>

                {/* Estimated Duration */}
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="estimatedDurationMinutes">
                    {t('taskCreate.estimatedDuration')}
                  </label>
                  <div className="relative">
                    <input
                      className="block w-full rounded-xl border-2 border-purple-200 bg-white px-4 py-4 placeholder:text-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 text-gray-900 shadow-sm transition-all duration-200 hover:border-purple-300"
                      id="estimatedDurationMinutes"
                      name="estimatedDurationMinutes"
                      placeholder={t('taskCreate.estimatedDurationPlaceholder')}
                      type="number"
                      min="1"
                      value={formData.estimatedDurationMinutes}
                      onChange={handleChange}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">timer</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Rewards & Penalties Section */}
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-500 text-white">
                  <span className="material-symbols-outlined text-xl">stars</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{t('taskCreate.rewardsAndPenalties')}</h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Reward Type */}
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="rewardType">
                    {t('taskCreate.rewardType')}
                  </label>
                  <div className="relative">
                    <select
                      className="block w-full rounded-xl border-2 border-emerald-200 bg-white px-4 py-4 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 text-gray-900 shadow-sm transition-all duration-200 hover:border-emerald-300"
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
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">payments</span>
                    </div>
                  </div>
                </div>

                {/* Reward Value */}
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="rewardValue">
                    {t('taskCreate.rewardValue')}
                  </label>
                  <div className="relative">
                    <input
                      className="block w-full rounded-xl border-2 border-emerald-200 bg-white px-4 py-4 placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 text-gray-900 shadow-sm transition-all duration-200 hover:border-emerald-300"
                      id="rewardValue"
                      name="rewardValue"
                      placeholder={t('taskCreate.rewardValuePlaceholder')}
                      type="number"
                      min="1"
                      value={formData.rewardValue}
                      onChange={handleChange}
                      required
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">add</span>
                    </div>
                    {errors.rewardValue && (
                      <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">error</span>
                        {errors.rewardValue}
                      </p>
                    )}
                  </div>
                </div>

                {/* Penalty Value */}
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="penaltyValue">
                    {t('taskCreate.penaltyValue')}
                  </label>
                  <div className="relative">
                    <input
                      className="block w-full rounded-xl border-2 border-emerald-200 bg-white px-4 py-4 placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 text-gray-900 shadow-sm transition-all duration-200 hover:border-emerald-300"
                      id="penaltyValue"
                      name="penaltyValue"
                      placeholder={t('taskCreate.penaltyValuePlaceholder')}
                      type="number"
                      min="0"
                      value={formData.penaltyValue}
                      onChange={handleChange}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">remove</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Settings Section */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-6 border border-amber-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-amber-500 text-white">
                  <span className="material-symbols-outlined text-xl">tune</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{t('taskCreate.additionalSettings')}</h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Custom Title */}
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="customTitle">
                    {t('taskCreate.customTitle')} <span className="text-gray-500 font-normal">({t('common.optional')})</span>
                  </label>
                  <div className="relative">
                    <input
                      className="block w-full rounded-xl border-2 border-amber-200 bg-white px-4 py-4 placeholder:text-gray-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 text-gray-900 shadow-sm transition-all duration-200 hover:border-amber-300"
                      id="customTitle"
                      name="customTitle"
                      placeholder={t('taskCreate.customTitlePlaceholder')}
                      type="text"
                      value={formData.customTitle}
                      onChange={handleChange}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">title</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Task Options Section */}
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl p-6 border border-indigo-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-indigo-500 text-white">
                  <span className="material-symbols-outlined text-xl">checklist</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{t('taskCreate.taskOptions')}</h2>
              </div>

              <div className="space-y-6">
                <div className={`flex items-start gap-3 p-4 rounded-lg bg-white border border-indigo-100 hover:border-indigo-200 transition-all duration-200 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <input
                    id="requiresApproval"
                    name="requiresApproval"
                    type="checkbox"
                    checked={formData.requiresApproval}
                    onChange={handleChange}
                    className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded mt-0.5"
                  />
                  <div className="flex-1">
                    <label htmlFor="requiresApproval" className={`block text-sm font-semibold text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>
                      {t('taskCreate.requiresApproval')}
                    </label>
                    <p className={`text-xs text-gray-500 mt-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                      {t('taskCreate.requiresApprovalDescription')}
                    </p>
                  </div>
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100">
                    <span className="material-symbols-outlined text-indigo-600 text-sm">verified_user</span>
                  </div>
                </div>

                <div className={`flex items-start gap-3 p-4 rounded-lg bg-white border border-indigo-100 hover:border-indigo-200 transition-all duration-200 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <input
                    id="requiresFileUpload"
                    name="requiresFileUpload"
                    type="checkbox"
                    checked={formData.requiresFileUpload}
                    onChange={handleChange}
                    className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded mt-0.5"
                  />
                  <div className="flex-1">
                    <label htmlFor="requiresFileUpload" className={`block text-sm font-semibold text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>
                      {t('taskCreate.requiresFileUpload')}
                    </label>
                    <p className={`text-xs text-gray-500 mt-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                      {t('taskCreate.requiresFileUploadDescription')}
                    </p>
                  </div>
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100">
                    <span className="material-symbols-outlined text-indigo-600 text-sm">upload_file</span>
                  </div>
                </div>

                <div className={`flex items-start gap-3 p-4 rounded-lg bg-white border border-indigo-100 hover:border-indigo-200 transition-all duration-200 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <input
                    id="useHijriCalendar"
                    name="useHijriCalendar"
                    type="checkbox"
                    checked={formData.useHijriCalendar}
                    onChange={handleChange}
                    className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded mt-0.5"
                  />
                  <div className="flex-1">
                    <label htmlFor="useHijriCalendar" className={`block text-sm font-semibold text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>
                      {t('taskCreate.useHijriCalendar')}
                    </label>
                    <p className={`text-xs text-gray-500 mt-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                      {t('taskCreate.useHijriCalendarDescription')}
                    </p>
                  </div>
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100">
                    <span className="material-symbols-outlined text-indigo-600 text-sm">calendar_month</span>
                  </div>
                </div>
              </div>
            </div>

            {/* File Type Selection - Only show when file upload is required */}
            {formData.requiresFileUpload && (
              <div className="bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl p-6 border border-rose-100">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-rose-500 text-white">
                    <span className="material-symbols-outlined text-xl">folder_open</span>
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">{t('taskCreate.allowedFileTypes')}</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {fileTypeOptions.map((option) => (
                    <div key={option.value} className={`flex items-center p-4 rounded-lg bg-white border border-rose-100 hover:border-rose-200 transition-all duration-200 ${isRTL ? 'flex-row-reverse' : ''}`}>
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
                        className="h-5 w-5 text-rose-600 focus:ring-rose-500 border-gray-300 rounded"
                      />
                      <label htmlFor={`fileType-${option.value}`} className={`block text-sm font-semibold text-gray-900 ${isRTL ? 'mr-3' : 'ml-3'}`}>
                        {t(`taskCreate.fileTypes.${option.label.toLowerCase().replace(' ', '')}`)}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className={`flex flex-col sm:flex-row items-center justify-end gap-4 pt-8 ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
              <button
                type="button"
                onClick={handleCancel}
                className="group w-full sm:w-auto rounded-xl bg-gray-100 px-8 py-4 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition-all duration-200 shadow-sm hover:shadow-md"
              >
                <div className="flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-lg group-hover:scale-110 transition-transform duration-200">close</span>
                  {t('common.cancel')}
                </div>
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="group w-full sm:w-auto rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-8 py-4 text-sm font-semibold text-white hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-lg"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    {t('taskCreate.creating')}
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-lg group-hover:scale-110 transition-transform duration-200">add_task</span>
                    {t('taskCreate.createTask')}
                  </div>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskCreate;
