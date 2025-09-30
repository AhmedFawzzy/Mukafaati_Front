import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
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
          title: "Error Loading Children",
          description: "Could not load children list. Please try again.",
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
      newErrors.taskName = "Task name is required";
    }

    if (!formData.assignedToUserId) {
      newErrors.assignedToUserId = "Please select a child to assign this task to";
    }

    if (!formData.rewardValue || parseInt(formData.rewardValue) <= 0) {
      newErrors.rewardValue = "Please enter a valid reward value";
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
        title: "Task Created Successfully! ✅",
        description: `"${formData.taskName}" has been added to the task list.`,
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

  return (
    <div className="w-full">
      {/* Back Button */}
      <div className="mb-4">
        <button
          onClick={() => navigate("/tasks")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <span className="material-symbols-outlined">arrow_back</span>
          <span>Back to Tasks</span>
        </button>
      </div>

      {/* Header Section */}
      <div className="mb-6 sm:mb-8 text-center">
        <div className="mb-4 inline-flex items-center justify-center rounded-full bg-green-100 p-3 text-green-600">
          <span className="material-symbols-outlined text-2xl">assignment_add</span>
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-gray-900">
          Create a New Task
        </h1>
        <p className="mt-2 text-sm sm:text-base lg:text-lg text-green-600">
          Set up a new task for your child to complete and earn rewards.
        </p>
      </div>

      {/* Form Container */}
      <div className="rounded-lg border border-green-200 bg-white p-4 sm:p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Child Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-900" htmlFor="assignedToUserId">
              Assign to Child
            </label>
            <div className="mt-1">
              {isLoadingChildren ? (
                <div className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 text-gray-500">
                  Loading children...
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
                  <option value="">Select a child</option>
                  {children.map((child) => (
                    <option key={child.id} value={child.id}>
                      {child.fullName || child.firstName || 'Child'}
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
            <label className="block text-sm font-medium text-gray-900" htmlFor="taskName">
              Task Name
            </label>
            <div className="mt-1">
              <input
                className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                id="taskName"
                name="taskName"
                placeholder="e.g., Quran Memorization"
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
            <label className="block text-sm font-medium text-gray-900" htmlFor="description">
              Description (Optional)
            </label>
            <div className="mt-1">
              <textarea
                className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                id="description"
                name="description"
                placeholder="Describe what needs to be done..."
                rows={3}
                value={formData.description}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Instructions */}
          <div>
            <label className="block text-sm font-medium text-gray-900" htmlFor="instructions">
              Instructions (Optional)
            </label>
            <div className="mt-1">
              <textarea
                className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                id="instructions"
                name="instructions"
                placeholder="Step-by-step instructions..."
                rows={3}
                value={formData.instructions}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Template Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-900" htmlFor="template">
              Select Template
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
                    {template}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Repetition */}
          <div>
            <label className="block text-sm font-medium text-gray-900" htmlFor="repetition">
              Repetition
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
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Reward Settings Grid */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-3">
            {/* Reward Type */}
            <div>
              <label className="block text-sm font-medium text-gray-900" htmlFor="rewardType">
                Reward Type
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
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Reward Value */}
            <div>
              <label className="block text-sm font-medium text-gray-900" htmlFor="rewardValue">
                Reward Value
              </label>
              <div className="mt-1">
                <input
                  className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                  id="rewardValue"
                  name="rewardValue"
                  placeholder="e.g., 100"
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
              <label className="block text-sm font-medium text-gray-900" htmlFor="penaltyValue">
                Penalty Value
              </label>
              <div className="mt-1">
                <input
                  className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                  id="penaltyValue"
                  name="penaltyValue"
                  placeholder="e.g., 10"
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
              <label className="block text-sm font-medium text-gray-900" htmlFor="priority">
                Priority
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
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-sm font-medium text-gray-900" htmlFor="dueDate">
                Due Date (Optional)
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
              <label className="block text-sm font-medium text-gray-900" htmlFor="estimatedDurationMinutes">
                Estimated Duration (minutes)
              </label>
              <div className="mt-1">
                <input
                  className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                  id="estimatedDurationMinutes"
                  name="estimatedDurationMinutes"
                  placeholder="e.g., 30"
                  type="number"
                  min="1"
                  value={formData.estimatedDurationMinutes}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Custom Title */}
            <div>
              <label className="block text-sm font-medium text-gray-900" htmlFor="customTitle">
                Custom Title (Optional)
              </label>
              <div className="mt-1">
                <input
                  className="block w-full rounded-lg border-green-200 bg-green-50 px-4 py-3 placeholder:text-green-600 focus:border-green-500 focus:ring-green-500 text-gray-900"
                  id="customTitle"
                  name="customTitle"
                  placeholder="Custom title for this task instance"
                  type="text"
                  value={formData.customTitle}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Task Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Task Options</h3>
            
            <div className="flex items-center">
              <input
                id="requiresApproval"
                name="requiresApproval"
                type="checkbox"
                checked={formData.requiresApproval}
                onChange={handleChange}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <label htmlFor="requiresApproval" className="ml-2 block text-sm text-gray-900">
                Requires approval before completion
              </label>
            </div>

            <div className="flex items-center">
              <input
                id="requiresFileUpload"
                name="requiresFileUpload"
                type="checkbox"
                checked={formData.requiresFileUpload}
                onChange={handleChange}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <label htmlFor="requiresFileUpload" className="ml-2 block text-sm text-gray-900">
                Requires file upload (photo, video, audio)
              </label>
            </div>

            <div className="flex items-center">
              <input
                id="useHijriCalendar"
                name="useHijriCalendar"
                type="checkbox"
                checked={formData.useHijriCalendar}
                onChange={handleChange}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <label htmlFor="useHijriCalendar" className="ml-2 block text-sm text-gray-900">
                Use Hijri calendar for due dates
              </label>
            </div>
          </div>

          {/* File Type Selection - Only show when file upload is required */}
          {formData.requiresFileUpload && (
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Allowed File Types
              </label>
              <div className="space-y-2">
                {fileTypeOptions.map((option) => (
                  <div key={option.value} className="flex items-center">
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
                    <label htmlFor={`fileType-${option.value}`} className="ml-2 block text-sm text-gray-900">
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 sm:gap-4 pt-4">
            <button
              type="button"
              onClick={handleCancel}
              className="w-full sm:w-auto rounded-lg bg-gray-100 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto rounded-lg bg-primary-500 px-6 py-3 text-sm font-bold text-white hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating...
                </div>
              ) : (
                "Create Task"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskCreate;
