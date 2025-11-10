import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { apiService, ChildListDto, handleApiError } from "@/services/api";
import { getAbsoluteFileUrl } from "@/utils/urlUtils";

interface Child {
  id: string;
  name: string;
  age: number;
  progress: number;
  avatar: string;
  isActive: boolean;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  email: string | null;
}

const Children = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  
  const [children, setChildren] = useState<Child[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Convert API ChildListDto to local Child interface
  const convertToChild = (childDto: ChildListDto): Child => {
    return {
      id: childDto.id,
      name: childDto.firstName || 'Unknown',
      age: childDto.age,
      progress: Math.round(childDto.progressPercentage),
      avatar: getAbsoluteFileUrl(childDto.profileImageUrl) || "https://via.placeholder.com/400x400?text=Profile",
      isActive: childDto.isActive,
      totalTasks: childDto.totalTasks,
      completedTasks: childDto.completedTasks,
      pendingTasks: childDto.pendingTasks,
      email: childDto.email || null,
    };
  };

  // Fetch children data from API
  useEffect(() => {
    const fetchChildren = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        
        const childrenData = await apiService.getChildrenList(user.id);
        const convertedChildren = childrenData.map(convertToChild);
        setChildren(convertedChildren);
      } catch (error) {
        console.error('Error fetching children:', error);
        const errorMessage = handleApiError(error);
        setError(errorMessage);
        
        // Fallback to mock data for demo purposes
        const mockChildren: Child[] = [
          {
            id: "1",
            name: "Sophia",
            age: 12,
            progress: 75,
            avatar: "https://images.unsplash.com/photo-1544348817-5f2cf14b88c8?w=400&h=400&fit=crop&crop=face",
            isActive: true,
            totalTasks: 20,
            completedTasks: 15,
            pendingTasks: 5,
          },
          {
            id: "2", 
            name: "Ethan",
            age: 10,
            progress: 50,
            avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=400&h=400&fit=crop&crop=face",
            isActive: true,
            totalTasks: 16,
            completedTasks: 8,
            pendingTasks: 8,
          },
          {
            id: "3",
            name: "Olivia", 
            age: 8,
            progress: 90,
            avatar: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=400&h=400&fit=crop&crop=face",
            isActive: true,
            totalTasks: 10,
            completedTasks: 9,
            pendingTasks: 1,
          }
        ];
        setChildren(mockChildren);
        
        toast({
          title: "Using demo data",
          description: "Could not connect to server. Showing demo children data.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchChildren();
  }, [user, toast]);

  const handleAddChild = () => {
    navigate("/children/add");
  };

  const handleChildClick = (child: Child) => {
    // Navigate to child's edit page
    navigate(`/children/edit/${child.id}`);
  };

  const handleRefresh = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const childrenData = await apiService.getChildrenList(user.id);
      const convertedChildren = childrenData.map(convertToChild);
      setChildren(convertedChildren);
      
      toast({
        title: "Children loaded successfully! 🎉",
        description: `Found ${convertedChildren.length} children in your family.`,
      });
    } catch (error) {
      console.error('Error refreshing children:', error);
      const errorMessage = handleApiError(error);
      setError(errorMessage);
      
      toast({
        title: "Error refreshing data",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="text-gray-600">{t('common.loading')}</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && children.length === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="text-center py-12">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
              <span className="material-symbols-outlined text-red-500 text-2xl">
                error
              </span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{t('children.errorLoading')}</h3>
              <p className="text-gray-500 mt-1">{error}</p>
            </div>
            <button 
              onClick={handleRefresh}
              className="flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-500 text-white font-semibold hover:bg-primary-600 transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined">refresh</span>
              <span>{t('common.tryAgain')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header Section */}
      <header className={`mb-8 flex flex-col sm:flex-row justify-between items-start gap-4 ${isRTL ? '' : ''}`}>
        <div className={isRTL ? 'text-right' : 'text-left'}>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 tracking-tight">
            {t('children.familyOverview')}
          </h2>
          <p className="text-gray-500 mt-2 text-sm sm:text-base">
            {t('children.familyOverviewDescription')}
          </p>
          {error && (
            <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                ⚠️ {error} - {t('children.showingDemoData')}
              </p>
            </div>
          )}
        </div>
        <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button 
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2.5 sm:px-6 sm:py-3 rounded-lg bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors shadow-sm whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className={`material-symbols-outlined text-xl ${isLoading ? 'animate-spin' : ''}`}>
              refresh
            </span>
            <span>{t('common.refresh')}</span>
          </button>
          <button 
            onClick={handleAddChild}
            className="flex items-center gap-2 px-4 py-2.5 sm:px-6 sm:py-3 rounded-lg bg-primary-500 text-white font-semibold hover:bg-primary-600 transition-colors shadow-sm whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-xl">add</span>
            <span>{t('children.addChild')}</span>
          </button>
        </div>
      </header>

      {/* Children Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {children.map((child) => (
          <ChildCard 
            key={child.id} 
            child={child} 
            onClick={() => handleChildClick(child)}
          />
        ))}
      </div>

      {/* Empty State - Show when no children */}
      {children.length === 0 && (
        <div className="text-center py-12">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
              <span className="material-symbols-outlined text-gray-400 text-2xl">
                family_restroom
              </span>
            </div>
            <div className={isRTL ? 'text-right' : 'text-left'}>
              <h3 className="text-lg font-semibold text-gray-900">{t('children.noChildrenYet')}</h3>
              <p className="text-gray-500 mt-1">{t('children.addFirstChildDescription')}</p>
            </div>
            <button 
              onClick={handleAddChild}
              className="flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-500 text-white font-semibold hover:bg-primary-600 transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined">add</span>
              <span>{t('children.addFirstChild')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Child Card Component
interface ChildCardProps {
  child: Child;
  onClick: () => void;
}

const ChildCard = ({ child, onClick }: ChildCardProps) => {
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  
  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-2xl shadow-sm overflow-hidden group transform hover:-translate-y-1 transition-all duration-300 ease-in-out cursor-pointer hover:shadow-lg"
    >
      {/* Avatar/Photo Section */}
      <div className="relative">
        <div 
          className="h-48 w-full bg-cover bg-center"
          style={{ backgroundImage: `url("${child.avatar}")` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        
        {/* Progress Badge */}
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1">
          <span className="text-sm font-semibold text-primary-600">
            {child.progress}%
          </span>
        </div>
        
        {/* Edit Icon */}
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="material-symbols-outlined text-gray-600 text-lg">edit</span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-5">
        <h3 className={`text-lg sm:text-xl font-bold text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>{child.name}</h3>
        {child.email && (
          <p className={`text-gray-600 text-sm ${isRTL ? 'text-right' : 'text-left'} mt-1`}>
            {child.email}
          </p>
        )}
        <p className={`text-gray-500 text-sm sm:text-base ${isRTL ? 'text-right' : 'text-left'} ${child.email ? 'mt-1' : ''}`}>
          {child.age} {child.age === 1 ? t('children.yearOld') : t('children.yearsOld')}
        </p>
        
        {/* Progress Bar */}
        <div className="mt-4">
          <div className={`flex justify-between items-center mb-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <span className={`text-sm font-medium text-gray-700 ${isRTL ? 'text-right' : 'text-left'}`}>{t('children.overallProgress')}</span>
            <span className="text-sm font-medium text-primary-600">{child.progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-primary-500 h-2.5 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${child.progress}%` }}
            />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-4 space-y-2">
          <div className={`flex items-center justify-between text-sm ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div className={`flex items-center gap-2 text-gray-600 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <span className={`material-symbols-outlined ${child.isActive ? 'text-green-500' : 'text-gray-400'}`}>
                {child.isActive ? 'check_circle' : 'pause_circle'}
              </span>
              <span>{child.isActive ? t('children.active') : t('children.inactive')}</span>
            </div>
            <div className={isRTL ? 'text-left' : 'text-right'}>
              <p className="text-xs text-gray-500">{t('children.clickToEdit')}</p>
              <p className="text-sm font-medium text-gray-700">{t('children.profile')}</p>
            </div>
          </div>
          
          {/* Task Stats */}
          <div className={`flex items-center justify-between text-xs text-gray-500 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <span>{child.completedTasks}/{child.totalTasks} {t('children.tasksCompleted')}</span>
            <span>{child.pendingTasks} {t('children.pending')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Children;
