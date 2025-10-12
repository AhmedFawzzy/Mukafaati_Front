import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiService, CreateTaskTemplateDto, TaskPriority, TaskCategoryListDto, FileType, handleApiError } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import CategoryCreateModal from "@/components/modals/CategoryCreateModal";

interface TaskTemplateForm {
  categoryId: string;
  name: string;
  description: string;
  instructions: string;
  estimatedDurationMinutes: string;
  defaultRewardPoints: string;
  defaultPenaltyPoints: string;
  requiresApproval: boolean;
  requiresFileUpload: boolean;
  allowedFileTypes: string;
  defaultPriority: TaskPriority;
}

const TaskTemplateCreate = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState<TaskCategoryListDto[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  const [formData, setFormData] = useState<TaskTemplateForm>({
    categoryId: "",
    name: "",
    description: "",
    instructions: "",
    estimatedDurationMinutes: "",
    defaultRewardPoints: "",
    defaultPenaltyPoints: "",
    requiresApproval: false,
    requiresFileUpload: false,
    allowedFileTypes: "Any",
    defaultPriority: TaskPriority.Normal,
  });

  // Load categories when component mounts
  useEffect(() => {
    const loadCategories = async () => {
      try {
        setIsLoadingCategories(true);
        const categoriesList = await apiService.getTaskCategories();
        setCategories(categoriesList);
        
        // Set first category as default if available
        if (categoriesList.length > 0) {
          setFormData(prev => ({
            ...prev,
            categoryId: categoriesList[0].id
          }));
        }
      } catch (error) {
        console.error('Error loading categories:', error);
        toast({
          title: t('taskTemplateCreate.error.loadingCategories'),
          description: t('taskTemplateCreate.error.loadingCategoriesDescription'),
          variant: "destructive",
        });
      } finally {
        setIsLoadingCategories(false);
      }
    };

    loadCategories();
  }, [toast]);

  const priorityOptions = [
    { value: TaskPriority.Normal, label: t('taskCreate.priorityOptions.normal') },
    { value: TaskPriority.High, label: t('taskCreate.priorityOptions.high') },
    { value: TaskPriority.Urgent, label: t('taskCreate.priorityOptions.urgent') },
  ];

  const fileTypeOptions = [
    { value: "Any", label: t('taskTemplateCreate.fileTypes.any') },
    { value: FileType.Image.toString(), label: t('taskTemplateCreate.fileTypes.image') },
    { value: FileType.Document.toString(), label: t('taskTemplateCreate.fileTypes.document') },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      toast({
        title: t('taskTemplateCreate.errors.validationError'),
        description: t('taskTemplateCreate.errors.nameRequired'),
        variant: "destructive",
      });
      return false;
    }

    if (!formData.categoryId) {
      toast({
        title: t('taskTemplateCreate.errors.validationError'),
        description: t('taskTemplateCreate.errors.selectCategory'),
        variant: "destructive",
      });
      return false;
    }

    if (!formData.defaultRewardPoints || parseInt(formData.defaultRewardPoints) < 0) {
      toast({
        title: t('taskTemplateCreate.errors.validationError'),
        description: t('taskTemplateCreate.errors.validRewardPoints'),
        variant: "destructive",
      });
      return false;
    }

    if (!formData.defaultPenaltyPoints || parseInt(formData.defaultPenaltyPoints) < 0) {
      toast({
        title: t('taskTemplateCreate.errors.validationError'),
        description: t('taskTemplateCreate.errors.validPenaltyPoints'),
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const templateData: CreateTaskTemplateDto = {
        categoryId: formData.categoryId,
        name: formData.name.trim() || null,
        description: formData.description.trim() || null,
        instructions: formData.instructions.trim() || null,
        estimatedDurationMinutes: formData.estimatedDurationMinutes ? parseInt(formData.estimatedDurationMinutes) : null,
        defaultRewardPoints: parseInt(formData.defaultRewardPoints),
        defaultPenaltyPoints: parseInt(formData.defaultPenaltyPoints),
        requiresApproval: formData.requiresApproval,
        requiresFileUpload: formData.requiresFileUpload,
        allowedFileTypes: formData.requiresFileUpload && formData.allowedFileTypes !== "Any" 
          ? [parseInt(formData.allowedFileTypes) as FileType] 
          : null,
        defaultPriority: formData.defaultPriority,
      };

      await apiService.createTaskTemplate(templateData);

      toast({
        title: t('taskTemplateCreate.success.title'),
        description: t('taskTemplateCreate.success.description', { templateName: formData.name }),
      });

      // Reset form
      setFormData({
        categoryId: categories[0]?.id || "",
        name: "",
        description: "",
        instructions: "",
        estimatedDurationMinutes: "",
        defaultRewardPoints: "",
        defaultPenaltyPoints: "",
        requiresApproval: false,
        requiresFileUpload: false,
        allowedFileTypes: "Any",
        defaultPriority: TaskPriority.Normal,
      });

      // Navigate back to templates list
      navigate("/templates");
    } catch (error) {
      console.error('Error creating task template:', error);
      toast({
        title: t('taskTemplateCreate.error.creatingTemplate'),
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/templates");
  };

  const handleCategoryCreated = (newCategory: { id: string; name: string }) => {
    // Reload categories to include the new one
    const loadCategories = async () => {
      try {
        const categoriesList = await apiService.getTaskCategories();
        setCategories(categoriesList);
        
        // Set the newly created category as selected
        setFormData(prev => ({
          ...prev,
          categoryId: newCategory.id
        }));
      } catch (error) {
        console.error('Error reloading categories:', error);
      }
    };
    
    loadCategories();
  };

  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-8">
        <h2 className={`text-4xl font-bold text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>{t('taskTemplateCreate.title')}</h2>
        <p className={`text-gray-600 mt-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('taskTemplateCreate.subtitle')}</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="categoryId">
              {t('taskTemplateCreate.category')}
            </label>
            <div className={`flex gap-2 ${isRTL ? '' : ''}`}>
              <select
                id="categoryId"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleInputChange}
                className="flex-1 bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
                required
                disabled={isLoadingCategories}
              >
                {isLoadingCategories ? (
                  <option value="">{t('taskTemplateCreate.loadingCategories')}</option>
                ) : categories.length === 0 ? (
                  <option value="">{t('taskTemplateCreate.noCategoriesAvailable')}</option>
                ) : (
                  categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))
                )}
              </select>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(true)}
                className="px-3 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center"
                title={t('taskTemplateCreate.addNewCategory')}
              >
                <span className="material-symbols-outlined text-sm">add</span>
              </button>
            </div>
          </div>
          <div>
            <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="name">
              {t('taskTemplateCreate.name')}
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder={t('taskTemplateCreate.namePlaceholder')}
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
              required
            />
          </div>
        </div>

        <div>
          <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="description">
            {t('taskTemplateCreate.description')}
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder={t('taskTemplateCreate.descriptionPlaceholder')}
            rows={3}
            className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
          />
        </div>

        <div>
          <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="instructions">
            {t('taskTemplateCreate.instructions')}
          </label>
          <textarea
            id="instructions"
            name="instructions"
            value={formData.instructions}
            onChange={handleInputChange}
            placeholder={t('taskTemplateCreate.instructionsPlaceholder')}
            rows={4}
            className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="estimatedDurationMinutes">
              {t('taskTemplateCreate.estimatedDuration')}
            </label>
            <input
              type="number"
              id="estimatedDurationMinutes"
              name="estimatedDurationMinutes"
              value={formData.estimatedDurationMinutes}
              onChange={handleInputChange}
              placeholder={t('taskTemplateCreate.durationPlaceholder')}
              min="0"
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
            />
          </div>
          <div>
            <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="defaultRewardPoints">
              {t('taskTemplateCreate.rewardPoints')}
            </label>
            <input
              type="number"
              id="defaultRewardPoints"
              name="defaultRewardPoints"
              value={formData.defaultRewardPoints}
              onChange={handleInputChange}
              placeholder={t('taskTemplateCreate.rewardPointsPlaceholder')}
              min="0"
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
              required
            />
          </div>
          <div>
            <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="defaultPenaltyPoints">
              {t('taskTemplateCreate.penaltyPoints')}
            </label>
            <input
              type="number"
              id="defaultPenaltyPoints"
              name="defaultPenaltyPoints"
              value={formData.defaultPenaltyPoints}
              onChange={handleInputChange}
              placeholder={t('taskTemplateCreate.penaltyPointsPlaceholder')}
              min="0"
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
              required
            />
          </div>
        </div>

        <div className="border-t border-gray-200 pt-6 space-y-4">
          <div className={`flex items-center justify-between ${isRTL ? '' : ''}`}>
            <span className={`text-sm font-medium text-gray-700 ${isRTL ? 'text-right' : 'text-left'}`}>{t('taskTemplateCreate.requiresApproval')}</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="requiresApproval"
                checked={formData.requiresApproval}
                onChange={handleInputChange}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary/50 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>
          <div className={`flex items-center justify-between ${isRTL ? '' : ''}`}>
            <span className={`text-sm font-medium text-gray-700 ${isRTL ? 'text-right' : 'text-left'}`}>{t('taskTemplateCreate.requiresFileUpload')}</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="requiresFileUpload"
                checked={formData.requiresFileUpload}
                onChange={handleInputChange}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary/50 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="allowedFileTypes">
              {t('taskTemplateCreate.allowedFileTypes')}
            </label>
            <select
              id="allowedFileTypes"
              name="allowedFileTypes"
              value={formData.allowedFileTypes}
              onChange={handleInputChange}
              disabled={!formData.requiresFileUpload}
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3 disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              {fileTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="defaultPriority">
              {t('taskTemplateCreate.defaultPriority')}
            </label>
            <select
              id="defaultPriority"
              name="defaultPriority"
              value={formData.defaultPriority}
              onChange={handleInputChange}
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
            >
              {priorityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={`flex justify-end space-x-4 pt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button
            type="button"
            onClick={handleCancel}
            className="px-6 py-3 rounded-lg text-sm font-bold bg-gray-200 text-gray-800 hover:bg-gray-300 transition-colors"
          >
            {t('taskTemplateCreate.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 rounded-lg text-sm font-bold bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? t('taskTemplateCreate.creating') : t('taskTemplateCreate.createTemplate')}
          </button>
        </div>
      </form>

      {/* Category Create Modal */}
      <CategoryCreateModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onCategoryCreated={handleCategoryCreated}
      />
    </div>
  );
};

export default TaskTemplateCreate;
