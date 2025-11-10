import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiService, handleApiError } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

interface InvitationDto {
  id: string;
  createdAt: string;
  updatedAt?: string | null;
  invitationCode?: string | null;
  status: number; // InvitationStatus enum
  expiresAt: string;
  acceptedAt?: string | null;
  rejectedAt?: string | null;
  familyId: string;
  familyName?: string | null;
  invitedUserId?: string | null;
  invitedUserEmail?: string | null;
  invitedRole: number;
  relationshipType: number;
  message?: string | null;
}

const FamilyInvitation = () => {
  const { invitationId } = useParams<{ invitationId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isRTL } = useLanguage();

  const [invitation, setInvitation] = useState<InvitationDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInvitation = async () => {
      if (!invitationId) {
        setError("Invitation ID is required");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // First, try to get invitation from notification data if available
        // Otherwise, we'll need to get it from the API
        // For now, we'll use the invitationId directly
        // The familyId should come from the notification data field
        
        // Since we don't have the familyId yet, we might need to get it from localStorage
        // or pass it as a query parameter
        const urlParams = new URLSearchParams(window.location.search);
        const familyId = urlParams.get('familyId');

        if (!familyId) {
          setError("Family ID is required");
          setIsLoading(false);
          return;
        }

        // Get invitation details using API service
        const invitationData = await apiService.getInvitation(familyId, invitationId);
        setInvitation(invitationData);
      } catch (err) {
        console.error('Error fetching invitation:', err);
        setError(err instanceof Error ? err.message : 'Failed to load invitation');
      } finally {
        setIsLoading(false);
      }
    };

    fetchInvitation();
  }, [invitationId]);

  const handleAccept = async () => {
    if (!invitation || !invitation.familyId) {
      toast({
        title: "Error",
        description: "Invalid invitation data",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsProcessing(true);
      await apiService.acceptInvitation(invitation.familyId, invitation.id);

      toast({
        title: "Invitation Accepted",
        description: `You have successfully joined ${invitation.familyName || 'the family'}!`,
      });

      // Navigate to family tree
      navigate('/family-tree');
    } catch (err) {
      console.error('Error accepting invitation:', err);
      toast({
        title: "Error",
        description: handleApiError(err),
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!invitation || !invitation.familyId) {
      toast({
        title: "Error",
        description: "Invalid invitation data",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsProcessing(true);
      await apiService.rejectInvitation(invitation.familyId, invitation.id);

      toast({
        title: "Invitation Rejected",
        description: "You have rejected the family invitation.",
      });

      // Navigate back
      navigate(-1);
    } catch (err) {
      console.error('Error rejecting invitation:', err);
      toast({
        title: "Error",
        description: handleApiError(err),
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading invitation...</p>
        </div>
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4 max-w-md mx-auto p-6">
          <span className="material-symbols-outlined text-red-500 text-4xl">error</span>
          <p className="text-gray-600 dark:text-gray-300 text-center">{error || "Failed to load invitation"}</p>
          <Button onClick={() => navigate(-1)} variant="outline">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const isExpired = new Date(invitation.expiresAt) < new Date();
  const isAccepted = invitation.status === 2; // Assuming 2 is Accepted
  const isRejected = invitation.status === 3; // Assuming 3 is Rejected

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary-600 dark:text-primary-400 text-4xl">
              group_add
            </span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            {isRTL ? 'دعوة عائلية' : 'Family Invitation'}
          </h1>
          {invitation.familyName && (
            <p className="text-xl text-gray-600 dark:text-gray-400">
              {isRTL ? `دعوة للانضمام إلى عائلة ${invitation.familyName}` : `Invitation to join ${invitation.familyName}`}
            </p>
          )}
        </div>

        {/* Invitation Details */}
        <div className="space-y-4 mb-8">
          {invitation.message && (
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <p className="text-gray-700 dark:text-gray-300">{invitation.message}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                {isRTL ? 'تاريخ الإنشاء' : 'Created At'}
              </p>
              <p className="text-gray-900 dark:text-gray-100">
                {new Date(invitation.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                {isRTL ? 'تاريخ الانتهاء' : 'Expires At'}
              </p>
              <p className={`${isExpired ? 'text-red-600' : 'text-gray-900'} dark:text-gray-100`}>
                {new Date(invitation.expiresAt).toLocaleDateString()}
              </p>
            </div>
            {invitation.invitationCode && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  {isRTL ? 'رمز الدعوة' : 'Invitation Code'}
                </p>
                <p className="text-gray-900 dark:text-gray-100 font-mono">
                  {invitation.invitationCode}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Status Messages */}
        {isExpired && !isAccepted && !isRejected && (
          <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <p className="text-yellow-800 dark:text-yellow-200 text-center">
              {isRTL ? 'انتهت صلاحية هذه الدعوة' : 'This invitation has expired'}
            </p>
          </div>
        )}

        {isAccepted && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="text-green-800 dark:text-green-200 text-center">
              {isRTL ? 'تم قبول هذه الدعوة' : 'This invitation has been accepted'}
            </p>
          </div>
        )}

        {isRejected && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-800 dark:text-red-200 text-center">
              {isRTL ? 'تم رفض هذه الدعوة' : 'This invitation has been rejected'}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        {!isAccepted && !isRejected && !isExpired && (
          <div className={`flex gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <Button
              onClick={handleReject}
              disabled={isProcessing}
              variant="outline"
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                  {isRTL ? 'جاري المعالجة...' : 'Processing...'}
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined mr-2">close</span>
                  {isRTL ? 'رفض' : 'Reject'}
                </>
              )}
            </Button>
            <Button
              onClick={handleAccept}
              disabled={isProcessing}
              className="flex-1 bg-primary-600 hover:bg-primary-700"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {isRTL ? 'جاري المعالجة...' : 'Processing...'}
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined mr-2">check</span>
                  {isRTL ? 'قبول' : 'Accept'}
                </>
              )}
            </Button>
          </div>
        )}

        {(isAccepted || isRejected || isExpired) && (
          <div className="flex justify-center">
            <Button onClick={() => navigate('/family-tree')} variant="outline">
              {isRTL ? 'العودة إلى شجرة العائلة' : 'Back to Family Tree'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FamilyInvitation;

