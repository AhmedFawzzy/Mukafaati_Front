import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { apiService, CreateTaskFromTemplateDto, TaskTemplateDto, ChildListDto, handleApiError } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

interface TaskFromTemplateForm {
  assignedToUserId: string;
  customTitle: string;
  dueDate: string;
  useHijriCalendar: boolean;
}

const TaskCreateFromTemplate = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  
  const [template, setTemplate] = useState<TaskTemplateDto | null>(null);
  const [children, setChildren] = useState<ChildListDto[]>([]);
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(true);
  const [isLoadingChildren, setIsLoadingChildren] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<TaskFromTemplateForm>({
    assignedToUserId: "",
    customTitle: "",
    dueDate: "",
    useHijriCalendar: false,
  });

  const templateId = searchParams.get('templateId');

  // Load template and children when component mounts
  useEffect(() => {
    const loadData = async () => {
      if (!templateId || !user?.id) return;

      try {
        // Load template and children in parallel
        const [templateData, childrenData] = await Promise.all([
          apiService.getTaskTemplate(templateId),
          apiService.getChildrenList(user.id)
        ]);

        setTemplate(templateData);
        setChildren(childrenData);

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
          title: "Error Loading Data",
          description: handleApiError(error),
          variant: "destructive",
        });
      } finally {
        setIsLoadingTemplate(false);
        setIsLoadingChildren(false);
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
        title: "Validation Error",
        description: "Please select a child to assign the task to.",
        variant: "destructive",
      });
      return false;
    }

    if (!formData.customTitle.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a task title.",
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
      };

      await apiService.createTaskFromTemplate(templateId, taskData);
      
      toast({
        title: "Task Created Successfully! ✅",
        description: `"${formData.customTitle}" has been created from template.`,
      });

      // Reset form
      setFormData({
        assignedToUserId: children.length > 0 ? children[0].id : "",
        customTitle: template?.name || "",
        dueDate: "",
        useHijriCalendar: false,
      });

      navigate("/tasks");
    } catch (error) {
      console.error('Error creating task from template:', error);
      toast({
        title: "Error Creating Task",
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
  if (isLoadingTemplate || isLoadingChildren) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          <span className="ml-3 text-gray-600">Loading template and children...</span>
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
          <h3 className="text-lg font-medium text-gray-900 mb-2">Template Not Found</h3>
          <p className="text-gray-500 text-sm mb-6">
            The template you're trying to use could not be found or is no longer available.
          </p>
          <button
            onClick={handleCancel}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            Back to Tasks
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Create Task from Template</h2>
        <p className="text-gray-600 mt-2 text-base sm:text-lg">
          Create a new task using the "{template.name}" template.
        </p>
      </header>

      {/* Template Preview */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">Template Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium text-blue-800">Name:</span>
            <span className="ml-2 text-blue-700">{template.name}</span>
          </div>
          <div>
            <span className="font-medium text-blue-800">Category:</span>
            <span className="ml-2 text-blue-700">{template.categoryName || 'No Category'}</span>
          </div>
          <div>
            <span className="font-medium text-blue-800">Reward Points:</span>
            <span className="ml-2 text-green-600 font-medium">+{template.defaultRewardPoints}</span>
          </div>
          <div>
            <span className="font-medium text-blue-800">Penalty Points:</span>
            <span className="ml-2 text-red-600 font-medium">-{template.defaultPenaltyPoints}</span>
          </div>
          {template.description && (
            <div className="md:col-span-2">
              <span className="font-medium text-blue-800">Description:</span>
              <p className="mt-1 text-blue-700">{template.description}</p>
            </div>
          )}
          {template.instructions && (
            <div className="md:col-span-2">
              <span className="font-medium text-blue-800">Instructions:</span>
              <p className="mt-1 text-blue-700">{template.instructions}</p>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 sm:p-8 rounded-xl shadow-md border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="assignedToUserId">
              Assign to Child *
            </label>
            <select
              id="assignedToUserId"
              name="assignedToUserId"
              value={formData.assignedToUserId}
              onChange={handleInputChange}
              className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
              required
            >
              <option value="">Select a child...</option>
              {children.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.fullName || child.firstName || 'Child'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="dueDate">
              Due Date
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
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="customTitle">
            Task Title *
          </label>
          <input
            type="text"
            id="customTitle"
            name="customTitle"
            value={formData.customTitle}
            onChange={handleInputChange}
            placeholder="Enter a custom title for this task"
            className="w-full bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-primary focus:border-primary block p-3"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            You can customize the task title or keep the template's default name.
          </p>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <label className="text-sm font-medium text-gray-700" htmlFor="useHijriCalendar">
              Use Hijri Calendar
            </label>
            <p className="text-xs text-gray-500">Use Islamic calendar for due date calculations</p>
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

        <div className="flex justify-end space-x-4 pt-4">
          <button
            type="button"
            onClick={handleCancel}
            className="px-6 py-3 rounded-lg text-sm font-bold bg-gray-200 text-gray-800 hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 rounded-lg text-sm font-bold bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? "Creating..." : "Create Task"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TaskCreateFromTemplate;
