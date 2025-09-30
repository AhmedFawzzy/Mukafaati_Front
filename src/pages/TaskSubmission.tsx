import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiService, TaskDto, FileType, CreateTaskSubmissionDto, handleApiError } from "@/services/api";

const TaskSubmission = () => {
  const navigate = useNavigate();
  const { taskId } = useParams<{ taskId: string }>();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [task, setTask] = useState<TaskDto | null>(null);
  const [submissionText, setSubmissionText] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTask, setIsLoadingTask] = useState(true);

  // Load task details when component mounts
  useEffect(() => {
    const loadTask = async () => {
      if (!taskId) {
        navigate("/tasks");
        return;
      }
      
      try {
        setIsLoadingTask(true);
        const taskData = await apiService.getTask(taskId);
        setTask(taskData);
      } catch (error) {
        console.error('Error loading task:', error);
        toast({
          title: "Error Loading Task",
          description: handleApiError(error),
          variant: "destructive",
        });
        navigate("/tasks");
      } finally {
        setIsLoadingTask(false);
      }
    };

    loadTask();
  }, [taskId, navigate, toast]);

  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Validate that it's an audio file
      const fileType = getFileTypeFromMimeType(selectedFile.type);
      if (fileType !== FileType.Audio && fileType !== FileType.Record) {
        setErrors(prev => ({
          ...prev,
          audioFile: "Please select an audio file"
        }));
        return;
      }
      
      setAudioFile(selectedFile);
      setErrors(prev => ({ ...prev, audioFile: "" }));
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Validate that it's an image file
      const fileType = getFileTypeFromMimeType(selectedFile.type);
      if (fileType !== FileType.Image) {
        setErrors(prev => ({
          ...prev,
          imageFile: "Please select an image file"
        }));
        return;
      }
      
      setImageFile(selectedFile);
      setErrors(prev => ({ ...prev, imageFile: "" }));
    }
  };

  const getFileTypeFromMimeType = (mimeType: string): FileType => {
    if (mimeType.startsWith('image/')) return FileType.Image;
    if (mimeType.startsWith('audio/')) return FileType.Audio;
    if (mimeType.startsWith('video/')) return FileType.Video;
    if (mimeType.includes('pdf') || mimeType.includes('document') || mimeType.includes('text')) return FileType.Document;
    return FileType.Document; // Default to Document for unknown types
  };

  const parseAllowedFileTypes = (allowedFileTypes: FileType[] | null | undefined): FileType[] => {
    if (!allowedFileTypes || !Array.isArray(allowedFileTypes)) {
      return [];
    }
    
    return allowedFileTypes.filter(type => typeof type === 'number' && !isNaN(type)) as FileType[];
  };

  const getFileTypeLabel = (fileType: FileType): string => {
    switch (fileType) {
      case FileType.Audio: return "Audio";
      case FileType.Image: return "Image";
      case FileType.Video: return "Video";
      case FileType.Document: return "Document";
      case FileType.Record: return "Audio Recording";
      default: return "Unknown";
    }
  };

  const getFileInputAccept = (allowedFileTypes: FileType[]): string => {
    const acceptTypes: string[] = [];
    
    allowedFileTypes.forEach(type => {
      switch (type) {
        case FileType.Audio:
        case FileType.Record:
          acceptTypes.push('audio/*');
          break;
        case FileType.Image:
          acceptTypes.push('image/*');
          break;
        case FileType.Video:
          acceptTypes.push('video/*');
          break;
        case FileType.Document:
          acceptTypes.push('.pdf', '.doc', '.docx', '.txt');
          break;
      }
    });
    
    return acceptTypes.join(',');
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    // Check if task requires file uploads and validate based on allowed file types
    if (task?.requiresFileUpload) {
      const allowedTypes = parseAllowedFileTypes(task.allowedFileTypes);
      if (allowedTypes.includes(FileType.Audio) && !audioFile) {
        newErrors.audioFile = "Audio file upload is required for this task";
      }
      if (allowedTypes.includes(FileType.Image) && !imageFile) {
        newErrors.imageFile = "Image file upload is required for this task";
      }
    }

    if (task?.requiresApproval && !submissionText.trim()) {
      newErrors.submissionText = "Please provide details about your completion";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!task || !validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Check which files are allowed and prepare them for upload
      const allowedTypes = parseAllowedFileTypes(task.allowedFileTypes);
      let audioFileToUpload: File | undefined = undefined;
      let imageFileToUpload: File | undefined = undefined;

      // Prepare audio file if present and allowed
      if (audioFile && allowedTypes.includes(FileType.Audio)) {
        audioFileToUpload = audioFile;
      }

      // Prepare image file if present and allowed
      if (imageFile && allowedTypes.includes(FileType.Image)) {
        imageFileToUpload = imageFile;
      }

      // Create the task submission with files using the with-files endpoint
      await apiService.createTaskSubmissionWithFiles(
        task.id,
        submissionText.trim() || null,
        audioFileToUpload,
        imageFileToUpload
      );

      toast({
        title: "Task Submitted Successfully! 🎉",
        description: "Your task submission has been recorded.",
      });

      navigate("/tasks");
    } catch (error) {
      console.error('Error submitting task:', error);
      toast({
        title: "Error Submitting Task",
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/tasks");
  };

  if (isLoadingTask) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          <span className="ml-3 text-gray-600">Loading task...</span>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-8">
          <h2 className="text-xl font-semibold text-gray-900">Task not found</h2>
          <p className="text-gray-600 mt-2">The task you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate("/tasks")}
            className="mt-4 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            Back to Tasks
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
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
        <div className="mb-4 inline-flex items-center justify-center rounded-full bg-blue-100 p-3 text-blue-600">
          <span className="material-symbols-outlined text-2xl">assignment_turned_in</span>
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-gray-900">
          Submit Task
        </h1>
        <p className="mt-2 text-sm sm:text-base lg:text-lg text-blue-600">
          Complete your task and submit your work.
        </p>
      </div>

      {/* Task Information */}
      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Task Details</h2>
        <div className="space-y-3">
          <div>
            <span className="font-medium text-gray-700">Title:</span>
            <span className="ml-2 text-gray-900">{task.title}</span>
          </div>
          {task.description && (
            <div>
              <span className="font-medium text-gray-700">Description:</span>
              <p className="mt-1 text-gray-900">{task.description}</p>
            </div>
          )}
          {task.instructions && (
            <div>
              <span className="font-medium text-gray-700">Instructions:</span>
              <p className="mt-1 text-gray-900">{task.instructions}</p>
            </div>
          )}
          <div className="flex flex-wrap gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">Reward Points:</span>
              <span className="ml-1 text-green-600 font-semibold">{task.rewardPoints}</span>
            </div>
            {task.estimatedDurationMinutes && (
              <div>
                <span className="font-medium text-gray-700">Estimated Duration:</span>
                <span className="ml-1 text-gray-900">{task.estimatedDurationMinutes} minutes</span>
              </div>
            )}
            {task.dueDate && (
              <div>
                <span className="font-medium text-gray-700">Due Date:</span>
                <span className="ml-1 text-gray-900">{new Date(task.dueDate).toLocaleDateString()}</span>
              </div>
            )}
          </div>
          {parseAllowedFileTypes(task.allowedFileTypes).length > 0 && (
            <div>
              <span className="font-medium text-gray-700">Allowed File Types:</span>
              <span className="ml-2 text-gray-900">
                {parseAllowedFileTypes(task.allowedFileTypes).map(type => getFileTypeLabel(type)).join(', ')}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Submission Form */}
      <div className="rounded-lg border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Submission Text */}
          {task.requiresApproval && (
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2" htmlFor="submissionText">
                Task Completion Details
              </label>
              <textarea
                id="submissionText"
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                placeholder="Describe how you completed the task, what you learned, or any reflections..."
                rows={4}
                className="block w-full rounded-lg border-gray-300 bg-gray-50 px-4 py-3 placeholder:text-gray-500 focus:border-primary-500 focus:ring-primary-500 text-gray-900"
              />
              {errors.submissionText && (
                <p className="mt-1 text-sm text-red-600">{errors.submissionText}</p>
              )}
            </div>
          )}

          {/* Audio File Upload */}
          {task.requiresFileUpload && parseAllowedFileTypes(task.allowedFileTypes).includes(FileType.Audio) && (
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2" htmlFor="audioFile">
                Upload Audio File
                <span className="text-gray-500 ml-1">(MP3, WAV, M4A, etc.)</span>
              </label>
              <input
                id="audioFile"
                type="file"
                accept="audio/*"
                onChange={handleAudioFileChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
              />
              {audioFile && (
                <div className="mt-2 text-sm text-gray-600">
                  Selected: {audioFile.name} ({(audioFile.size / 1024 / 1024).toFixed(2)} MB)
                </div>
              )}
              {errors.audioFile && (
                <p className="mt-1 text-sm text-red-600">{errors.audioFile}</p>
              )}
            </div>
          )}

          {/* Image File Upload */}
          {task.requiresFileUpload && parseAllowedFileTypes(task.allowedFileTypes).includes(FileType.Image) && (
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2" htmlFor="imageFile">
                Upload Image File
                <span className="text-gray-500 ml-1">(JPG, PNG, GIF, etc.)</span>
              </label>
              <input
                id="imageFile"
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
              />
              {imageFile && (
                <div className="mt-2 text-sm text-gray-600">
                  Selected: {imageFile.name} ({(imageFile.size / 1024 / 1024).toFixed(2)} MB)
                </div>
              )}
              {errors.imageFile && (
                <p className="mt-1 text-sm text-red-600">{errors.imageFile}</p>
              )}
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
              disabled={isLoading}
              className="w-full sm:w-auto rounded-lg bg-primary-500 px-6 py-3 text-sm font-bold text-white hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Submitting...
                </div>
              ) : (
                "Submit Task"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskSubmission;
