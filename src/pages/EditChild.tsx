import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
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
        title: "Profile Updated Successfully! 🎉",
        description: `${formData.name}'s profile has been updated.`,
      });
      
      navigate("/children");
    } catch (error) {
      const errorMessage = handleApiError(error);
      toast({
        title: "Error updating profile",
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
            <p className="text-gray-600">Loading child profile...</p>
          </div>
        </div>
      </div>
    );
  }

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
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">Edit Child Profile</h1>
        <p className="text-gray-500 mt-2 text-sm sm:text-base">
          Manage and update your child's profile information.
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
              previewUrl={currentImageUrl}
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
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                id="emergencyContact"
                name="emergencyContact"
                type="text"
                value={formData.emergencyContact}
                onChange={handleChange}
                placeholder="Enter emergency contact name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="emergencyPhone">
                Emergency Contact Phone
              </label>
              <input
                className="w-full h-12 px-4 rounded-lg border-gray-300 transition focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                id="emergencyPhone"
                name="emergencyPhone"
                type="tel"
                value={formData.emergencyPhone}
                onChange={handleChange}
                placeholder="Enter emergency contact phone"
              />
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
                Updating...
              </div>
            ) : (
              <span className="truncate">Update Profile</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditChild;
