import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { apiService, ChildDto, handleApiError } from "@/services/api";
import ImageUpload from "@/components/ui/ImageUpload";
import { getAbsoluteFileUrl } from "@/utils/urlUtils";

interface ChildFormData {
  name: string;
  age: string;
  gender: string;
  capabilities: string;
  educationType: string;
  grade: string;
  schoolName: string;
  country: string;
  city: string;
  schedule: string;
  interests: string;
  allergies: string;
  emergencyContact: string;
  emergencyPhone: string;
}

// Mock data for existing children (in real app, this would come from API)
const mockChildrenData: { [key: string]: ChildFormData } = {
  "1": {
    name: "Sophia",
    age: "12",
    gender: "Female",
    capabilities: "Can read and write",
    educationType: "Public School",
    grade: "7th Grade",
    schoolName: "Lincoln Elementary School",
    country: "United States",
    city: "New York",
    schedule: "After School",
    interests: "Reading, drawing, soccer",
    allergies: "None",
    emergencyContact: "John Smith",
    emergencyPhone: "+1 (555) 123-4567"
  },
  "2": {
    name: "Ethan",
    age: "10",
    gender: "Male",
    capabilities: "Can read and write",
    educationType: "Private School",
    grade: "5th Grade",
    schoolName: "St. Mary's Academy",
    country: "United States",
    city: "Los Angeles",
    schedule: "After School",
    interests: "Video games, basketball, science",
    allergies: "Peanuts",
    emergencyContact: "Sarah Johnson",
    emergencyPhone: "+1 (555) 987-6543"
  },
  "3": {
    name: "Olivia",
    age: "8",
    gender: "Female",
    capabilities: "Learning to read",
    educationType: "Online School",
    grade: "3rd Grade",
    schoolName: "Virtual Learning Academy",
    country: "United States",
    city: "Chicago",
    schedule: "Before School",
    interests: "Dancing, art, music",
    allergies: "None",
    emergencyContact: "Michael Brown",
    emergencyPhone: "+1 (555) 456-7890"
  }
};

const EditChild = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  
  const [formData, setFormData] = useState<ChildFormData>({
    name: "",
    age: "",
    gender: "Male",
    capabilities: "Can read and write",
    educationType: "Public School",
    grade: "1st Grade",
    schoolName: "",
    country: "United States",
    city: "",
    schedule: "After School",
    interests: "",
    allergies: "",
    emergencyContact: "",
    emergencyPhone: ""
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null);

  const genderOptions = [
    { value: "Male", label: t('addChild.gender.male') },
    { value: "Female", label: t('addChild.gender.female') }
  ];

  const capabilitiesOptions = [
    { value: "Can read and write", label: t('addChild.capabilities.canReadWrite') },
    { value: "Learning to read", label: t('addChild.capabilities.learningToRead') },
    { value: "Needs assistance with tasks", label: t('addChild.capabilities.needsAssistance') }
  ];

  const educationTypeOptions = [
    { value: "Public School", label: t('addChild.educationType.publicSchool') },
    { value: "Private School", label: t('addChild.educationType.privateSchool') },
    { value: "Homeschool", label: t('addChild.educationType.homeschool') },
    { value: "Online School", label: t('addChild.educationType.onlineSchool') },
    { value: "Other", label: t('addChild.educationType.other') }
  ];

  const gradeOptions = [
    { value: "Pre-K", label: t('addChild.grades.preK') },
    { value: "Kindergarten", label: t('addChild.grades.kindergarten') },
    { value: "1st Grade", label: t('addChild.grades.firstGrade') },
    { value: "2nd Grade", label: t('addChild.grades.secondGrade') },
    { value: "3rd Grade", label: t('addChild.grades.thirdGrade') },
    { value: "4th Grade", label: t('addChild.grades.fourthGrade') },
    { value: "5th Grade", label: t('addChild.grades.fifthGrade') },
    { value: "6th Grade", label: t('addChild.grades.sixthGrade') },
    { value: "7th Grade", label: t('addChild.grades.seventhGrade') },
    { value: "8th Grade", label: t('addChild.grades.eighthGrade') },
    { value: "9th Grade", label: t('addChild.grades.ninthGrade') },
    { value: "10th Grade", label: t('addChild.grades.tenthGrade') },
    { value: "11th Grade", label: t('addChild.grades.eleventhGrade') },
    { value: "12th Grade", label: t('addChild.grades.twelfthGrade') }
  ];

  const scheduleOptions = [
    { value: "Before School", label: t('addChild.schedule.beforeSchool') },
    { value: "After School", label: t('addChild.schedule.afterSchool') },
    { value: "Weekends", label: t('addChild.schedule.weekends') },
    { value: "Flexible", label: t('addChild.schedule.flexible') }
  ];

  // Load child data on component mount
  useEffect(() => {
    const loadChildData = async () => {
      if (!id) {
        navigate("/children");
        return;
      }

      try {
        // Try to fetch from API first
        const childDto = await apiService.getChild(id);
        
        // Convert API data to form format
        const childData: ChildFormData = {
          name: `${childDto.firstName || ''} ${childDto.lastName || ''}`.trim(),
          age: childDto.age.toString(),
          gender: childDto.gender === 1 ? "Male" : "Female",
          capabilities: "Can read and write", // Default, could be enhanced
          educationType: childDto.schoolInfo?.educationType === 1 ? "Public School" :
                        childDto.schoolInfo?.educationType === 2 ? "Private School" :
                        childDto.schoolInfo?.educationType === 3 ? "Homeschool" :
                        childDto.schoolInfo?.educationType === 4 ? "Online School" : "Public School",
          grade: childDto.schoolInfo?.grade || "1st Grade",
          schoolName: childDto.schoolInfo?.schoolName || "",
          country: "United States", // Default, could be enhanced
          city: "New York", // Default, could be enhanced
          schedule: childDto.dailySchedule?.schoolStartTime ? "Before School" : 
                   childDto.dailySchedule?.schoolEndTime ? "After School" : "After School",
          interests: "", // Default, could be enhanced
          allergies: "", // Default, could be enhanced
          emergencyContact: "", // Default, could be enhanced
          emergencyPhone: "", // Default, could be enhanced
        };
        
        setFormData(childData);
        setCurrentImageUrl(getAbsoluteFileUrl(childDto.profileImageUrl) || null);
      } catch (error) {
        console.error('Error loading child from API:', error);
        
        // Fallback to mock data
        const childData = mockChildrenData[id];
        if (childData) {
          setFormData(childData);
          // Set a default image URL for mock data
          setCurrentImageUrl("https://via.placeholder.com/150x150?text=Profile");
        } else {
          toast({
            title: "Child not found",
            description: "The child you're trying to edit doesn't exist.",
            variant: "destructive",
          });
          navigate("/children");
        }
      } finally {
        setIsLoadingData(false);
      }
    };

    loadChildData();
  }, [id, navigate, toast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.name.trim()) {
      newErrors.name = t('addChild.errors.nameRequired');
    }
    
    if (!formData.age.trim()) {
      newErrors.age = t('addChild.errors.ageRequired');
    } else if (parseInt(formData.age) < 1 || parseInt(formData.age) > 18) {
      newErrors.age = t('addChild.errors.ageRange');
    }
    
    if (!formData.city.trim()) {
      newErrors.city = t('addChild.errors.cityRequired');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || !id) {
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Implement update child API call when available
      // For now, simulate the API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      toast({
        title: t('editChild.success.title'),
        description: t('editChild.success.description', { childName: formData.name }),
      });
      
      navigate("/children");
    } catch (error) {
      const errorMessage = handleApiError(error);
      toast({
        title: t('editChild.error.title'),
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/children");
  };

  // Show loading spinner while fetching data
  if (isLoadingData) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="text-gray-600">{t('editChild.loading')}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-cyan-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/children")}
            className={`group flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-all duration-200 ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            <span className="material-symbols-outlined group-hover:-translate-x-1 transition-transform duration-200">arrow_back</span>
            <span className="font-medium">{t('editChild.backToChildren')}</span>
          </button>
        </div>

        {/* Header */}
        <div className={`mb-8 text-center ${isRTL ? 'text-right' : 'text-left'}`}>
          <div className="mb-6 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-green-500 to-cyan-600 p-4 text-white shadow-lg">
            <span className="material-symbols-outlined text-3xl">edit</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 mb-4">
            {t('editChild.title')}
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            {t('editChild.subtitle')}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Personal Information Section */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-xl">
            <div className="bg-gradient-to-r from-green-50 to-cyan-50 rounded-xl p-6 border border-green-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-500 text-white">
                  <span className="material-symbols-outlined text-xl">person</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{t('addChild.personalInformation')}</h2>
              </div>
          
              {/* Profile Image Upload */}
              <div className="mb-6">
                <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('addChild.profileImage')}
                </label>
                <ImageUpload
                  value={profileImage}
                  onChange={setProfileImage}
                  previewUrl={currentImageUrl}
                  maxSize={5}
                  accept="image/*"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="name">
                    {t('addChild.childName')}
                  </label>
                  <div className="relative">
                    <input
                      className={`w-full rounded-xl border-2 bg-white px-4 py-4 transition-all duration-200 focus:ring-2 ${
                        errors.name 
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-200' 
                          : 'border-green-200 focus:border-green-500 focus:ring-green-200 hover:border-green-300'
                      } shadow-sm`}
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder={t('addChild.placeholders.childName')}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">person</span>
                    </div>
                  </div>
                  {errors.name && (
                    <p className={`mt-2 text-sm text-red-600 flex items-center gap-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                      <span className="material-symbols-outlined text-sm">error</span>
                      {errors.name}
                    </p>
                  )}
                </div>
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="age">
                    {t('addChild.age')}
                  </label>
                  <div className="relative">
                    <input
                      className={`w-full rounded-xl border-2 bg-white px-4 py-4 transition-all duration-200 focus:ring-2 ${
                        errors.age 
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-200' 
                          : 'border-green-200 focus:border-green-500 focus:ring-green-200 hover:border-green-300'
                      } shadow-sm`}
                      id="age"
                      name="age"
                      type="number"
                      min="1"
                      max="18"
                      value={formData.age}
                      onChange={handleChange}
                      placeholder={t('addChild.placeholders.age')}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">calendar_today</span>
                    </div>
                  </div>
                  {errors.age && (
                    <p className={`mt-2 text-sm text-red-600 flex items-center gap-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                      <span className="material-symbols-outlined text-sm">error</span>
                      {errors.age}
                    </p>
                  )}
                </div>
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="gender">
                    {t('addChild.gender.label')}
                  </label>
                  <select
                    className="w-full rounded-xl border-2 border-green-200 bg-white px-4 py-4 focus:border-green-500 focus:ring-2 focus:ring-green-200 shadow-sm transition-all duration-200 hover:border-green-300"
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    {genderOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="capabilities">
                    {t('addChild.capabilities.label')}
                  </label>
                  <select
                    className="w-full rounded-xl border-2 border-green-200 bg-white px-4 py-4 focus:border-green-500 focus:ring-2 focus:ring-green-200 shadow-sm transition-all duration-200 hover:border-green-300"
                    id="capabilities"
                    name="capabilities"
                    value={formData.capabilities}
                    onChange={handleChange}
                  >
                    {capabilitiesOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* School & Location Section */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-xl">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-500 text-white">
                  <span className="material-symbols-outlined text-xl">school</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{t('addChild.schoolLocation')}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="educationType">
                    {t('addChild.educationType.label')}
                  </label>
                  <select
                    className="w-full rounded-xl border-2 border-blue-200 bg-white px-4 py-4 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 shadow-sm transition-all duration-200 hover:border-blue-300"
                    id="educationType"
                    name="educationType"
                    value={formData.educationType}
                    onChange={handleChange}
                  >
                    {educationTypeOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="grade">
                    {t('addChild.grade')}
                  </label>
                  <select
                    className="w-full rounded-xl border-2 border-blue-200 bg-white px-4 py-4 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 shadow-sm transition-all duration-200 hover:border-blue-300"
                    id="grade"
                    name="grade"
                    value={formData.grade}
                    onChange={handleChange}
                  >
                    {gradeOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="schoolName">
                    {t('addChild.schoolName')}
                  </label>
                  <input
                    className="w-full rounded-xl border-2 border-blue-200 bg-white px-4 py-4 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 shadow-sm transition-all duration-200 hover:border-blue-300"
                    id="schoolName"
                    name="schoolName"
                    type="text"
                    value={formData.schoolName}
                    onChange={handleChange}
                    placeholder={t('addChild.placeholders.schoolName')}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="country">
                    {t('addChild.country')}
                  </label>
                  <input
                    className="w-full rounded-xl border-2 border-blue-200 bg-white px-4 py-4 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 shadow-sm transition-all duration-200 hover:border-blue-300"
                    id="country"
                    name="country"
                    type="text"
                    value={formData.country}
                    onChange={handleChange}
                    placeholder={t('addChild.placeholders.country')}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="city">
                    {t('addChild.city')}
                  </label>
                  <input
                    className={`w-full rounded-xl border-2 bg-white px-4 py-4 transition-all duration-200 focus:ring-2 ${
                      errors.city 
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-200' 
                        : 'border-blue-200 focus:border-blue-500 focus:ring-blue-200 hover:border-blue-300'
                    } shadow-sm`}
                    id="city"
                    name="city"
                    type="text"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder={t('addChild.placeholders.city')}
                  />
                  {errors.city && (
                    <p className={`mt-2 text-sm text-red-600 flex items-center gap-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                      <span className="material-symbols-outlined text-sm">error</span>
                      {errors.city}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Daily Schedule Section */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-xl">
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-6 border border-amber-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-amber-500 text-white">
                  <span className="material-symbols-outlined text-xl">schedule</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{t('addChild.dailySchedule')}</h2>
              </div>
              <div>
                <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="schedule">
                  {t('addChild.preferredTime')}
                </label>
                <select
                  className="w-full rounded-xl border-2 border-amber-200 bg-white px-4 py-4 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 shadow-sm transition-all duration-200 hover:border-amber-300"
                  id="schedule"
                  name="schedule"
                  value={formData.schedule}
                  onChange={handleChange}
                >
                  {scheduleOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Additional Information Section */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-xl">
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-500 text-white">
                  <span className="material-symbols-outlined text-xl">info</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{t('addChild.additionalInformation')}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="interests">
                    {t('addChild.interestsHobbies')}
                  </label>
                  <textarea
                    className="w-full rounded-xl border-2 border-purple-200 bg-white px-4 py-4 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 shadow-sm transition-all duration-200 hover:border-purple-300 resize-none"
                    id="interests"
                    name="interests"
                    rows={3}
                    value={formData.interests}
                    onChange={handleChange}
                    placeholder={t('addChild.placeholders.interests')}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="allergies">
                    {t('addChild.allergiesMedical')}
                  </label>
                  <textarea
                    className="w-full rounded-xl border-2 border-purple-200 bg-white px-4 py-4 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 shadow-sm transition-all duration-200 hover:border-purple-300 resize-none"
                    id="allergies"
                    name="allergies"
                    rows={3}
                    value={formData.allergies}
                    onChange={handleChange}
                    placeholder={t('addChild.placeholders.allergies')}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Emergency Contact Section */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-xl">
            <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-6 border border-red-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-500 text-white">
                  <span className="material-symbols-outlined text-xl">emergency</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{t('addChild.emergencyContact')}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="emergencyContact">
                    {t('addChild.emergencyContactName')}
                  </label>
                  <input
                    className="w-full rounded-xl border-2 border-red-200 bg-white px-4 py-4 focus:border-red-500 focus:ring-2 focus:ring-red-200 shadow-sm transition-all duration-200 hover:border-red-300"
                    id="emergencyContact"
                    name="emergencyContact"
                    type="text"
                    value={formData.emergencyContact}
                    onChange={handleChange}
                    placeholder={t('addChild.placeholders.emergencyContact')}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="emergencyPhone">
                    {t('addChild.emergencyContactPhone')}
                  </label>
                  <input
                    className="w-full rounded-xl border-2 border-red-200 bg-white px-4 py-4 focus:border-red-500 focus:ring-2 focus:ring-red-200 shadow-sm transition-all duration-200 hover:border-red-300"
                    id="emergencyPhone"
                    name="emergencyPhone"
                    type="tel"
                    value={formData.emergencyPhone}
                    onChange={handleChange}
                    placeholder={t('addChild.placeholders.emergencyPhone')}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className={`flex flex-col sm:flex-row items-center justify-end gap-4 pt-8 ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
            <button
              type="button"
              onClick={handleCancel}
              className="group w-full sm:w-auto rounded-xl bg-gray-100 px-8 py-4 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <div className="flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-lg group-hover:scale-110 transition-transform duration-200">close</span>
                {t('editChild.cancel')}
              </div>
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="group w-full sm:w-auto rounded-xl bg-gradient-to-r from-green-500 to-cyan-600 px-8 py-4 text-sm font-semibold text-white hover:from-green-600 hover:to-cyan-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-lg"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  {t('editChild.updating')}
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-lg group-hover:scale-110 transition-transform duration-200">check_circle</span>
                  {t('editChild.updateChild')}
                </div>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditChild;
