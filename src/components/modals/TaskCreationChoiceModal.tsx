import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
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
        title: "Error Loading Templates",
        description: "Could not load templates. Please try again.",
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
        title: "No Template Selected",
        description: "Please select a template to continue.",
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
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900">Create New Task</h3>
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
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary-600 text-xl">edit</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-medium text-gray-900">Create Custom Task</h4>
                  <p className="text-sm text-gray-500">Create a new task from scratch with your own specifications.</p>
                </div>
                <span className="material-symbols-outlined text-gray-400">arrow_forward_ios</span>
              </div>
            </div>

            {/* Template Option */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-green-600 text-xl">content_copy</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-medium text-gray-900">Use Template</h4>
                  <p className="text-sm text-gray-500">Create a task using one of your saved templates.</p>
                </div>
              </div>

              {/* Template Selection */}
              {isLoadingTemplates ? (
                <div className="flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500"></div>
                  <span className="ml-2 text-sm text-gray-600">Loading templates...</span>
                </div>
              ) : templates.length > 0 ? (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select a template:
                  </label>
                  <select
                    value={selectedTemplate}
                    onChange={(e) => setSelectedTemplate(e.target.value)}
                    className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
                  >
                    <option value="">Choose a template...</option>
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
                        Use Selected Template
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-3">No templates available</p>
                  <button
                    onClick={() => {
                      onClose();
                      navigate('/templates/create');
                    }}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Create your first template
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-100 mt-6">
            <button
              onClick={handleCancel}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-200 text-gray-800 hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCreationChoiceModal;
