import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiService, CreateTaskCategoryDto, handleApiError } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

interface CategoryCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCategoryCreated: (category: { id: string; name: string }) => void;
}

interface CategoryForm {
  name: string;
  description: string;
  icon: string;
  color: string;
  isDefault: boolean;
}

const CategoryCreateModal = ({ isOpen, onClose, onCategoryCreated }: CategoryCreateModalProps) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<CategoryForm>({
    name: "",
    description: "",
    icon: "category",
    color: "#3B82F6", // Default blue color
    isDefault: false,
  });

  const iconOptions = [
    { value: "category", label: "Category" },
    { value: "home", label: "Home" },
    { value: "school", label: "School" },
    { value: "favorite", label: "Favorite" },
    { value: "work", label: "Work" },
    { value: "sports", label: "Sports" },
    { value: "music", label: "Music" },
    { value: "book", label: "Book" },
    { value: "star", label: "Star" },
    { value: "check_circle", label: "Check Circle" },
  ];

  const colorOptions = [
    { value: "#3B82F6", label: "Blue", color: "bg-blue-500" },
    { value: "#10B981", label: "Green", color: "bg-green-500" },
    { value: "#F59E0B", label: "Yellow", color: "bg-yellow-500" },
    { value: "#EF4444", label: "Red", color: "bg-red-500" },
    { value: "#8B5CF6", label: "Purple", color: "bg-purple-500" },
    { value: "#F97316", label: "Orange", color: "bg-orange-500" },
    { value: "#06B6D4", label: "Cyan", color: "bg-cyan-500" },
    { value: "#84CC16", label: "Lime", color: "bg-lime-500" },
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
        title: t('categoryCreate.errors.validationError'),
        description: t('categoryCreate.errors.nameRequired'),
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
      const categoryData: CreateTaskCategoryDto = {
        name: formData.name.trim() || null,
        description: formData.description.trim() || null,
        icon: formData.icon || null,
        color: formData.color || null,
        isDefault: formData.isDefault,
      };

      const createdCategory = await apiService.createTaskCategory(categoryData);

      toast({
        title: t('categoryCreate.success.title'),
        description: t('categoryCreate.success.description', { categoryName: formData.name }),
      });

      // Reset form
      setFormData({
        name: "",
        description: "",
        icon: "category",
        color: "#3B82F6",
        isDefault: false,
      });

      // Notify parent component
      onCategoryCreated({
        id: createdCategory.id,
        name: createdCategory.name || formData.name
      });

      // Close modal
      onClose();
    } catch (error) {
      console.error('Error creating category:', error);
      toast({
        title: t('categoryCreate.error.title'),
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    // Reset form
    setFormData({
      name: "",
      description: "",
      icon: "category",
      color: "#3B82F6",
      isDefault: false,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={handleCancel}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className={`flex items-center justify-between mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <h3 className={`text-lg font-semibold text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>{t('categoryCreate.createNewCategory')}</h3>
            <button
              onClick={handleCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Category Name */}
            <div>
              <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="name">
                {t('categoryCreate.categoryName')} *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder={t('categoryCreate.categoryNamePlaceholder')}
                className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="description">
                {t('categoryCreate.description')}
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder={t('categoryCreate.descriptionPlaceholder')}
                rows={2}
                className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
              />
            </div>

            {/* Icon and Color */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="icon">
                  {t('categoryCreate.icon')}
                </label>
                <select
                  id="icon"
                  name="icon"
                  value={formData.icon}
                  onChange={handleInputChange}
                  className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
                >
                  {iconOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {t(`categoryCreate.icons.${option.value}`)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="color">
                  {t('categoryCreate.color')}
                </label>
                <select
                  id="color"
                  name="color"
                  value={formData.color}
                  onChange={handleInputChange}
                  className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
                >
                  {colorOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {t(`categoryCreate.colors.${option.label.toLowerCase()}`)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Preview */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                  style={{ backgroundColor: formData.color }}
                >
                  <span className="material-symbols-outlined text-sm">{formData.icon}</span>
                </div>
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <p className="font-medium text-gray-900">
                    {formData.name || t('categoryCreate.categoryName')}
                  </p>
                  {formData.description && (
                    <p className="text-sm text-gray-500">{formData.description}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Default Category */}
            <div className={`flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
              <span className={`text-sm font-medium text-gray-700 ${isRTL ? 'text-right' : 'text-left'}`}>{t('categoryCreate.setAsDefault')}</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={formData.isDefault}
                  onChange={handleInputChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary/50 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>

            {/* Actions */}
            <div className={`flex justify-end space-x-3 pt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-200 text-gray-800 hover:bg-gray-300 transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? t('categoryCreate.creating') : t('categoryCreate.createCategory')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CategoryCreateModal;
