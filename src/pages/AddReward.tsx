import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { rewardsApi, CreateRewardDto, handleApiError } from "@/services/api";

const AddReward = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState<CreateRewardDto>({
    title: "",
    cost: 0,
    image: "",
    category: "all"
  });
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: keyof CreateRewardDto, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: t('rewards.invalidFileType'),
          description: t('rewards.invalidFileTypeDesc'),
          variant: "destructive",
        });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: t('rewards.fileTooLarge'),
          description: t('rewards.fileTooLargeDesc'),
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      
      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleUploadImage = async () => {
    if (!selectedFile) {
      toast({
        title: t('rewards.noFileSelected'),
        description: t('rewards.noFileSelectedDesc'),
        variant: "destructive",
      });
      return;
    }

    try {
      setIsUploading(true);
      const imageUrl = await rewardsApi.uploadImage(selectedFile);
      setFormData(prev => ({
        ...prev,
        image: imageUrl
      }));
      
      toast({
        title: t('rewards.imageUploaded'),
        description: t('rewards.imageUploadedDesc'),
      });
    } catch (error) {
      console.error('Image upload failed:', error);
      toast({
        title: t('rewards.uploadFailed'),
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      toast({
        title: t('rewards.titleRequired'),
        description: t('rewards.titleRequiredDesc'),
        variant: "destructive",
      });
      return;
    }

    if (formData.cost <= 0) {
      toast({
        title: t('rewards.invalidCost'),
        description: t('rewards.invalidCostDesc'),
        variant: "destructive",
      });
      return;
    }

    if (!selectedFile && !formData.image) {
      toast({
        title: t('rewards.imageRequired'),
        description: t('rewards.imageRequiredDesc'),
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      
      let imageUrl = formData.image;
      
      // Upload image first if not already uploaded
      if (selectedFile && !formData.image) {
        toast({
          title: t('rewards.uploadingImage'),
          description: t('rewards.uploadingImageDesc'),
        });
        
        imageUrl = await rewardsApi.uploadImage(selectedFile);
        setFormData(prev => ({
          ...prev,
          image: imageUrl
        }));
      }
      
      // Create reward with the image URL
      const rewardData = {
        ...formData,
        image: imageUrl
      };
      
      const newReward = await rewardsApi.create(rewardData);
      
      toast({
        title: t('rewards.createRewardSuccess'),
        description: t('rewards.createRewardSuccessDesc', { title: newReward.title }),
      });
      
      // Navigate back to rewards page
      navigate('/rewards');
    } catch (error) {
      console.error('Reward creation failed:', error);
      toast({
        title: t('rewards.creationFailed'),
        description: handleApiError(error),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/rewards');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/rewards")}
            className={`group flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-all duration-200 ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            <span className="material-symbols-outlined group-hover:-translate-x-1 transition-transform duration-200">arrow_back</span>
            <span className="font-medium">{t('rewards.backToRewards')}</span>
          </button>
        </div>

        {/* Header */}
        <div className={`mb-8 text-center ${isRTL ? 'text-right' : 'text-left'}`}>
          <div className="mb-6 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-purple-500 to-pink-600 p-4 text-white shadow-lg">
            <span className="material-symbols-outlined text-3xl">redeem</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 mb-4">
            {t('rewards.addReward')}
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            {t('rewards.addRewardDescription')}
          </p>
        </div>

        {/* Form Container */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Reward Information Section */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-500 text-white">
                  <span className="material-symbols-outlined text-xl">info</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{t('rewards.rewardInformation')}</h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Title */}
                <div className="lg:col-span-2">
                  <Label htmlFor="title" className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('rewards.rewardTitle')} *
                  </Label>
                  <div className="relative">
                    <Input
                      id="title"
                      type="text"
                      placeholder={t('rewards.rewardTitlePlaceholder')}
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      className="w-full rounded-xl border-2 border-purple-200 bg-white px-4 py-4 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 shadow-sm transition-all duration-200 hover:border-purple-300"
                      maxLength={100}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">edit</span>
                    </div>
                  </div>
                </div>

                {/* Cost */}
                <div>
                  <Label htmlFor="cost" className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('rewards.cost')} *
                  </Label>
                  <div className="relative">
                    <Input
                      id="cost"
                      type="number"
                      placeholder={t('rewards.costPlaceholder')}
                      value={formData.cost || ''}
                      onChange={(e) => handleInputChange('cost', parseInt(e.target.value) || 0)}
                      className="w-full rounded-xl border-2 border-purple-200 bg-white px-4 py-4 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 shadow-sm transition-all duration-200 hover:border-purple-300"
                      min={1}
                      max={10000}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="material-symbols-outlined text-gray-400">payments</span>
                    </div>
                  </div>
                </div>

                {/* Category */}
                <div>
                  <Label htmlFor="category" className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('rewards.category')} *
                  </Label>
                  <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                    <SelectTrigger className="w-full rounded-xl border-2 border-purple-200 bg-white px-4 py-4 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 shadow-sm transition-all duration-200 hover:border-purple-300">
                      <SelectValue placeholder={t('rewards.selectCategory')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="featured">{t('categories.featured')}</SelectItem>
                      <SelectItem value="all">{t('categories.all')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Image Upload Section */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-500 text-white">
                  <span className="material-symbols-outlined text-xl">image</span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{t('rewards.imageUpload')}</h2>
              </div>
              
              <div className="space-y-6">
                {/* File Input */}
                <div>
                  <Label className={`block text-sm font-semibold text-gray-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('rewards.image')} *
                  </Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="w-full rounded-xl border-2 border-blue-200 bg-white px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 shadow-sm transition-all duration-200 hover:border-blue-300"
                  />
                </div>

                {selectedFile && (
                  <div className="flex items-center gap-3 flex-wrap">
                    <Button
                      type="button"
                      onClick={handleUploadImage}
                      disabled={isUploading || !!formData.image}
                      className="rounded-xl bg-blue-500 hover:bg-blue-600 px-6 py-3 shadow-lg transition-all duration-200"
                    >
                      {isUploading ? (
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          {t('rewards.uploading')}
                        </div>
                      ) : formData.image ? (
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined">check</span>
                          {t('rewards.uploaded')}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined">cloud_upload</span>
                          {t('rewards.uploadNow')}
                        </div>
                      )}
                    </Button>
                    {formData.image && (
                      <span className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-green-100 text-green-700 text-sm font-medium">
                        <span className="material-symbols-outlined text-sm">check_circle</span>
                        {t('rewards.imageUploaded')}
                      </span>
                    )}
                    {selectedFile && !formData.image && (
                      <span className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-blue-100 text-blue-700 text-sm font-medium">
                        <span className="material-symbols-outlined text-sm">info</span>
                        {t('rewards.imageSelected')}
                      </span>
                    )}
                  </div>
                )}

                {/* Image Preview */}
                {(previewUrl || formData.image) && (
                  <div className="space-y-3">
                    <Label className={`block text-sm font-semibold text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>
                      {t('rewards.preview')}
                    </Label>
                    <div className="relative w-48 h-48 border-2 border-blue-200 rounded-xl overflow-hidden shadow-lg">
                      <img
                        src={formData.image || previewUrl}
                        alt={t('rewards.rewardPreview')}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className={`flex flex-col sm:flex-row items-center justify-end gap-4 pt-8 ${isRTL ? 'sm:flex-row-reverse' : ''}`}>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="group w-full sm:w-auto rounded-xl bg-gray-100 px-8 py-4 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition-all duration-200 shadow-sm hover:shadow-md"
                disabled={isSubmitting}
              >
                <div className="flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-lg group-hover:scale-110 transition-transform duration-200">close</span>
                  {t('common.cancel')}
                </div>
              </Button>
              <Button
                type="submit"
                className="group w-full sm:w-auto rounded-xl bg-gradient-to-r from-purple-500 to-pink-600 px-8 py-4 text-sm font-semibold text-white hover:from-purple-600 hover:to-pink-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-lg"
                disabled={isSubmitting || (!selectedFile && !formData.image)}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    {selectedFile && !formData.image ? t('rewards.uploadingCreating') : t('rewards.creating')}
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-lg group-hover:scale-110 transition-transform duration-200">add</span>
                    {t('rewards.createReward')}
                  </div>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddReward;
