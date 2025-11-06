import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";
import { apiService, CreateFamilyDto } from "@/services/api";
import { toast } from "@/hooks/use-toast";

interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface FamilyFormData {
  name: string;
  arabicName: string;
  description: string;
  arabicDescription: string;
}

type WizardStep = 'user' | 'family' | 'complete';

const Register = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();

  // Wizard state
  const [currentStep, setCurrentStep] = useState<WizardStep>('user');

  // Form data
  const [userFormData, setUserFormData] = useState<UserFormData>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [familyFormData, setFamilyFormData] = useState<FamilyFormData>({
    name: "",
    arabicName: "",
    description: "",
    arabicDescription: "",
  });

  // Form errors
  const [userErrors, setUserErrors] = useState<{ [key: string]: string }>({});
  const [familyErrors, setFamilyErrors] = useState<{ [key: string]: string }>({});
  
  // Password strength
  const [passwordStrength, setPasswordStrength] = useState<{
    score: number;
    feedback: string[];
  }>({ score: 0, feedback: [] });

  // Password complexity validation
  const validatePasswordComplexity = (password: string): string[] => {
    const errors: string[] = [];
    
    if (!/[A-Z]/.test(password)) {
      errors.push("Must contain at least one uppercase letter");
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push("Must contain at least one lowercase letter");
    }
    
    if (!/\d/.test(password)) {
      errors.push("Must contain at least one number");
    }
    
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push("Must contain at least one special character");
    }
    
    const commonPasswords = [
      'password', '123456', '123456789', 'qwerty', 'abc123', 'password123',
      'admin', 'letmein', 'welcome', 'monkey', '1234567890', 'password1',
      'qwerty123', 'dragon', 'master', 'hello', 'freedom', 'whatever',
      'qazwsx', 'trustno1', '654321', 'jordan23', 'harley', 'password12',
      'shadow', 'superman', 'qwertyuiop', 'michael', 'football', 'jesus',
      'ninja', 'mustang', 'password2', 'charlie', 'aa123456', 'donald',
      'password123', 'qwerty1', 'qwerty12', 'batman', '1234', '12345'
    ];
    
    if (commonPasswords.includes(password.toLowerCase())) {
      errors.push("Password is too common, please choose a more secure password");
    }
    
    return errors;
  };

  // Calculate password strength
  const calculatePasswordStrength = (password: string) => {
    let score = 0;
    const feedback: string[] = [];
    
    if (password.length >= 6) score += 1;
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score += 1;
    
    if (password.length < 6) feedback.push("At least 6 characters");
    if (!/[A-Z]/.test(password)) feedback.push("Uppercase letter");
    if (!/[a-z]/.test(password)) feedback.push("Lowercase letter");
    if (!/\d/.test(password)) feedback.push("Number");
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) feedback.push("Special character");
    
    return { score, feedback };
  };

  // User form handlers
  const handleUserChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserFormData({
      ...userFormData,
      [e.target.name]: e.target.value,
    });
    
    if (userErrors[e.target.name]) {
      setUserErrors({
        ...userErrors,
        [e.target.name]: "",
      });
    }
    
    if (e.target.name === "password") {
      const strength = calculatePasswordStrength(e.target.value);
      setPasswordStrength(strength);
    }
  };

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

  // Validate user form
  const validateUserForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!userFormData.firstName.trim()) {
      newErrors.firstName = t('auth.firstNameRequired') || "First name is required";
    }

    if (!userFormData.lastName.trim()) {
      newErrors.lastName = t('auth.lastNameRequired') || "Last name is required";
    }

    if (!userFormData.email.trim()) {
      newErrors.email = t('auth.emailRequired');
    } else if (!/\S+@\S+\.\S+/.test(userFormData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!userFormData.password) {
      newErrors.password = t('auth.passwordRequired');
    } else if (userFormData.password.length < 6) {
      newErrors.password = t('auth.passwordTooShort');
    } else {
      const complexityErrors = validatePasswordComplexity(userFormData.password);
      if (complexityErrors.length > 0) {
        newErrors.password = complexityErrors[0];
      }
    }

    if (!userFormData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (userFormData.password !== userFormData.confirmPassword) {
      newErrors.confirmPassword = t('auth.passwordsDoNotMatch');
    }

    setUserErrors(newErrors);
    return Object.keys(newErrors).length === 0;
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

  // Handle moving to next step (step 1 -> step 2)
  const handleUserNext = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateUserForm()) {
      return;
    }

    // Just move to the next step without creating the account yet
    setCurrentStep('family');
    
    toast({
      title: "Step 1 Complete! ✅",
      description: "Now let's set up your family information.",
    });
  };

  // Handle final registration and family creation (step 2)
  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateFamilyForm()) {
      return;
    }

    try {
      // First, create the user account
      const success = await register(
        userFormData.firstName,
        userFormData.lastName,
        userFormData.email,
        userFormData.password
      );

      if (!success) {
        throw new Error("Registration failed");
      }

      // Then, create the family
      const familyData: CreateFamilyDto = {
        name: familyFormData.name,
        arabicName: familyFormData.arabicName || null,
        description: familyFormData.description || null,
        arabicDescription: familyFormData.arabicDescription || null,
      };

      await apiService.createFamily(familyData);
      
      setCurrentStep('complete');
      
      toast({
        title: "Registration Complete! 🎉",
        description: "Your account and family have been created successfully!",
      });

      // Redirect to dashboard after a short delay
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (error: any) {
      toast({
        title: "Registration Failed",
        description: error.message || "An error occurred during registration",
        variant: "destructive",
      });
    }
  };

  // Get password strength color
  const getPasswordStrengthColor = () => {
    if (passwordStrength.score <= 2) return "bg-red-500";
    if (passwordStrength.score <= 4) return "bg-yellow-500";
    if (passwordStrength.score <= 6) return "bg-blue-500";
    return "bg-green-500";
  };

  // Get password strength text
  const getPasswordStrengthText = () => {
    if (passwordStrength.score <= 2) return "Weak";
    if (passwordStrength.score <= 4) return "Fair";
    if (passwordStrength.score <= 6) return "Good";
    return "Strong";
  };

  // Render step indicator
  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-10">
      <div className="flex items-center space-x-2 sm:space-x-4">
        {/* Step 1 */}
        <div className="flex flex-col items-center">
          <div className={`relative w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
            currentStep === 'user' ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg scale-110' : 
            currentStep === 'family' || currentStep === 'complete' ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg' : 
            'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
          }`}>
            {currentStep === 'family' || currentStep === 'complete' ? (
              <span className="material-symbols-outlined text-sm">check</span>
            ) : '1'}
            {currentStep === 'user' && (
              <div className="absolute inset-0 rounded-full bg-primary-500 animate-ping opacity-25"></div>
            )}
          </div>
          <span className={`mt-2 text-xs font-medium transition-colors duration-300 ${
            currentStep === 'user' ? 'text-primary-600 dark:text-primary-400' :
            currentStep === 'family' || currentStep === 'complete' ? 'text-green-600 dark:text-green-400' :
            'text-gray-500 dark:text-gray-400'
          }`}>
            Account
          </span>
        </div>
        
        {/* Connector */}
        <div className="flex items-center">
          <div className={`w-8 sm:w-16 h-0.5 transition-all duration-500 ${
            currentStep === 'family' || currentStep === 'complete' ? 'bg-gradient-to-r from-green-500 to-green-600' : 'bg-gray-200 dark:bg-gray-700'
          }`}></div>
        </div>
        
        {/* Step 2 */}
        <div className="flex flex-col items-center">
          <div className={`relative w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
            currentStep === 'family' ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg scale-110' : 
            currentStep === 'complete' ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg' : 
            'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
          }`}>
            {currentStep === 'complete' ? (
              <span className="material-symbols-outlined text-sm">check</span>
            ) : '2'}
            {currentStep === 'family' && (
              <div className="absolute inset-0 rounded-full bg-primary-500 animate-ping opacity-25"></div>
            )}
          </div>
          <span className={`mt-2 text-xs font-medium transition-colors duration-300 ${
            currentStep === 'family' ? 'text-primary-600 dark:text-primary-400' :
            currentStep === 'complete' ? 'text-green-600 dark:text-green-400' :
            'text-gray-500 dark:text-gray-400'
          }`}>
            Family
          </span>
        </div>
        
        {/* Connector */}
        <div className="flex items-center">
          <div className={`w-8 sm:w-16 h-0.5 transition-all duration-500 ${
            currentStep === 'complete' ? 'bg-gradient-to-r from-green-500 to-green-600' : 'bg-gray-200 dark:bg-gray-700'
          }`}></div>
        </div>
        
        {/* Step 3 */}
        <div className="flex flex-col items-center">
          <div className={`relative w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
            currentStep === 'complete' ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg scale-110' : 
            'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
          }`}>
            {currentStep === 'complete' ? (
              <span className="material-symbols-outlined text-sm">check</span>
            ) : '3'}
            {currentStep === 'complete' && (
              <div className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-25"></div>
            )}
          </div>
          <span className={`mt-2 text-xs font-medium transition-colors duration-300 ${
            currentStep === 'complete' ? 'text-green-600 dark:text-green-400' :
            'text-gray-500 dark:text-gray-400'
          }`}>
            Complete
          </span>
        </div>
      </div>
    </div>
  );

  // Render user registration form
  const renderUserForm = () => (
    <form onSubmit={handleUserNext} className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Create Your Account</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Let's start by setting up your personal information</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="firstName" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            {t('auth.firstName')}
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-gray-400 text-sm">person</span>
            </div>
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={userFormData.firstName}
              onChange={handleUserChange}
              className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800/50 dark:border-gray-600 dark:text-gray-100 transition-all duration-200 ${
                userErrors.firstName ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-600 bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-700 focus:bg-white dark:focus:bg-gray-700'
              }`}
              placeholder="Enter your first name"
            />
          </div>
          {userErrors.firstName && (
            <div className="flex items-center mt-2 text-red-500 text-sm">
              <span className="material-symbols-outlined text-sm mr-1">error</span>
              {userErrors.firstName}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="lastName" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            {t('auth.lastName')}
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-gray-400 text-sm">badge</span>
            </div>
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={userFormData.lastName}
              onChange={handleUserChange}
              className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800/50 dark:border-gray-600 dark:text-gray-100 transition-all duration-200 ${
                userErrors.lastName ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-600 bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-700 focus:bg-white dark:focus:bg-gray-700'
              }`}
              placeholder="Enter your last name"
            />
          </div>
          {userErrors.lastName && (
            <div className="flex items-center mt-2 text-red-500 text-sm">
              <span className="material-symbols-outlined text-sm mr-1">error</span>
              {userErrors.lastName}
            </div>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
          {t('auth.email')}
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="material-symbols-outlined text-gray-400 text-sm">email</span>
          </div>
          <input
            type="email"
            id="email"
            name="email"
            value={userFormData.email}
            onChange={handleUserChange}
            className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800/50 dark:border-gray-600 dark:text-gray-100 transition-all duration-200 ${
              userErrors.email ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-600 bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-700 focus:bg-white dark:focus:bg-gray-700'
            }`}
            placeholder="Enter your email address"
          />
        </div>
        {userErrors.email && (
          <div className="flex items-center mt-2 text-red-500 text-sm">
            <span className="material-symbols-outlined text-sm mr-1">error</span>
            {userErrors.email}
          </div>
        )}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
          {t('auth.password')}
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="material-symbols-outlined text-gray-400 text-sm">lock</span>
          </div>
          <input
            type="password"
            id="password"
            name="password"
            value={userFormData.password}
            onChange={handleUserChange}
            className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800/50 dark:border-gray-600 dark:text-gray-100 transition-all duration-200 ${
              userErrors.password ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-600 bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-700 focus:bg-white dark:focus:bg-gray-700'
            }`}
            placeholder="Create a strong password"
          />
        </div>
        {userErrors.password && (
          <div className="flex items-center mt-2 text-red-500 text-sm">
            <span className="material-symbols-outlined text-sm mr-1">error</span>
            {userErrors.password}
          </div>
        )}
        
        {/* Enhanced Password strength indicator */}
        {userFormData.password && (
          <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-200 dark:border-gray-600">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Password strength:</span>
              <span className={`text-sm font-bold px-2 py-1 rounded-full ${
                passwordStrength.score <= 2 ? 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30' :
                passwordStrength.score <= 4 ? 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/30' :
                passwordStrength.score <= 6 ? 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30' : 
                'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30'
              }`}>
                {getPasswordStrengthText()}
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mb-2">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${getPasswordStrengthColor()}`}
                style={{ width: `${(passwordStrength.score / 7) * 100}%` }}
              ></div>
            </div>
            {passwordStrength.feedback.length > 0 && (
              <div className="flex items-start space-x-2">
                <span className="material-symbols-outlined text-gray-400 text-sm mt-0.5">info</span>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Missing: {passwordStrength.feedback.join(", ")}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
          {t('auth.confirmPassword')}
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="material-symbols-outlined text-gray-400 text-sm">verified_user</span>
          </div>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={userFormData.confirmPassword}
            onChange={handleUserChange}
            className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-800/50 dark:border-gray-600 dark:text-gray-100 transition-all duration-200 ${
              userErrors.confirmPassword ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-600 bg-gray-50/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-700 focus:bg-white dark:focus:bg-gray-700'
            }`}
            placeholder="Confirm your password"
          />
          {userFormData.confirmPassword && userFormData.password === userFormData.confirmPassword && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              <span className="material-symbols-outlined text-green-500 text-sm">check_circle</span>
            </div>
          )}
        </div>
        {userErrors.confirmPassword && (
          <div className="flex items-center mt-2 text-red-500 text-sm">
            <span className="material-symbols-outlined text-sm mr-1">error</span>
            {userErrors.confirmPassword}
          </div>
        )}
      </div>

      <button
        type="submit"
        className="w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white py-4 px-6 rounded-xl hover:from-primary-600 hover:to-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-200 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
      >
        <div className="flex items-center justify-center space-x-2">
          <span>Continue to Family Setup</span>
          <span className="material-symbols-outlined">arrow_forward</span>
        </div>
      </button>
    </form>
  );

  // Render family form
  const renderFamilyForm = () => (
    <form onSubmit={handleFinalSubmit} className="space-y-6">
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
          onClick={() => setCurrentStep('user')}
          className="flex-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-3 px-6 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200 font-semibold border border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
        >
          <div className="flex items-center justify-center space-x-2">
            <span className="material-symbols-outlined">arrow_back</span>
            <span>Back</span>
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
              <span>Creating Account & Family...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center space-x-2">
              <span>Complete Registration</span>
              <span className="material-symbols-outlined">check_circle</span>
            </div>
          )}
        </button>
      </div>
    </form>
  );

  // Render completion screen
  const renderCompletionScreen = () => (
    <div className="text-center space-y-8">
      {/* Success Animation */}
      <div className="relative">
        <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto shadow-2xl">
          <span className="material-symbols-outlined text-white text-4xl animate-bounce">celebration</span>
        </div>
        <div className="absolute inset-0 w-24 h-24 bg-green-400 rounded-full mx-auto animate-ping opacity-25"></div>
      </div>
      
      <div className="space-y-4">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Welcome to the Family! 🏠
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-md mx-auto">
          Your account and family have been successfully created. You're all set to start managing tasks and rewards!
        </p>
      </div>

      {/* Success Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto">
        <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 border border-green-200 dark:border-green-700 rounded-xl p-4">
          <div className="flex items-center space-x-2 text-green-700 dark:text-green-300">
            <span className="material-symbols-outlined text-sm">account_circle</span>
            <span className="font-semibold text-sm">Account Created</span>
          </div>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 border border-blue-200 dark:border-blue-700 rounded-xl p-4">
          <div className="flex items-center space-x-2 text-blue-700 dark:text-blue-300">
            <span className="material-symbols-outlined text-sm">home</span>
            <span className="font-semibold text-sm">Family Setup</span>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 border border-primary-200 dark:border-primary-700 rounded-xl p-6">
        <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-3">What's Next?</h3>
        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-primary-500 text-sm">add_circle</span>
            <span>Add your children to the family</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-primary-500 text-sm">task_alt</span>
            <span>Create your first tasks</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-primary-500 text-sm">redeem</span>
            <span>Set up rewards for achievements</span>
          </div>
        </div>
      </div>

      <button
        onClick={() => navigate('/')}
        className="bg-gradient-to-r from-primary-500 to-primary-600 text-white py-4 px-8 rounded-xl hover:from-primary-600 hover:to-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-200 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
      >
        <div className="flex items-center justify-center space-x-2">
          <span>Go to Dashboard</span>
          <span className="material-symbols-outlined">dashboard</span>
        </div>
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-200/30 dark:bg-primary-800/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-200/30 dark:bg-blue-800/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-200/20 dark:bg-purple-800/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center mb-8">
          {/* App Logo/Icon */}
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
            <span className="material-symbols-outlined text-white text-2xl">family_restroom</span>
          </div>
          
          <h1 className="text-4xl font-black text-gray-900 dark:text-gray-100 tracking-tight">
            {t('common.appName')}
          </h1>
          <p className="mt-3 text-base text-gray-600 dark:text-gray-400 font-medium">
            Join thousands of families managing tasks and rewards
          </p>
          
          {/* Feature highlights */}
          <div className="mt-6 flex justify-center space-x-6 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center space-x-1">
              <span className="material-symbols-outlined text-primary-500 text-sm">verified</span>
              <span>Secure</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="material-symbols-outlined text-primary-500 text-sm">family_restroom</span>
              <span>Family-Friendly</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="material-symbols-outlined text-primary-500 text-sm">trending_up</span>
              <span>Rewarding</span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl py-10 px-6 shadow-2xl sm:rounded-2xl sm:px-12 border border-white/20 dark:border-gray-700/50">
          {renderStepIndicator()}
          
          <div className="transition-all duration-500 ease-in-out">
            {currentStep === 'user' && renderUserForm()}
            {currentStep === 'family' && renderFamilyForm()}
            {currentStep === 'complete' && renderCompletionScreen()}
          </div>
          
          {currentStep === 'user' && (
            <div className="mt-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200 dark:border-gray-600" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white/80 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 font-medium">
                    Already have an account?
                  </span>
                </div>
              </div>

              <div className="mt-6 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center space-x-2 font-semibold text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 transition-colors duration-200"
                >
                  <span>{t('auth.login')}</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Trust indicators */}
      <div className="relative z-10 mt-12 text-center">
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Trusted by families worldwide</p>
        <div className="flex justify-center items-center space-x-8 opacity-60">
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-green-500">shield</span>
            <span className="text-xs text-gray-500">SSL Secured</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-blue-500">privacy_tip</span>
            <span className="text-xs text-gray-500">Privacy Protected</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="material-symbols-outlined text-purple-500">support_agent</span>
            <span className="text-xs text-gray-500">24/7 Support</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
