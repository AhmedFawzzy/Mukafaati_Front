import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiService, CreateFamilyDto } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

interface FamilyFormData {
  name: string;
  arabicName: string;
  description: string;
  arabicDescription: string;
}

const CreateFamily = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [familyFormData, setFamilyFormData] = useState<FamilyFormData>({
    name: "",
    arabicName: "",
    description: "",
    arabicDescription: "",
  });

  const [familyErrors, setFamilyErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  // Family form handlers
  const handleFamilyChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFamilyFormData({
      ...familyFormData,
      [e.target.name]: e.target.value,
    });
    
    if (familyErrors[e.target.name]) {
      setFamilyErrors({
        ...familyErrors,
        [e.target.name]: "",
      });
    }
  };

  // Validate family form
  const validateFamilyForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!familyFormData.name.trim()) {
      newErrors.name = "Family name is required";
    }

    setFamilyErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateFamilyForm()) {
      return;
    }

    try {
      setIsLoading(true);
      
      const familyData: CreateFamilyDto = {
        name: familyFormData.name || null,
        arabicName: familyFormData.arabicName || null,
        description: familyFormData.description || null,
        arabicDescription: familyFormData.arabicDescription || null,
      };

      await apiService.createFamily(familyData);
      
      toast({
        title: "Family Created",
        description: "Your family has been created successfully!",
      });

      // Navigate back to family tree
      navigate('/family-tree');
    } catch (error: any) {
      console.error('Error creating family:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create family",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-200/30 dark:bg-primary-800/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-200/30 dark:bg-blue-800/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-200/20 dark:bg-purple-800/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="text-center mb-8">
          {/* App Logo/Icon */}
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
            <span className="material-symbols-outlined text-white text-2xl">family_restroom</span>
          </div>
          
          <h1 className="text-4xl font-black text-gray-900 dark:text-gray-100 tracking-tight">
            Create Your Family
          </h1>
          <p className="mt-3 text-base text-gray-600 dark:text-gray-400 font-medium">
            Set up your family profile to start building your family tree
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl py-10 px-6 shadow-2xl sm:rounded-2xl sm:px-12 border border-white/20 dark:border-gray-700/50">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Set Up Your Family</h2>
              <p className="text-gray-600 dark:text-gray-400 mt-2">Create your family profile to get started</p>
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Family Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-gray-400 text-sm">home</span>
                </div>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={familyFormData.name}
                  onChange={handleFamilyChange}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800/50 dark:border-gray-600 dark:text-gray-100 transition-all duration-200 ${
                    familyErrors.name ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-600 bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-700 focus:bg-white dark:focus:bg-gray-700'
                  }`}
                  placeholder="e.g., The Smith Family"
                />
              </div>
              {familyErrors.name && (
                <div className="flex items-center mt-2 text-red-500 text-sm">
                  <span className="material-symbols-outlined text-sm mr-1">error</span>
                  {familyErrors.name}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="arabicName" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Arabic Family Name (Optional)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-gray-400 text-sm">translate</span>
                </div>
                <input
                  type="text"
                  id="arabicName"
                  name="arabicName"
                  value={familyFormData.arabicName}
                  onChange={handleFamilyChange}
                  className="w-full pr-10 pl-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800/50 dark:text-gray-100 bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-700 focus:bg-white dark:focus:bg-gray-700 transition-all duration-200"
                  placeholder="اسم العائلة بالعربية"
                  dir="rtl"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Family Description (Optional)
              </label>
              <div className="relative">
                <div className="absolute top-3 left-3 pointer-events-none">
                  <span className="material-symbols-outlined text-gray-400 text-sm">description</span>
                </div>
                <textarea
                  id="description"
                  name="description"
                  value={familyFormData.description}
                  onChange={handleFamilyChange}
                  rows={4}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800/50 dark:text-gray-100 bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-700 focus:bg-white dark:focus:bg-gray-700 transition-all duration-200 resize-none"
                  placeholder="Tell us about your family values, traditions, or what makes your family special..."
                />
              </div>
            </div>

            <div>
              <label htmlFor="arabicDescription" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Arabic Description (Optional)
              </label>
              <div className="relative">
                <div className="absolute top-3 right-3 pointer-events-none">
                  <span className="material-symbols-outlined text-gray-400 text-sm">translate</span>
                </div>
                <textarea
                  id="arabicDescription"
                  name="arabicDescription"
                  value={familyFormData.arabicDescription}
                  onChange={handleFamilyChange}
                  rows={4}
                  className="w-full pr-10 pl-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800/50 dark:text-gray-100 bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-700 focus:bg-white dark:focus:bg-gray-700 transition-all duration-200 resize-none"
                  placeholder="وصف العائلة بالعربية..."
                  dir="rtl"
                />
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => navigate('/family-tree')}
                className="flex-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-3 px-6 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200 font-semibold border border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
              >
                <div className="flex items-center justify-center space-x-2">
                  <span className="material-symbols-outlined">arrow_back</span>
                  <span>Cancel</span>
                </div>
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-primary-500 to-primary-600 text-white py-3 px-6 rounded-xl hover:from-primary-600 hover:to-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Creating Family...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <span>Create Family</span>
                    <span className="material-symbols-outlined">check_circle</span>
                  </div>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateFamily;

