import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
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
    "Male",
    "Female"
  ];

  const capabilitiesOptions = [
    "Can read and write",
    "Learning to read", 
    "Needs assistance with tasks"
  ];

  const educationTypeOptions = [
    "Public School",
    "Private School", 
    "Homeschool",
    "Online School",
    "Other"
  ];

  const gradeOptions = [
    "Pre-K",
    "Kindergarten",
    "1st Grade",
    "2nd Grade", 
    "3rd Grade",
    "4th Grade",
    "5th Grade",
    "6th Grade",
    "7th Grade",
    "8th Grade",
    "9th Grade",
    "10th Grade",
    "11th Grade",
    "12th Grade"
  ];

  const scheduleOptions = [
    "Before School",
    "After School", 
    "Weekends",
    "Flexible"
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
      newErrors.name = "Child's name is required";
    }
    
    if (!formData.age.trim()) {
      newErrors.age = "Age is required";
    } else if (parseInt(formData.age) < 1 || parseInt(formData.age) > 18) {
      newErrors.age = "Age must be between 1 and 18";
    }
    
    if (!formData.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!formData.emergencyContact.trim()) {
      newErrors.emergencyContact = "Emergency contact is required";
    }

    if (!formData.emergencyPhone.trim()) {
      newErrors.emergencyPhone = "Emergency phone is required";
    } else if (!/^\+?[\d\s\-\(\)]+$/.test(formData.emergencyPhone)) {
      newErrors.emergencyPhone = "Please enter a valid phone number";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters long";
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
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
        title: "Child Added Successfully! 🎉",
        description: `${formData.name} has been added to your family with their own account.`,
      });
      
      navigate("/children");
    } catch (error) {
      const errorMessage = handleApiError(error);
      toast({
        title: "Error adding child",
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
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <span className="material-symbols-outlined">arrow_back</span>
          <span>Back to Children</span>
        </button>
      </div>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">Child Profile</h1>
        <p className="text-gray-500 mt-2 text-sm sm:text-base">
          Add a new child to your family and set up their profile.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Personal Information Section */}
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-gray-200">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6">Personal Information</h2>
          
          {/* Profile Image Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Image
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
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="name">
                Child's Name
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
                placeholder="Enter child's name"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="age">
                Age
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
                placeholder="Enter age"
              />
              {errors.age && (
                <p className="mt-1 text-sm text-red-600">{errors.age}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="gender">
                Gender
              </label>
              <select
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                {genderOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="capabilities">
                Capabilities
              </label>
              <select
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                id="capabilities"
                name="capabilities"
                value={formData.capabilities}
                onChange={handleChange}
              >
                {capabilitiesOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Account Information Section */}
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-gray-200">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6">Account Information</h2>
          <p className="text-gray-600 mb-6 text-sm">
            Create login credentials for your child so they can access their own account.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="email">
                Email Address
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
                placeholder="Enter child's email address"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="password">
                Password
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
                placeholder="Enter password"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="confirmPassword">
                Confirm Password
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
                placeholder="Confirm password"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
              )}
            </div>
          </div>
        </div>

        {/* School & Location Section */}
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-gray-200">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6">School & Location</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="educationType">
                Education Type
              </label>
              <select
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                id="educationType"
                name="educationType"
                value={formData.educationType}
                onChange={handleChange}
              >
                {educationTypeOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="grade">
                Grade
              </label>
              <select
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                id="grade"
                name="grade"
                value={formData.grade}
                onChange={handleChange}
              >
                {gradeOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="schoolName">
                School Name
              </label>
              <input
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                id="schoolName"
                name="schoolName"
                type="text"
                value={formData.schoolName}
                onChange={handleChange}
                placeholder="Enter school name (optional)"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="country">
                Country
              </label>
              <input
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                id="country"
                name="country"
                type="text"
                value={formData.country}
                onChange={handleChange}
                placeholder="Enter country"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="city">
                City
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
                placeholder="Enter city"
              />
              {errors.city && (
                <p className="mt-1 text-sm text-red-600">{errors.city}</p>
              )}
            </div>
          </div>
        </div>

        {/* Daily Schedule Section */}
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-gray-200">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6">Daily Schedule Preferences</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="schedule">
              Preferred Schedule
            </label>
            <select
              className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              id="schedule"
              name="schedule"
              value={formData.schedule}
              onChange={handleChange}
            >
              {scheduleOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Additional Information Section */}
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-gray-200">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6">Additional Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="interests">
                Interests & Hobbies
              </label>
              <textarea
                className="w-full h-20 px-4 py-3 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                id="interests"
                name="interests"
                value={formData.interests}
                onChange={handleChange}
                placeholder="Enter child's interests and hobbies (optional)"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="allergies">
                Allergies & Medical Information
              </label>
              <textarea
                className="w-full h-20 px-4 py-3 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                id="allergies"
                name="allergies"
                value={formData.allergies}
                onChange={handleChange}
                placeholder="Enter any allergies or medical information (optional)"
              />
            </div>
          </div>
        </div>

        {/* Emergency Contact Section */}
        <div className="bg-white p-6 sm:p-8 rounded-lg border border-gray-200">
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6">Emergency Contact</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="emergencyContact">
                Emergency Contact Name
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
                placeholder="Enter emergency contact name"
              />
              {errors.emergencyContact && (
                <p className="mt-1 text-sm text-red-600">{errors.emergencyContact}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="emergencyPhone">
                Emergency Contact Phone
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
                placeholder="Enter emergency contact phone"
              />
              {errors.emergencyPhone && (
                <p className="mt-1 text-sm text-red-600">{errors.emergencyPhone}</p>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={handleCancel}
            className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-6 bg-gray-200 text-gray-800 text-sm font-bold hover:bg-gray-300 transition"
          >
            <span className="truncate">Cancel</span>
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-6 bg-primary-500 text-white text-sm font-bold hover:bg-primary-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Adding...
              </div>
            ) : (
              <span className="truncate">Add Child</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddChild;
