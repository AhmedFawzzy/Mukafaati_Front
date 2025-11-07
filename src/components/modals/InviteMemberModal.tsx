import { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiService, UserResponse, handleApiError } from "@/services/api";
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

interface InviteMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUserSelect?: (user: UserResponse) => void;
}

const InviteMemberModal = ({ isOpen, onClose, onUserSelect }: InviteMemberModalProps) => {
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<UserResponse[]>([]);
  const [isSearching, setIsSearching] = useState(false);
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
    // Clear previous timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set new timer
    debounceTimerRef.current = setTimeout(() => {
      performSearch(searchQuery);
    }, 300);

    // Cleanup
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
      setSearchQuery("");
      setSearchResults([]);
      setIsSearching(false);
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    }
  }, [isOpen]);

  const handleUserSelect = (user: UserResponse) => {
    if (onUserSelect) {
      onUserSelect(user);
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

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={`max-w-2xl ${isRTL ? 'text-right' : 'text-left'}`}>
        <DialogHeader>
          <DialogTitle>{t('familyTree.inviteMember')}</DialogTitle>
          <DialogDescription>
            {t('familyTree.searchUsers')}
          </DialogDescription>
        </DialogHeader>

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
      </DialogContent>
    </Dialog>
  );
};

export default InviteMemberModal;

