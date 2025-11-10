import { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiService, UserResponse, CreateInvitationDto, handleApiError } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

// Family Role enum
enum FamilyRole {
  Owner = 1,
  Member = 2,
  Watcher = 3,
  Reviewer = 4,
}

// Relation Type enum
enum RelationType {
  Parent = 1,
  Child = 2,
  Spouse = 3,
  Sibling = 4,
  Grandparent = 5,
  Grandchild = 6,
  Uncle = 7,
  Aunt = 8,
  Nephew = 9,
  Niece = 10,
  Cousin = 11,
  ParentInLaw = 12,
  ChildInLaw = 13,
  SiblingInLaw = 14,
  Other = 99,
}

interface InviteMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInviteSubmit?: (invitationData: CreateInvitationDto) => void;
}

const InviteMemberModal = ({ isOpen, onClose, onInviteSubmit }: InviteMemberModalProps) => {
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  const [step, setStep] = useState<'search' | 'form'>('search');
  const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<UserResponse[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // Form state
  const [invitedRole, setInvitedRole] = useState<number>(FamilyRole.Member);
  const [relationshipType, setRelationshipType] = useState<number>(RelationType.Sibling);
  const [message, setMessage] = useState<string>("");
  const [expirationDays, setExpirationDays] = useState<number>(7);
  
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced search function
  const performSearch = useCallback(async (query: string) => {
    if (!query || query.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      setIsSearching(true);
      const results = await apiService.searchUsers(query);
      setSearchResults(results);
    } catch (error) {
      console.error('Error searching users:', error);
      toast({
        title: t('common.error'),
        description: handleApiError(error),
        variant: "destructive",
      });
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [toast, t]);

  // Handle search input with debouncing
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      performSearch(searchQuery);
    }, 300);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [searchQuery, performSearch]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setStep('search');
      setSelectedUser(null);
      setSearchQuery("");
      setSearchResults([]);
      setIsSearching(false);
      setInvitedRole(FamilyRole.Member);
      setRelationshipType(RelationType.Sibling);
      setMessage("");
      setExpirationDays(7);
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    }
  }, [isOpen]);

  const handleUserSelect = (user: UserResponse) => {
    if (!user.email) {
      toast({
        title: "Error",
        description: "User email is required",
        variant: "destructive",
      });
      return;
    }
    setSelectedUser(user);
    setStep('form');
  };

  const handleBackToSearch = () => {
    setStep('search');
    setSelectedUser(null);
  };

  const handleSubmit = () => {
    if (!selectedUser?.email) {
      toast({
        title: "Error",
        description: "User email is required",
        variant: "destructive",
      });
      return;
    }

    if (expirationDays < 1 || expirationDays > 365) {
      toast({
        title: "Error",
        description: "Expiration days must be between 1 and 365",
        variant: "destructive",
      });
      return;
    }

    const invitationData: CreateInvitationDto = {
      invitedEmail: selectedUser.email,
      invitedRole: invitedRole,
      relationshipType: relationshipType,
      message: message.trim() || null,
      expirationDays: expirationDays,
    };

    if (onInviteSubmit) {
      onInviteSubmit(invitationData);
    }
    onClose();
  };

  const getUserDisplayName = (user: UserResponse): string => {
    const firstName = user.firstName || "";
    const lastName = user.lastName || "";
    if (firstName || lastName) {
      return `${firstName} ${lastName}`.trim();
    }
    return user.email || "Unknown User";
  };

  const getUserRoleDisplay = (user: UserResponse): string => {
    if (isRTL && user.arabicRole) {
      return user.arabicRole;
    }
    return user.role || "User";
  };

  const getRoleLabel = (role: FamilyRole): string => {
    switch (role) {
      case FamilyRole.Owner:
        return "Owner";
      case FamilyRole.Member:
        return "Member";
      case FamilyRole.Watcher:
        return "Watcher";
      case FamilyRole.Reviewer:
        return "Reviewer";
      default:
        return "Member";
    }
  };

  const getRelationshipLabel = (type: RelationType): string => {
    switch (type) {
      case RelationType.Parent:
        return "Parent";
      case RelationType.Child:
        return "Child";
      case RelationType.Spouse:
        return "Spouse";
      case RelationType.Sibling:
        return "Sibling";
      case RelationType.Grandparent:
        return "Grandparent";
      case RelationType.Grandchild:
        return "Grandchild";
      case RelationType.Uncle:
        return "Uncle";
      case RelationType.Aunt:
        return "Aunt";
      case RelationType.Nephew:
        return "Nephew";
      case RelationType.Niece:
        return "Niece";
      case RelationType.Cousin:
        return "Cousin";
      case RelationType.ParentInLaw:
        return "Parent-in-Law";
      case RelationType.ChildInLaw:
        return "Child-in-Law";
      case RelationType.SiblingInLaw:
        return "Sibling-in-Law";
      case RelationType.Other:
        return "Other";
      default:
        return "Sibling";
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={`max-w-2xl max-h-[90vh] overflow-y-auto ${isRTL ? 'text-right' : 'text-left'}`}>
        <DialogHeader>
          <DialogTitle>
            {step === 'search' ? t('familyTree.inviteMember') : 'Invitation Details'}
          </DialogTitle>
          <DialogDescription>
            {step === 'search' 
              ? t('familyTree.searchUsers')
              : `Invite ${selectedUser ? getUserDisplayName(selectedUser) : 'user'} to your family`
            }
          </DialogDescription>
        </DialogHeader>

        {step === 'search' ? (
          <div className="space-y-4">
            {/* Search Input */}
            <div className="relative">
              <div className="relative">
                <span className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'right-3' : 'left-3'} text-gray-400`}>
                  <span className="material-symbols-outlined">search</span>
                </span>
                <Input
                  type="text"
                  placeholder={t('familyTree.searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`${isRTL ? 'pr-10 pl-3' : 'pl-10 pr-3'}`}
                />
              </div>
            </div>

            {/* Search Results */}
            <div className="max-h-[400px] overflow-y-auto">
              {isSearching ? (
                <div className="flex items-center justify-center py-8">
                  <div className="flex items-center gap-2 text-gray-500">
                    <span className="material-symbols-outlined animate-spin">refresh</span>
                    <span>{t('familyTree.searching')}</span>
                  </div>
                </div>
              ) : searchQuery.trim().length < 2 ? (
                <div className="flex items-center justify-center py-8 text-gray-500">
                  <p>{t('familyTree.searchPlaceholder')}</p>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="flex items-center justify-center py-8 text-gray-500">
                  <p>{t('familyTree.noUsersFound')}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {searchResults.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                      onClick={() => handleUserSelect(user)}
                    >
                      {/* Avatar */}
                      <div className="flex-shrink-0">
                        {user.profileImageUrl ? (
                          <img
                            src={user.profileImageUrl}
                            alt={getUserDisplayName(user)}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-glow to-primary flex items-center justify-center text-white font-bold text-lg">
                            {getUserDisplayName(user).charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>

                      {/* User Info */}
                      <div className={`flex-1 min-w-0 ${isRTL ? 'text-right' : 'text-left'}`}>
                        <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                          {getUserDisplayName(user)}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                          {user.email}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          {getUserRoleDisplay(user)}
                        </p>
                      </div>

                      {/* Select Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUserSelect(user);
                        }}
                        className="flex-shrink-0"
                      >
                        <span className="material-symbols-outlined text-sm mr-1">person_add</span>
                        {t('familyTree.selectUser')}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Selected User Info */}
            {selectedUser && (
              <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex-shrink-0">
                  {selectedUser.profileImageUrl ? (
                    <img
                      src={selectedUser.profileImageUrl}
                      alt={getUserDisplayName(selectedUser)}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-glow to-primary flex items-center justify-center text-white font-bold text-lg">
                      {getUserDisplayName(selectedUser).charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">
                    {getUserDisplayName(selectedUser)}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {selectedUser.email}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleBackToSearch}
                  className="flex-shrink-0"
                >
                  <span className="material-symbols-outlined text-sm">edit</span>
                </Button>
              </div>
            )}

            {/* Invited Role */}
            <div className="space-y-2">
              <Label htmlFor="invitedRole">Family Role *</Label>
              <Select
                value={invitedRole.toString()}
                onValueChange={(value) => setInvitedRole(Number(value))}
              >
                <SelectTrigger id="invitedRole">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={FamilyRole.Owner.toString()}>
                    {getRoleLabel(FamilyRole.Owner)}
                  </SelectItem>
                  <SelectItem value={FamilyRole.Member.toString()}>
                    {getRoleLabel(FamilyRole.Member)}
                  </SelectItem>
                  <SelectItem value={FamilyRole.Watcher.toString()}>
                    {getRoleLabel(FamilyRole.Watcher)}
                  </SelectItem>
                  <SelectItem value={FamilyRole.Reviewer.toString()}>
                    {getRoleLabel(FamilyRole.Reviewer)}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Relationship Type */}
            <div className="space-y-2">
              <Label htmlFor="relationshipType">Relationship Type *</Label>
              <Select
                value={relationshipType.toString()}
                onValueChange={(value) => setRelationshipType(Number(value))}
              >
                <SelectTrigger id="relationshipType">
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={RelationType.Parent.toString()}>
                    {getRelationshipLabel(RelationType.Parent)}
                  </SelectItem>
                  <SelectItem value={RelationType.Child.toString()}>
                    {getRelationshipLabel(RelationType.Child)}
                  </SelectItem>
                  <SelectItem value={RelationType.Spouse.toString()}>
                    {getRelationshipLabel(RelationType.Spouse)}
                  </SelectItem>
                  <SelectItem value={RelationType.Sibling.toString()}>
                    {getRelationshipLabel(RelationType.Sibling)}
                  </SelectItem>
                  <SelectItem value={RelationType.Grandparent.toString()}>
                    {getRelationshipLabel(RelationType.Grandparent)}
                  </SelectItem>
                  <SelectItem value={RelationType.Grandchild.toString()}>
                    {getRelationshipLabel(RelationType.Grandchild)}
                  </SelectItem>
                  <SelectItem value={RelationType.Uncle.toString()}>
                    {getRelationshipLabel(RelationType.Uncle)}
                  </SelectItem>
                  <SelectItem value={RelationType.Aunt.toString()}>
                    {getRelationshipLabel(RelationType.Aunt)}
                  </SelectItem>
                  <SelectItem value={RelationType.Nephew.toString()}>
                    {getRelationshipLabel(RelationType.Nephew)}
                  </SelectItem>
                  <SelectItem value={RelationType.Niece.toString()}>
                    {getRelationshipLabel(RelationType.Niece)}
                  </SelectItem>
                  <SelectItem value={RelationType.Cousin.toString()}>
                    {getRelationshipLabel(RelationType.Cousin)}
                  </SelectItem>
                  <SelectItem value={RelationType.ParentInLaw.toString()}>
                    {getRelationshipLabel(RelationType.ParentInLaw)}
                  </SelectItem>
                  <SelectItem value={RelationType.ChildInLaw.toString()}>
                    {getRelationshipLabel(RelationType.ChildInLaw)}
                  </SelectItem>
                  <SelectItem value={RelationType.SiblingInLaw.toString()}>
                    {getRelationshipLabel(RelationType.SiblingInLaw)}
                  </SelectItem>
                  <SelectItem value={RelationType.Other.toString()}>
                    {getRelationshipLabel(RelationType.Other)}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Message */}
            <div className="space-y-2">
              <Label htmlFor="message">Message (Optional)</Label>
              <Textarea
                id="message"
                placeholder="Add a personal message to the invitation..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
              />
            </div>

            {/* Expiration Days */}
            <div className="space-y-2">
              <Label htmlFor="expirationDays">Expiration Days *</Label>
              <Input
                id="expirationDays"
                type="number"
                min="1"
                max="365"
                value={expirationDays}
                onChange={(e) => setExpirationDays(Number(e.target.value))}
                placeholder="7"
              />
              <p className="text-xs text-gray-500">
                Number of days before the invitation expires (1-365)
              </p>
            </div>

            {/* Action Buttons */}
            <div className={`flex gap-2 pt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <Button
                variant="outline"
                onClick={handleBackToSearch}
                className="flex-1"
              >
                Back
              </Button>
              <Button
                onClick={handleSubmit}
                className="flex-1 bg-primary-600 hover:bg-primary-700"
              >
                Send Invitation
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default InviteMemberModal;
