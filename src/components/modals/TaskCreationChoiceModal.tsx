import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiService, TaskTemplateListDto, handleApiError } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

interface TaskCreationChoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TaskCreationChoiceModal = ({ isOpen, onClose }: TaskCreationChoiceModalProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  const [templates, setTemplates] = useState<TaskTemplateListDto[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");

  // Load templates when modal opens
  useEffect(() => {
    if (isOpen && user?.id) {
      loadTemplates();
    }
  }, [isOpen, user?.id]);

  const loadTemplates = async () => {
    try {
      setIsLoadingTemplates(true);
      const templatesList = await apiService.getTaskTemplates({
        CreatedByUserId: user?.id,
        IsActive: true,
        PageSize: 50
      });
      setTemplates(templatesList);
    } catch (error) {
      console.error('Error loading templates:', error);
      toast({
        title: t('taskCreationChoice.error.loadingTemplates'),
        description: t('taskCreationChoice.error.loadingTemplatesDescription'),
        variant: "destructive",
      });
    } finally {
      setIsLoadingTemplates(false);
    }
  };

  const handleCustomTask = () => {
    onClose();
    navigate('/tasks/create');
  };

  const handleUseTemplate = () => {
    if (!selectedTemplate) {
      toast({
        title: t('taskCreationChoice.error.noTemplateSelected'),
        description: t('taskCreationChoice.error.selectTemplateToContinue'),
        variant: "destructive",
      });
      return;
    }
    onClose();
    navigate(`/tasks/create-from-template?templateId=${selectedTemplate}`);
  };

  const handleCancel = () => {
    setSelectedTemplate("");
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
      <div className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className={`flex items-center justify-between mb-6 ${isRTL ? '' : ''}`}>
            <h3 className={`text-xl font-semibold text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>{t('taskCreationChoice.createNewTask')}</h3>
            <button
              onClick={handleCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          {/* Choice Options */}
          <div className="space-y-6">
            {/* Custom Task Option */}
            <div className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors cursor-pointer" onClick={handleCustomTask}>
              <div className={`flex items-center gap-4 ${isRTL ? '' : ''}`}>
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary-600 text-xl">edit</span>
                </div>
                <div className="flex-1">
                  <h4 className={`text-lg font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>{t('taskCreationChoice.createCustomTask')}</h4>
                  <p className={`text-sm text-gray-500 ${isRTL ? 'text-right' : 'text-left'}`}>{t('taskCreationChoice.createCustomTaskDescription')}</p>
                </div>
                <span className="material-symbols-outlined text-gray-400">{isRTL ? 'arrow_back_ios' : 'arrow_forward_ios'}</span>
              </div>
            </div>

            {/* Template Option */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className={`flex items-center gap-4 mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-green-600 text-xl">content_copy</span>
                </div>
                <div className="flex-1">
                  <h4 className={`text-lg font-medium text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>{t('taskCreationChoice.useTemplate')}</h4>
                  <p className={`text-sm text-gray-500 ${isRTL ? 'text-right' : 'text-left'}`}>{t('taskCreationChoice.useTemplateDescription')}</p>
                </div>
              </div>

              {/* Template Selection */}
              {isLoadingTemplates ? (
                <div className={`flex items-center justify-center py-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500"></div>
                  <span className={`text-sm text-gray-600 ${isRTL ? 'mr-2' : 'ml-2'}`}>{t('taskCreationChoice.loadingTemplates')}</span>
                </div>
              ) : templates.length > 0 ? (
                <div className="space-y-2">
                  <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('taskCreationChoice.selectTemplate')}:
                  </label>
                  <select
                    value={selectedTemplate}
                    onChange={(e) => setSelectedTemplate(e.target.value)}
                    className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
                  >
                    <option value="">{t('taskCreationChoice.chooseTemplate')}</option>
                    {templates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name} {template.categoryName && `(${template.categoryName})`}
                      </option>
                    ))}
                  </select>
                  
                  {selectedTemplate && (
                    <div className="mt-3">
                      <button
                        onClick={handleUseTemplate}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
                      >
                        <span className="material-symbols-outlined text-sm">check</span>
                        {t('taskCreationChoice.useSelectedTemplate')}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className={`text-center py-4 bg-gray-50 rounded-lg ${isRTL ? 'text-right' : 'text-left'}`}>
                  <p className="text-sm text-gray-500 mb-3">{t('taskCreationChoice.noTemplatesAvailable')}</p>
                  <button
                    onClick={() => {
                      onClose();
                      navigate('/templates/create');
                    }}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    {t('taskCreationChoice.createFirstTemplate')}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className={`flex justify-end space-x-3 pt-6 border-t border-gray-100 mt-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button
              onClick={handleCancel}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-200 text-gray-800 hover:bg-gray-300 transition-colors"
            >
              {t('common.cancel')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCreationChoiceModal;
