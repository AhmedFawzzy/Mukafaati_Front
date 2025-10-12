import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { rewardsApi, ParentChildrenRewardOrdersDto, ChildRewardOrderDto, RewardRedemptionDto, RewardPurchaseDto, RewardDto, handleApiError } from "@/services/api";

const ChildRewardOrders = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  const [ordersData, setOrdersData] = useState<ParentChildrenRewardOrdersDto | null>(null);
  const [rewardsData, setRewardsData] = useState<RewardDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load child reward orders and rewards data from API
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Load both orders and rewards data in parallel
        const [ordersData, rewardsData] = await Promise.all([
          rewardsApi.getChildOrders(),
          rewardsApi.getAll()
        ]);
        
        console.log('Child orders data:', ordersData);
        console.log('Rewards data:', rewardsData);
        
        setOrdersData(ordersData);
        setRewardsData(rewardsData);
      } catch (error) {
        console.error('Failed to load data:', error);
        setError(handleApiError(error));
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const formatDate = (dateString: string) => {
    // Use Arabic locale for Arabic language, English for others
    const locale = isRTL ? 'ar-SA' : 'en-US';
    return new Date(dateString).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPoints = (amount: number) => {
    return `${amount} pts`;
  };

  const getRewardById = (rewardId: string): RewardDto | null => {
    return rewardsData.find(reward => reward.id === rewardId) || null;
  };

  const getRewardByItemId = (rewardItemId: string): RewardDto | null => {
    // For now, we'll assume rewardItemId is the same as rewardId
    // If they're different, we might need a separate API call
    return rewardsData.find(reward => reward.id === rewardItemId) || null;
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'denied':
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="text-gray-600">{t('childOrders.loading')}</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center space-y-4">
            <div className="text-red-500 text-6xl">⚠️</div>
            <h3 className="text-xl font-semibold text-gray-900">{t('childOrders.error.title')}</h3>
            <p className="text-gray-600 text-center max-w-md">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            >
              {t('childOrders.error.tryAgain')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!ordersData) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center space-y-4">
            <div className="text-gray-400 text-6xl">📦</div>
            <h3 className="text-xl font-semibold text-gray-900">{t('childOrders.empty.title')}</h3>
            <p className="text-gray-600">{t('childOrders.empty.description')}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="mb-8">
        <h2 className="text-4xl font-bold text-gray-900">
          {t('childOrders.title')}
        </h2>
        <p className="mt-2 text-gray-500">
          {t('childOrders.subtitle')}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-primary-500 text-white shadow-lg border-0">
          <CardContent className="p-6">
            <p className="text-lg font-medium">
              {t('childOrders.summary.totalChildren')}
            </p>
            <p className="text-3xl font-bold tracking-tight">{ordersData.totalChildren}</p>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <p className="text-sm font-medium text-gray-500">
              {t('childOrders.summary.totalRedemptions')}
            </p>
            <p className="text-2xl font-bold text-blue-600">{ordersData.totalRedemptions}</p>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <p className="text-sm font-medium text-gray-500">
              {t('childOrders.summary.totalPointsSpent')}
            </p>
            <p className="text-2xl font-bold text-orange-600">{formatPoints(ordersData.totalPointsSpent)}</p>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <p className="text-sm font-medium text-gray-500">
              {t('childOrders.summary.pendingOrders')}
            </p>
            <p className="text-2xl font-bold text-yellow-600">{ordersData.totalPendingRedemptions}</p>
          </CardContent>
        </Card>
      </div>

      {/* Children Orders */}
      <div className="space-y-6">
        {ordersData.children && ordersData.children.length > 0 ? (
          ordersData.children.map((child: ChildRewardOrderDto) => (
            <Card key={child.childId} className="shadow-md">
              <CardHeader className="border-b border-gray-200">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-lg shadow-md">
                    {child.childProfileImage ? (
                      <img 
                        src={child.childProfileImage} 
                        alt={child.childName || t('childOrders.child')} 
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      child.childName?.charAt(0).toUpperCase() || 'C'
                    )}
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-gray-900">
                      {child.childName || t('childOrders.unnamedChild')}
                    </CardTitle>
                    <div className="flex gap-4 mt-2">
                      <Badge variant="outline" className="text-blue-600 border-blue-200">
                        {child.totalRedemptions} {t('childOrders.redemptions')}
                      </Badge>
                      <Badge variant="outline" className="text-orange-600 border-orange-200">
                        {formatPoints(child.totalPointsSpent)} {t('childOrders.spent')}
                      </Badge>
                      {child.pendingRedemptions > 0 && (
                        <Badge variant="outline" className="text-yellow-600 border-yellow-200">
                          {child.pendingRedemptions} {t('childOrders.pending')}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Recent Redemptions */}
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                      {t('childOrders.recentRedemptions')}
                    </h4>
                    {child.recentRedemptions && child.recentRedemptions.length > 0 ? (
                      <div className="space-y-3">
                        {child.recentRedemptions.slice(0, 5).map((redemption: RewardRedemptionDto) => {
                          const reward = getRewardById(redemption.rewardId);
                          return (
                            <div key={redemption.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                              {/* Reward Image */}
                              <div className="flex-shrink-0">
                                {reward?.image ? (
                                  <img 
                                    src={reward.image} 
                                    alt={reward.title || t('childOrders.reward')} 
                                    className="h-12 w-12 rounded-lg object-cover"
                                  />
                                ) : (
                                  <div className="h-12 w-12 rounded-lg bg-gray-200 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-gray-400">card_giftcard</span>
                                  </div>
                                )}
                              </div>
                              
                              {/* Reward Details */}
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-gray-900 truncate">
                                  {reward?.title || `${t('childOrders.reward')} #${redemption.rewardId.slice(0, 8)}`}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {formatDate(redemption.redeemedAt)}
                                </p>
                                {reward && (
                                  <p className="text-xs text-gray-400 mt-1">
                                    {t('childOrders.category')}: {reward.category}
                                  </p>
                                )}
                              </div>
                              
                              {/* Points and Status */}
                              <div className="flex-shrink-0 text-right">
                                <p className="font-semibold text-orange-600">{formatPoints(redemption.pointsSpent)}</p>
                                <Badge className={getStatusColor(redemption.status)}>
                                  {redemption.status}
                                </Badge>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-4">
                        {t('childOrders.noRecentRedemptions')}
                      </p>
                    )}
                  </div>

                  {/* Recent Purchases */}
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                      {t('childOrders.recentPurchases')}
                    </h4>
                    {child.recentPurchases && child.recentPurchases.length > 0 ? (
                      <div className="space-y-3">
                        {child.recentPurchases.slice(0, 5).map((purchase: RewardPurchaseDto) => {
                          const reward = getRewardByItemId(purchase.rewardItemId);
                          return (
                            <div key={purchase.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                              {/* Reward Image */}
                              <div className="flex-shrink-0">
                                {reward?.image ? (
                                  <img 
                                    src={reward.image} 
                                    alt={reward.title || t('childOrders.reward')} 
                                    className="h-12 w-12 rounded-lg object-cover"
                                  />
                                ) : (
                                  <div className="h-12 w-12 rounded-lg bg-gray-200 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-gray-400">shopping_bag</span>
                                  </div>
                                )}
                              </div>
                              
                              {/* Reward Details */}
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-gray-900 truncate">
                                  {reward?.title || `${t('childOrders.item')} #${purchase.rewardItemId.slice(0, 8)}`}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {formatDate(purchase.purchaseDate)}
                                </p>
                                {reward && (
                                  <p className="text-xs text-gray-400 mt-1">
                                    {t('childOrders.category')}: {reward.category}
                                  </p>
                                )}
                              </div>
                              
                              {/* Points and Status */}
                              <div className="flex-shrink-0 text-right">
                                <p className="font-semibold text-orange-600">{formatPoints(purchase.pointsSpent)}</p>
                                <Badge className={getStatusColor(purchase.status)}>
                                  {purchase.status}
                                </Badge>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-4">
                        {t('childOrders.noRecentPurchases')}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="shadow-md">
            <CardContent className="p-8 text-center">
              <div className="text-gray-400 text-6xl mb-4">👶</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {t('childOrders.noChildren.title')}
              </h3>
              <p className="text-gray-600">
                {t('childOrders.noChildren.description')}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ChildRewardOrders;
