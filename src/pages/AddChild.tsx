import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { apiService, CreateChildDto, Gender, EducationType, formatDateForAPI, handleApiError } from "@/services/api";
import ImageUpload from "@/components/ui/ImageUpload";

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
  email: string;
  password: string;
  confirmPassword: string;
}

const AddChild = () => {
  const navigate = useNavigate();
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
    emergencyPhone: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [profileImage, setProfileImage] = useState<File | null>(null);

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

    if (!formData.emergencyContact.trim()) {
      newErrors.emergencyContact = t('addChild.errors.emergencyContactRequired');
    }

    if (!formData.emergencyPhone.trim()) {
      newErrors.emergencyPhone = t('addChild.errors.emergencyPhoneRequired');
    } else if (!/^\+?[\d\s\-\(\)]+$/.test(formData.emergencyPhone)) {
      newErrors.emergencyPhone = t('addChild.errors.validPhoneNumber');
    }

    if (!formData.email.trim()) {
      newErrors.email = t('addChild.errors.emailRequired');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t('addChild.errors.validEmail');
    }

    if (!formData.password.trim()) {
      newErrors.password = t('addChild.errors.passwordRequired');
    } else if (formData.password.length < 6) {
      newErrors.password = t('addChild.errors.passwordLength');
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = t('addChild.errors.confirmPasswordRequired');
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t('addChild.errors.passwordsDoNotMatch');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || !user) {
      return;
    }

    setIsLoading(true);
    try {
      // Calculate date of birth from age
      const currentDate = new Date();
      const birthYear = currentDate.getFullYear() - parseInt(formData.age);
      const dateOfBirth = new Date(birthYear, currentDate.getMonth(), currentDate.getDate());
      
      // Map form data to API format
      const createChildDto: CreateChildDto = {
        firstName: formData.name.split(' ')[0] || null,
        lastName: formData.name.split(' ').slice(1).join(' ') || null,
        dateOfBirth: formatDateForAPI(dateOfBirth),
        gender: formData.gender === 'Male' ? Gender.Male : Gender.Female,
        schoolInfo: {
          schoolName: formData.schoolName || null,
          educationType: formData.educationType === 'Public School' ? EducationType.PublicSchool :
                        formData.educationType === 'Private School' ? EducationType.PrivateSchool :
                        formData.educationType === 'Homeschool' ? EducationType.Homeschool :
                        formData.educationType === 'Online School' ? EducationType.OnlineSchool :
                        EducationType.Other,
          grade: formData.grade,
          className: null,
        },
        dailySchedule: {
          wakeUpTime: "07:00",
          sleepTime: "21:00",
          schoolStartTime: formData.schedule === 'Before School' ? "08:00" : null,
          schoolEndTime: formData.schedule === 'After School' ? "15:00" : null,
          studyTime: formData.schedule === 'After School' ? "16:00" : null,
          playTime: "17:00",
        },
        watcherId: null,
        reviewerId: null,
      };
      
      // Create child with email and password using the enhanced API call
      await apiService.createChildWithCredentials(createChildDto, user.id, formData.email, formData.password, profileImage || undefined);
      
      toast({
        title: t('addChild.success.title'),
        description: t('addChild.success.description', { childName: formData.name }),
      });
      
      navigate("/children");
    } catch (error) {
      const errorMessage = handleApiError(error);
      toast({
        title: t('addChild.error.title'),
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

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Button */}
      <div className="mb-6">
        <button
          onClick={() => navigate("/children")}
          className={`flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors ${isRTL ? 'flex-row-reverse' : ''}`}
        >
          <span className="material-symbols-outlined">arrow_back</span>
          <span>{t('addChild.backToChildren')}</span>
        </button>
      </div>

      {/* Header */}
      <div className="mb-8">
        <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 ${isRTL ? 'text-right' : 'text-left'}`}>{t('addChild.title')}</h1>
        <p className={`text-gray-500 mt-2 text-sm sm:text-base ${isRTL ? 'text-right' : 'text-left'}`}>
          {t('addChild.subtitle')}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Personal Information Section */}
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-gray-200">
          <h2 className={`text-xl sm:text-2xl font-semibold text-gray-800 mb-6 ${isRTL ? 'text-right' : 'text-left'}`}>{t('addChild.personalInformation')}</h2>
          
          {/* Profile Image Upload */}
          <div className="mb-6">
            <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
              {t('addChild.profileImage')}
            </label>
            <ImageUpload
              value={profileImage}
              onChange={setProfileImage}
              maxSize={5}
              accept="image/*"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="name">
                {t('addChild.childName')}
              </label>
              <input
                className={`w-full h-12 px-4 rounded-lg border transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder={t('addChild.placeholders.childName')}
              />
              {errors.name && (
                <p className={`mt-1 text-sm text-red-600 ${isRTL ? 'text-right' : 'text-left'}`}>{errors.name}</p>
              )}
            </div>
            <div>
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="age">
                {t('addChild.age')}
              </label>
              <input
                className={`w-full h-12 px-4 rounded-lg border transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                  errors.age ? 'border-red-500' : 'border-gray-300'
                }`}
                id="age"
                name="age"
                type="number"
                min="1"
                max="18"
                value={formData.age}
                onChange={handleChange}
                placeholder={t('addChild.placeholders.age')}
              />
              {errors.age && (
                <p className={`mt-1 text-sm text-red-600 ${isRTL ? 'text-right' : 'text-left'}`}>{errors.age}</p>
              )}
            </div>
            <div>
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="gender">
                {t('addChild.gender.label')}
              </label>
              <select
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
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
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="capabilities">
                {t('addChild.capabilities.label')}
              </label>
              <select
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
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

        {/* Account Information Section */}
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-gray-200">
          <h2 className={`text-xl sm:text-2xl font-semibold text-gray-800 mb-6 ${isRTL ? 'text-right' : 'text-left'}`}>{t('addChild.accountInformation')}</h2>
          <p className={`text-gray-600 mb-6 text-sm ${isRTL ? 'text-right' : 'text-left'}`}>
            {t('addChild.accountDescription')}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="email">
                {t('addChild.emailAddress')}
              </label>
              <input
                className={`w-full h-12 px-4 rounded-lg border transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                  errors.email ? 'border-red-500' : 'border-gray-300'
                }`}
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder={t('addChild.placeholders.email')}
              />
              {errors.email && (
                <p className={`mt-1 text-sm text-red-600 ${isRTL ? 'text-right' : 'text-left'}`}>{errors.email}</p>
              )}
            </div>
            <div>
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="password">
                {t('addChild.password')}
              </label>
              <input
                className={`w-full h-12 px-4 rounded-lg border transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                  errors.password ? 'border-red-500' : 'border-gray-300'
                }`}
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder={t('addChild.placeholders.password')}
              />
              {errors.password && (
                <p className={`mt-1 text-sm text-red-600 ${isRTL ? 'text-right' : 'text-left'}`}>{errors.password}</p>
              )}
            </div>
            <div>
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="confirmPassword">
                {t('addChild.confirmPassword')}
              </label>
              <input
                className={`w-full h-12 px-4 rounded-lg border transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                  errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                }`}
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder={t('addChild.placeholders.confirmPassword')}
              />
              {errors.confirmPassword && (
                <p className={`mt-1 text-sm text-red-600 ${isRTL ? 'text-right' : 'text-left'}`}>{errors.confirmPassword}</p>
              )}
            </div>
          </div>
        </div>

        {/* School & Location Section */}
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-gray-200">
          <h2 className={`text-xl sm:text-2xl font-semibold text-gray-800 mb-6 ${isRTL ? 'text-right' : 'text-left'}`}>{t('addChild.schoolLocation')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="educationType">
                {t('addChild.educationType.label')}
              </label>
              <select
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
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
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="grade">
                {t('addChild.grade')}
              </label>
              <select
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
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
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="schoolName">
                {t('addChild.schoolName')}
              </label>
              <input
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                id="schoolName"
                name="schoolName"
                type="text"
                value={formData.schoolName}
                onChange={handleChange}
                placeholder={t('addChild.placeholders.schoolName')}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="country">
                {t('addChild.country')}
              </label>
              <input
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                id="country"
                name="country"
                type="text"
                value={formData.country}
                onChange={handleChange}
                placeholder={t('addChild.placeholders.country')}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="city">
                {t('addChild.city')}
              </label>
              <input
                className={`w-full h-12 px-4 rounded-lg border transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                  errors.city ? 'border-red-500' : 'border-gray-300'
                }`}
                id="city"
                name="city"
                type="text"
                value={formData.city}
                onChange={handleChange}
                placeholder={t('addChild.placeholders.city')}
              />
              {errors.city && (
                <p className={`mt-1 text-sm text-red-600 ${isRTL ? 'text-right' : 'text-left'}`}>{errors.city}</p>
              )}
            </div>
          </div>
        </div>

        {/* Daily Schedule Section */}
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-gray-200">
          <h2 className={`text-xl sm:text-2xl font-semibold text-gray-800 mb-6 ${isRTL ? 'text-right' : 'text-left'}`}>{t('addChild.dailySchedule')}</h2>
          <div>
            <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="schedule">
              {t('addChild.preferredSchedule')}
            </label>
            <select
              className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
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

        {/* Additional Information Section */}
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-gray-200">
          <h2 className={`text-xl sm:text-2xl font-semibold text-gray-800 mb-6 ${isRTL ? 'text-right' : 'text-left'}`}>{t('addChild.additionalInformation')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="interests">
                {t('addChild.interestsHobbies')}
              </label>
              <textarea
                className="w-full h-20 px-4 py-3 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                id="interests"
                name="interests"
                value={formData.interests}
                onChange={handleChange}
                placeholder={t('addChild.placeholders.interests')}
              />
            </div>
            <div className="md:col-span-2">
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="allergies">
                {t('addChild.allergiesMedical')}
              </label>
              <textarea
                className="w-full h-20 px-4 py-3 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                id="allergies"
                name="allergies"
                value={formData.allergies}
                onChange={handleChange}
                placeholder={t('addChild.placeholders.allergies')}
              />
            </div>
          </div>
        </div>

        {/* Emergency Contact Section */}
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-gray-200">
          <h2 className={`text-xl sm:text-2xl font-semibold text-gray-800 mb-6 ${isRTL ? 'text-right' : 'text-left'}`}>{t('addChild.emergencyContact')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="emergencyContact">
                {t('addChild.emergencyContactName')}
              </label>
              <input
                className={`w-full h-12 px-4 rounded-lg border transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                  errors.emergencyContact ? 'border-red-500' : 'border-gray-300'
                }`}
                id="emergencyContact"
                name="emergencyContact"
                type="text"
                value={formData.emergencyContact}
                onChange={handleChange}
                placeholder={t('addChild.placeholders.emergencyContact')}
              />
              {errors.emergencyContact && (
                <p className={`mt-1 text-sm text-red-600 ${isRTL ? 'text-right' : 'text-left'}`}>{errors.emergencyContact}</p>
              )}
            </div>
            <div>
              <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`} htmlFor="emergencyPhone">
                {t('addChild.emergencyContactPhone')}
              </label>
              <input
                className={`w-full h-12 px-4 rounded-lg border transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                  errors.emergencyPhone ? 'border-red-500' : 'border-gray-300'
                }`}
                id="emergencyPhone"
                name="emergencyPhone"
                type="tel"
                value={formData.emergencyPhone}
                onChange={handleChange}
                placeholder={t('addChild.placeholders.emergencyPhone')}
              />
              {errors.emergencyPhone && (
                <p className={`mt-1 text-sm text-red-600 ${isRTL ? 'text-right' : 'text-left'}`}>{errors.emergencyPhone}</p>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className={`flex justify-end gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button
            type="button"
            onClick={handleCancel}
            className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-6 bg-gray-200 text-gray-800 text-sm font-bold hover:bg-gray-300 transition"
          >
            <span className="truncate">{t('addChild.cancel')}</span>
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-6 bg-primary-500 text-white text-sm font-bold hover:bg-primary-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                {t('addChild.adding')}
              </div>
            ) : (
              <span className="truncate">{t('addChild.addChild')}</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddChild;
