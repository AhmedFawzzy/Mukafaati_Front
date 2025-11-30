import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiService, UserDto, UpdateUserDto, Address } from "@/services/api";

interface ProfileForm {
    firstName: string;
    arabicFirstName: string;
    lastName: string;
    arabicLastName: string;
    phoneNumber: string;
    profileImageUrl: string;
    street: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
}

const Profile = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const { user } = useAuth();
    const { t } = useTranslation();
    const { isRTL } = useLanguage();

    const [userData, setUserData] = useState<UserDto | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const [formData, setFormData] = useState<ProfileForm>({
        firstName: "",
        arabicFirstName: "",
        lastName: "",
        arabicLastName: "",
        phoneNumber: "",
        profileImageUrl: "",
        street: "",
        city: "",
        state: "",
        country: "",
        postalCode: "",
    });

    // Load user profile data
    useEffect(() => {
        const loadProfile = async () => {
            if (!user?.id) return;

            try {
                setIsLoading(true);
                const profile = await apiService.getUserById(user.id);
                setUserData(profile);

                // Populate form with existing data
                setFormData({
                    firstName: profile.firstName || "",
                    arabicFirstName: profile.arabicFirstName || "",
                    lastName: profile.lastName || "",
                    arabicLastName: profile.arabicLastName || "",
                    phoneNumber: profile.phoneNumber || "",
                    profileImageUrl: profile.profileImageUrl || "",
                    street: profile.address?.street || "",
                    city: profile.address?.city || "",
                    state: profile.address?.state || "",
                    country: profile.address?.country || "",
                    postalCode: profile.address?.postalCode || "",
                });
            } catch (error) {
                console.error('Error loading profile:', error);
                toast({
                    title: t('profile.error.loadingTitle'),
                    description: t('profile.error.loadingDescription'),
                    variant: "destructive",
                });
            } finally {
                setIsLoading(false);
            }
        };

        loadProfile();
    }, [user?.id, toast, t]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleEdit = () => {
        setIsEditing(true);
    };

    const handleCancel = () => {
        if (!userData) return;

        // Reset form to original data
        setFormData({
            firstName: userData.firstName || "",
            arabicFirstName: userData.arabicFirstName || "",
            lastName: userData.lastName || "",
            arabicLastName: userData.arabicLastName || "",
            phoneNumber: userData.phoneNumber || "",
            profileImageUrl: userData.profileImageUrl || "",
            street: userData.address?.street || "",
            city: userData.address?.city || "",
            state: userData.address?.state || "",
            country: userData.address?.country || "",
            postalCode: userData.address?.postalCode || "",
        });
        setIsEditing(false);
    };

    const handleSave = async () => {
        if (!user?.id) return;

        setIsSaving(true);

        try {
            const address: Address = {
                street: formData.street || null,
                city: formData.city || null,
                state: formData.state || null,
                country: formData.country || null,
                postalCode: formData.postalCode || null,
            };

            const updateData: UpdateUserDto = {
                firstName: formData.firstName || null,
                arabicFirstName: formData.arabicFirstName || null,
                lastName: formData.lastName || null,
                arabicLastName: formData.arabicLastName || null,
                phoneNumber: formData.phoneNumber || null,
                profileImageUrl: formData.profileImageUrl || null,
                address: address,
            };

            const updatedProfile = await apiService.updateUser(user.id, updateData);
            setUserData(updatedProfile);
            setIsEditing(false);

            toast({
                title: t('profile.success.title'),
                description: t('profile.success.description'),
            });
        } catch (error) {
            console.error('Error updating profile:', error);
            toast({
                title: t('profile.error.updateTitle'),
                description: t('profile.error.updateDescription'),
                variant: "destructive",
            });
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="max-w-4xl mx-auto py-8">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
                    <span className={`text-gray-600 ${isRTL ? 'mr-3' : 'ml-3'}`}>{t('common.loading')}</span>
                </div>
            </div>
        );
    }

    if (!userData) {
        return (
            <div className="max-w-4xl mx-auto py-8">
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="material-symbols-outlined text-red-400 text-2xl">error</span>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">{t('profile.error.notFoundTitle')}</h3>
                    <p className="text-gray-500 text-sm mb-6">{t('profile.error.notFoundDescription')}</p>
                    <button
                        onClick={() => navigate("/")}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
                    >
                        <span className="material-symbols-outlined text-sm">home</span>
                        {t('common.backToHome')}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className={`text-3xl sm:text-4xl font-bold text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>
                            {t('profile.title')}
                        </h1>
                        <p className={`text-gray-600 mt-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                            {t('profile.subtitle')}
                        </p>
                    </div>
                    {!isEditing && (
                        <button
                            onClick={handleEdit}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 transition-colors"
                        >
                            <span className="material-symbols-outlined text-sm">edit</span>
                            {t('profile.editButton')}
                        </button>
                    )}
                </div>
            </div>

            {/* Profile Card */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden">
                {/* Profile Header Section */}
                <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-8">
                    <div className="flex items-center gap-6">
                        <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center text-4xl font-bold text-blue-600 shadow-lg">
                            {userData.firstName?.charAt(0)?.toUpperCase() || userData.email?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="text-white">
                            <h2 className="text-2xl font-bold">
                                {isRTL && userData.arabicFirstName ?
                                    `${userData.arabicFirstName} ${userData.arabicLastName || ''}` :
                                    `${userData.firstName || ''} ${userData.lastName || ''}`
                                }
                            </h2>
                            <p className="text-blue-100 mt-1">{userData.email}</p>
                            <div className="flex items-center gap-4 mt-2">
                                <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                                    {userData.roleNames?.[0] || 'User'}
                                </span>
                                <span className={`px-3 py-1 rounded-full text-sm ${userData.isActive ? 'bg-green-500/20 text-green-100' : 'bg-red-500/20 text-red-100'
                                    }`}>
                                    {userData.isActive ? t('profile.active') : t('profile.inactive')}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Profile Content */}
                <div className="p-8">
                    {/* Personal Information Section */}
                    <div className="mb-8">
                        <h3 className={`text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <span className="material-symbols-outlined text-blue-600">person</span>
                            {t('profile.personalInformation')}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* First Name */}
                            <div>
                                <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                                    {t('profile.firstName')}
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                                    />
                                ) : (
                                    <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-lg">{userData.firstName || '-'}</p>
                                )}
                            </div>

                            {/* Arabic First Name */}
                            <div>
                                <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                                    {t('profile.arabicFirstName')}
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="arabicFirstName"
                                        value={formData.arabicFirstName}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                                        dir="rtl"
                                    />
                                ) : (
                                    <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-lg" dir="rtl">{userData.arabicFirstName || '-'}</p>
                                )}
                            </div>

                            {/* Last Name */}
                            <div>
                                <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                                    {t('profile.lastName')}
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                                    />
                                ) : (
                                    <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-lg">{userData.lastName || '-'}</p>
                                )}
                            </div>

                            {/* Arabic Last Name */}
                            <div>
                                <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                                    {t('profile.arabicLastName')}
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="arabicLastName"
                                        value={formData.arabicLastName}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                                        dir="rtl"
                                    />
                                ) : (
                                    <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-lg" dir="rtl">{userData.arabicLastName || '-'}</p>
                                )}
                            </div>

                            {/* Phone Number */}
                            <div>
                                <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                                    {t('profile.phoneNumber')}
                                </label>
                                {isEditing ? (
                                    <input
                                        type="tel"
                                        name="phoneNumber"
                                        value={formData.phoneNumber}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                                    />
                                ) : (
                                    <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-lg">{userData.phoneNumber || '-'}</p>
                                )}
                            </div>

                            {/* Email (Read-only) */}
                            <div>
                                <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                                    {t('profile.email')}
                                </label>
                                <p className="text-gray-900 px-4 py-3 bg-gray-100 rounded-lg cursor-not-allowed">{userData.email || '-'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Address Section */}
                    <div className="mb-8">
                        <h3 className={`text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <span className="material-symbols-outlined text-blue-600">location_on</span>
                            {t('profile.addressInformation')}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Street */}
                            <div className="md:col-span-2">
                                <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                                    {t('profile.street')}
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="street"
                                        value={formData.street}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                                    />
                                ) : (
                                    <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-lg">{userData.address?.street || '-'}</p>
                                )}
                            </div>

                            {/* City */}
                            <div>
                                <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                                    {t('profile.city')}
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="city"
                                        value={formData.city}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                                    />
                                ) : (
                                    <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-lg">{userData.address?.city || '-'}</p>
                                )}
                            </div>

                            {/* State */}
                            <div>
                                <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                                    {t('profile.state')}
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="state"
                                        value={formData.state}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                                    />
                                ) : (
                                    <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-lg">{userData.address?.state || '-'}</p>
                                )}
                            </div>

                            {/* Country */}
                            <div>
                                <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                                    {t('profile.country')}
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="country"
                                        value={formData.country}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                                    />
                                ) : (
                                    <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-lg">{userData.address?.country || '-'}</p>
                                )}
                            </div>

                            {/* Postal Code */}
                            <div>
                                <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                                    {t('profile.postalCode')}
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="postalCode"
                                        value={formData.postalCode}
                                        onChange={handleInputChange}
                                        className="w-full rounded-lg border-2 border-gray-200 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                                    />
                                ) : (
                                    <p className="text-gray-900 px-4 py-3 bg-gray-50 rounded-lg">{userData.address?.postalCode || '-'}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Account Information (Read-only) */}
                    <div className="mb-8">
                        <h3 className={`text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <span className="material-symbols-outlined text-blue-600">account_circle</span>
                            {t('profile.accountInformation')}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Created At */}
                            <div>
                                <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                                    {t('profile.createdAt')}
                                </label>
                                <p className="text-gray-900 px-4 py-3 bg-gray-100 rounded-lg">
                                    {new Date(userData.createdAt).toLocaleDateString()}
                                </p>
                            </div>

                            {/* Last Login */}
                            <div>
                                <label className={`block text-sm font-medium text-gray-700 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                                    {t('profile.lastLogin')}
                                </label>
                                <p className="text-gray-900 px-4 py-3 bg-gray-100 rounded-lg">
                                    {userData.lastLoginAt ? new Date(userData.lastLoginAt).toLocaleString() : '-'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    {isEditing && (
                        <div className={`flex gap-4 justify-end ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <button
                                onClick={handleCancel}
                                disabled={isSaving}
                                className="px-6 py-3 rounded-lg text-sm font-bold bg-gray-200 text-gray-800 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {t('common.cancel')}
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="px-6 py-3 rounded-lg text-sm font-bold bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                            >
                                {isSaving ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                        {t('common.saving')}
                                    </>
                                ) : (
                                    <>
                                        <span className="material-symbols-outlined text-sm">save</span>
                                        {t('common.save')}
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Profile;
