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
          title: "Invalid File Type",
          description: "Please select an image file (JPG, PNG, GIF, etc.)",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 5MB",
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
        title: "No File Selected",
        description: "Please select an image file first",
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
        title: "Image Uploaded Successfully! 🎉",
        description: "Your image has been uploaded and is ready to use.",
      });
    } catch (error) {
      console.error('Image upload failed:', error);
      toast({
        title: "Upload Failed",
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
        title: "Title Required",
        description: "Please enter a reward title",
        variant: "destructive",
      });
      return;
    }

    if (formData.cost <= 0) {
      toast({
        title: "Invalid Cost",
        description: "Please enter a valid cost (greater than 0)",
        variant: "destructive",
      });
      return;
    }

    if (!selectedFile && !formData.image) {
      toast({
        title: "Image Required",
        description: "Please select an image file for the reward",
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
          title: "Uploading Image...",
          description: "Please wait while we upload your image.",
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
        title: "Reward Created Successfully! 🎉",
        description: `"${newReward.title}" has been added to the store.`,
      });
      
      // Navigate back to rewards page
      navigate('/rewards');
    } catch (error) {
      console.error('Reward creation failed:', error);
      toast({
        title: "Creation Failed",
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
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-gray-900">Add New Reward</h2>
        <p className="mt-2 text-gray-500">Create a new reward item for the store.</p>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-gray-900">Reward Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium text-gray-700">
                Reward Title *
              </Label>
              <Input
                id="title"
                type="text"
                placeholder="Enter reward title (e.g., Remote Control Car)"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full"
                maxLength={100}
              />
            </div>

            {/* Cost */}
            <div className="space-y-2">
              <Label htmlFor="cost" className="text-sm font-medium text-gray-700">
                Cost (Points) *
              </Label>
              <Input
                id="cost"
                type="number"
                placeholder="Enter cost in points"
                value={formData.cost || ''}
                onChange={(e) => handleInputChange('cost', parseInt(e.target.value) || 0)}
                className="w-full"
                min={1}
                max={10000}
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category" className="text-sm font-medium text-gray-700">
                Category *
              </Label>
              <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Featured</SelectItem>
                  <SelectItem value="all">All Rewards</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Image Upload */}
            <div className="space-y-4">
              <Label className="text-sm font-medium text-gray-700">
                Reward Image *
              </Label>
              
              {/* File Input */}
              <div className="space-y-2">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="w-full"
                />
                {selectedFile && (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      onClick={handleUploadImage}
                      disabled={isUploading || !!formData.image}
                      className="bg-gray-500 hover:bg-gray-600"
                    >
                      {isUploading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Uploading...
                        </>
                      ) : formData.image ? (
                        <>
                          <span className="material-symbols-outlined mr-2">check</span>
                          Uploaded
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined mr-2">cloud_upload</span>
                          Upload Now (Optional)
                        </>
                      )}
                    </Button>
                    {formData.image && (
                      <span className="text-sm text-green-600 font-medium">
                        ✓ Image uploaded successfully
                      </span>
                    )}
                    {selectedFile && !formData.image && (
                      <span className="text-sm text-blue-600 font-medium">
                        ✓ Image selected - will be uploaded when you create the reward
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Image Preview */}
              {(previewUrl || formData.image) && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">Preview</Label>
                  <div className="relative w-32 h-32 border-2 border-gray-200 rounded-lg overflow-hidden">
                    <img
                      src={formData.image || previewUrl}
                      alt="Reward preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="flex-1"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-primary-500 hover:bg-primary-600"
                disabled={isSubmitting || (!selectedFile && !formData.image)}
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {selectedFile && !formData.image ? 'Uploading & Creating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined mr-2">add</span>
                    Create Reward
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddReward;
