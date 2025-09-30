import { useState } from "react";
import { apiService, ApprovalStatus, CreateTaskApprovalDto, TaskListDto, handleApiError } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

interface TaskApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: TaskListDto | null;
  onApprovalSubmitted: () => void;
}

const TaskApprovalModal = ({ isOpen, onClose, task, onApprovalSubmitted }: TaskApprovalModalProps) => {
  const { toast } = useToast();
  const [selectedStatus, setSelectedStatus] = useState<ApprovalStatus | null>(null);
  const [comments, setComments] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!task || !selectedStatus) {
      toast({
        title: "Validation Error",
        description: "Please select an approval status.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const approvalData: CreateTaskApprovalDto = {
        taskId: task.id,
        status: selectedStatus,
        comments: comments.trim() || null,
      };

      await apiService.createTaskApproval(approvalData);
      
      toast({
        title: "Approval Submitted",
        description: `Task has been ${getStatusLabel(selectedStatus).toLowerCase()}.`,
      });

      // Reset form
      setSelectedStatus(null);
      setComments("");
      
      // Close modal and refresh data
      onClose();
      onApprovalSubmitted();
    } catch (error) {
      console.error('Error submitting approval:', error);
      toast({
        title: "Error",
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setSelectedStatus(null);
      setComments("");
      onClose();
    }
  };

  const getStatusLabel = (status: ApprovalStatus): string => {
    switch (status) {
      case ApprovalStatus.Approved:
        return "Approved";
      case ApprovalStatus.Rejected:
        return "Rejected";
      case ApprovalStatus.NeedsRevision:
        return "Needs Revision";
      default:
        return "Unknown";
    }
  };

  const getStatusColor = (status: ApprovalStatus): string => {
    switch (status) {
      case ApprovalStatus.Approved:
        return "text-green-600 bg-green-100";
      case ApprovalStatus.Rejected:
        return "text-red-600 bg-red-100";
      case ApprovalStatus.NeedsRevision:
        return "text-yellow-600 bg-yellow-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  if (!isOpen || !task) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b flex-shrink-0">
          <h3 className="text-lg font-semibold text-gray-900">Task Approval</h3>
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-2xl">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <form id="approval-form" onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Task Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">{task.title || 'Untitled Task'}</h4>
            {task.description && (
              <p className="text-sm text-gray-600 mb-2">{task.description}</p>
            )}
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>Reward: {task.rewardPoints} points</span>
              <span>Penalty: {task.penaltyPoints} points</span>
            </div>
          </div>

          {/* Approval Status Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Approval Status *
            </label>
            <div className="space-y-2">
              {Object.values(ApprovalStatus).filter(value => typeof value === 'number').map((status) => (
                <label key={status} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <input
                    type="radio"
                    name="approvalStatus"
                    value={status}
                    checked={selectedStatus === status}
                    onChange={(e) => setSelectedStatus(Number(e.target.value) as ApprovalStatus)}
                    className="sr-only"
                  />
                  <div className={`w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center ${
                    selectedStatus === status 
                      ? 'border-blue-500 bg-blue-500' 
                      : 'border-gray-300'
                  }`}>
                    {selectedStatus === status && (
                      <div className="w-2 h-2 rounded-full bg-white"></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">
                        {getStatusLabel(status as ApprovalStatus)}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status as ApprovalStatus)}`}>
                        {getStatusLabel(status as ApprovalStatus)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {status === ApprovalStatus.Approved && "Task is completed successfully and approved."}
                      {status === ApprovalStatus.Rejected && "Task is not completed properly and rejected."}
                      {status === ApprovalStatus.NeedsRevision && "Task needs some improvements before approval."}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Comments */}
          <div>
            <label htmlFor="comments" className="block text-sm font-medium text-gray-700 mb-2">
              Comments (Optional)
            </label>
            <textarea
              id="comments"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Add any feedback or comments for the child..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              rows={4}
              disabled={isLoading}
            />
          </div>

          </form>
        </div>

        {/* Action Buttons - Fixed at bottom */}
        <div className="flex items-center gap-3 p-6 border-t bg-white flex-shrink-0">
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="approval-form"
            disabled={!selectedStatus || isLoading}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Submitting...</span>
              </div>
            ) : (
              'Submit Approval'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskApprovalModal;
