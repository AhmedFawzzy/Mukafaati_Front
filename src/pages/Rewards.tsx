import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { useBalance } from "@/contexts/BalanceContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { rewardsApi, redemptionApi, RewardDto, handleApiError } from "@/services/api";
import { LanguageTest } from "@/components/LanguageTest";

const Rewards = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { balance, spendBalance } = useBalance();
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  
  // Debug logging
  console.log('Rewards component - Current language:', i18n.language);
  console.log('Rewards component - isRTL:', isRTL);
  console.log('Rewards component - Translated title:', t('rewards.title'));
  const [rewards, setRewards] = useState<RewardDto[]>([]);
  const [featuredRewards, setFeaturedRewards] = useState<RewardDto[]>([]);
  const [allRewards, setAllRewards] = useState<RewardDto[]>([]);
  const [loading, setLoading] = useState(true);

  // Load rewards from API
  useEffect(() => {
    const loadRewards = async () => {
      try {
        setLoading(true);
        const [allRewardsData, featuredRewardsData] = await Promise.all([
          rewardsApi.getAll(),
          rewardsApi.getFeatured()
        ]);
        
        console.log('Rewards API Results:', { allRewardsData, featuredRewardsData });
        
        // Ensure we have arrays
        const safeAllRewards = Array.isArray(allRewardsData) ? allRewardsData : [];
        const safeFeaturedRewards = Array.isArray(featuredRewardsData) ? featuredRewardsData : [];
        
        setRewards(safeAllRewards);
        setFeaturedRewards(safeFeaturedRewards);
        setAllRewards(safeAllRewards.filter(reward => reward.category === "all"));
        
        console.log('Successfully loaded rewards from API:', {
          totalRewards: safeAllRewards.length,
          featuredRewards: safeFeaturedRewards.length,
          allRewards: safeAllRewards.filter(reward => reward.category === "all").length
        });
      } catch (error) {
        console.error('Failed to load rewards:', error);
        toast({
          title: "Error",
          description: "Failed to load rewards. Please try again.",
          variant: "destructive",
        });
        
        // Set empty arrays on error to use fallback data
        setRewards([]);
        setFeaturedRewards([]);
        setAllRewards([]);
      } finally {
        setLoading(false);
      }
    };

    loadRewards();
  }, [toast]);

  // Use fallback data if API fails
  const displayFeaturedRewards = featuredRewards.length > 0 ? featuredRewards : (() => {
    console.log('Using fallback featured rewards data');
    return [
    {
      id: "1",
      title: "Remote Control Car",
      arabicTitle: "سيارة تحكم عن بعد",
      cost: 50,
      moneyPrice: 25,
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDhXFU-i9KSch4SOSTfk2axmHJhkHe3qAZqaiPsdc11LyJZVy28--z2YzC1iPhFhbG4LbY-hUIqExnRO9BBiQx5W0cfDc9Hmzq5YG8ccTat57UEilIUaZRbs-1hIEPyTDQ2RgNEpvqxXPQScaejaeBcCfSE24XxTdwPXOv8mpqt04r-ooB_y-wi4gDPYdrQXYm0i3ViCXERBiMpMGMK8TkR_2b8qp4ue4g3goj6xk-E3bLz9KaiRP7ZyTfLNWgMLSbE_k0RuPBAIgo",
      category: "featured",
      arabicCategory: "مميز",
      createdAt: new Date().toISOString(),
      isActive: true
    },
    {
      id: "2", 
      title: "Family Board Game Night",
      arabicTitle: "ليلة ألعاب العائلة",
      cost: 75,
      moneyPrice: 37.5,
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAG8zjCsi_ROXg3qk-KI_yL6MiGO540swgi4nJ40rFsxjYoanQ8vyICpQwUH5eXRIyFWklNjVZivJCQM-UYPx2Hfh8uLBuZs38ZjgHTPVrb_EholGqfymR3a1TKB4xoGNrSKSJPsGUjAqhgOhtxs-X0dRxAhtyYcXe-uDT9xK9o1PL_hkRY1fe1bVWj79s5rFIgIBJfF26k1Naa0GypI6GHoOZIYmBbrbmy3v19TDV7HN47iy4POPq-AbrualAnW6kkWgiZBnuUcLk",
      category: "featured",
      arabicCategory: "مميز",
      createdAt: new Date().toISOString(),
      isActive: true
    },
    {
      id: "3",
      title: "Ice Cream Treat",
      arabicTitle: "مثلجات لذيذة",
      cost: 25,
      moneyPrice: 12.5,
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBHX9qsW2rf1NQ6p0e3lS9LdmdX198nxHkqX4v7MPo2KzQxNEF-ozV8Kz_137_Li_SOIn1im-bVHkqcupmga9rlWcozTvD6AoQpJtHgPTzCSCtIA9aZ-27hJn8DZpaAIWoP4_pFLz6E2lUvz0CNK4nX5NrUcsyCTDWCPHz3ElPwbBbC0d0xjTPs5v9GvzhLEjtuW7fgHCamTZk_mp3Z1BGaStQFE60HerM8ZaraDfdWCb80c_ydpMoJkZcMiPtwGufputIfmVZBanQ",
      category: "featured",
      arabicCategory: "مميز",
      createdAt: new Date().toISOString(),
      isActive: true
    },
    {
      id: "4",
      title: "Movie Night Out",
      arabicTitle: "ليلة سينما",
      cost: 100,
      moneyPrice: 50,
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDu0g_f-dnb6xdqMXpgmjTYoNfGyvZQ767gKLzq7cuG7nCXuN-FymB5J6IgFTQR4zkKiWZCFvkkjANVwD6AxdcPDC8m3T-fJeJ9NTrz1exS0GIrVyI9xlj9S4lAf_JyjN0PfUZcs26D-0E1KOewIkH6NxyOghSifcvTPLgq6cdaQwslOc-abxVNIMX8UfkrC190Q_wuh74M6PXmIwAula8L98v4Bc7-fbEXqeuqS9q7FAdFGwjVQR3QEz9CYyyL8MolIfk4nyYcN4g",
      category: "featured",
      arabicCategory: "مميز",
      createdAt: new Date().toISOString(),
      isActive: true
    }
  ];
  })();

  const displayAllRewards = allRewards.length > 0 ? allRewards : (() => {
    console.log('Using fallback all rewards data');
    return [
    {
      id: "5",
      title: "Building Blocks Set",
      arabicTitle: "مجموعة مكعبات البناء",
      cost: 60,
      moneyPrice: 30,
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDdsVutcRcXHB9P9Ni5Sajrqte86qFitQ3DcYJO9neuHZ8dXr86M3ITAhaATM1HVx2ng-7LzcIOzav7rjWmJkUIGVdjrj0NAZ7k6NL5SmSidR5m_6JagnqpQ0sBH2XHpcCnZRCicDXmcwqcSAoa8CEXqfMUGBS_5SguY65X65-vlrTVzYT9xYi88IKhU493p6fqTkYz07ay1lK9ap7wpqK-5l7C1Nyh1HEKhAEKt7OESaHNK-CCtwg15vi2YLjcdZr9B4qP4vecT14",
      category: "all",
      arabicCategory: "جميع المكافآت",
      createdAt: new Date().toISOString(),
      isActive: true
    },
    {
      id: "6",
      title: "Art Supplies Kit", 
      arabicTitle: "أدوات الرسم",
      cost: 40,
      moneyPrice: 20,
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDYz175xcu1bpKWfTzoI-JXgLz-Otvx4-eEkToPQ9DS7_e5Iss80alLeYekSkb_JHi8xV17BO6U2IwuikA0YkSzRc2UA83Dt7F6ncyiWAyk1hai452fiuXZnqa4ooFTlCB-e2YguUUsesJ9xbwbsqTEmyw2V0QSih2X8AARewsZuZwo6E57pkKrKpspf2vDXmac2J8b1ufSML29XeesrWqDTkue4ErkpeQpSMEX9zIfvdSCReu3J6XuUjRupJ9HEq39n_Xzay7sxjY",
      category: "all",
      arabicCategory: "جميع المكافآت",
      createdAt: new Date().toISOString(),
      isActive: true
    },
    {
      id: "7",
      title: "New Book",
      arabicTitle: "كتاب جديد",
      cost: 30,
      moneyPrice: 15,
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuC6iX69NVTuzoN1vTqL2Og6nKM9fFnMzVcVHz9Bj6Zr_SIty-DMNK8alaX65m2KAUciQwrubfMCE-nbFgB6X6EzhiU_jfUIawaX4rrdDVQOsOCxdwrjtvnyoMFUoQh8JZYyhYZb-2MVFYB-l5tr3spvsHt1uRdBliKL018uDyhIdr2j0o89CoTCvHkAw0TDAqBMDsT89E2-2y3-oFLCdk-JkE0afi8j7FrB076wQ2tbiT6Hi2n-ZWPNvViiyp6SfqwCK6UxVcGmeGk",
      category: "all",
      arabicCategory: "جميع المكافآت",
      createdAt: new Date().toISOString(),
      isActive: true
    },
    {
      id: "8",
      title: "Pizza Night",
      arabicTitle: "ليلة البيتزا",
      cost: 80,
      moneyPrice: 40,
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBtIdyzKdgz6XkP1gNH9DFUlZ6LoCLjixiyuPVi_2KAKbYm3vatlWocUN5YjoJAgGL7NPbq6jAErQP__YcdWAaa4f3lifmY5t8Dr9JkMIq5gniPzGX85nOus-QY9UBFc1E--eC2BGiIRo8bVx0u401JtYwMiaalbQqIxYVKysbRIlwL-5aTsdgi-rwluSaeBu6dak1dNdmYMfAs_CLIUvWj2qqOAAdjcr3spDbdP2vPQMbJziIxXXYhNmqhaKuv-9BGaK6wPVaUE14",
      category: "all",
      arabicCategory: "جميع المكافآت",
      createdAt: new Date().toISOString(),
      isActive: true
    },
    {
      id: "9",
      title: "Park Outing",
      arabicTitle: "نزهة في الحديقة",
      cost: 50,
      moneyPrice: 25,
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAO3LGmPYYyoKP2PfKnAclvcxYpTGxjsM2ZQDhwtqmbttCsUm5BLtCygu-fOL6qREHPPHGXSHkRXvcejC8OzguY0eVjNpowI8PZpPeBzHbEkM8RJLEuyTjcgEvY3DgGKNrkmcqYAY7ZmpUIfn2d1VB65CeJHoVE3czPZX725GmWE0Z97MktAK_hAnsFOtsscGCnPyE2vF7ajYIhbpycwyvIOG3NiQzNAnOYAj3ABjUNBDGP28nqffqxV38GXijM3d4QedcsTlDfCd0",
      category: "all",
      arabicCategory: "جميع المكافآت",
      createdAt: new Date().toISOString(),
      isActive: true
    },
    {
      id: "10",
      title: "Video Game Time",
      arabicTitle: "وقت ألعاب الفيديو",
      cost: 90,
      moneyPrice: 45,
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDb3cpnyHkLgpZoCJYx0v_3Ylw0GNbWs3dPYYvcPsljSJp2UExou34pG2OWyHXAkAwep5z85uRrnb_C2YjwQqR4u7hl7jB-puCYSdVCX1Z67v1qQBzgN6yOejuo66g1PP3EBhl12hMNs0MnsCQupmyYlH9lzjc1VzYr62kenghN6_hTpfjvlA9MmzgxWXT43YJnVuqU6YO0hgwG4NKeNCNjJJ6-ljEMz94ay2VYjmC5t1V0cCSVGBL8ElqCKT5K2YWaWRfevJH-Yak",
      category: "all",
      arabicCategory: "جميع المكافآت",
      createdAt: new Date().toISOString(),
      isActive: true
    }
  ];
  })();

  const handleRedeem = async (reward: RewardDto) => {
    if (!user?.childId) {
      toast({
        title: "Error",
        description: "Child ID not found. Please log in again.",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await redemptionApi.redeem({
        childId: user.childId,
        rewardId: reward.id
      });

      if (result.success) {
        // Update local balance
        spendBalance(reward.cost);
        
        toast({
          title: "Reward Redeemed! 🎉",
          description: result.message,
        });
      } else {
        toast({
          title: "Redemption Failed 😔",
          description: result.error || "Unable to redeem reward. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Redemption error:', error);
      toast({
        title: "Error",
        description: handleApiError(error),
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="text-gray-600">{t('common.loading')}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
        {/* Debug Component - Remove after testing */}
        
        {/* Header Section */}
        <div className={`flex flex-col sm:flex-row sm:items-center gap-4 ${isRTL ? 'sm:justify-between' : 'sm:justify-between'}`}>
          <div className={isRTL ? 'text-right' : 'text-left'}>
            <h2 className="text-4xl font-bold tracking-tighter text-primary-900">
              {t('rewards.title')}
            </h2>
            <p className="mt-1 text-base text-gray-600">
              {t('rewards.subtitle')}
            </p>
          </div>
          
          {/* Add Reward Button - Only for Parent/Admin */}
          {(user?.role === 'Parent' || user?.role === 'Admin') && (
            <Button
              onClick={() => navigate('/rewards/add')}
              className="bg-primary-500 hover:bg-primary-600 text-white"
            >
              <span className={`material-symbols-outlined ${isRTL ? 'ml-2' : 'mr-2'}`}>add</span>
              {t('rewards.addReward')}
            </Button>
          )}
        </div>

        {/* Featured Rewards Section */}
        <section className="mt-12">
          <h3 className={`text-2xl font-bold tracking-tight ${isRTL ? 'text-right' : 'text-left'}`}>
            {t('rewards.featuredRewards')}
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayFeaturedRewards.map((reward) => (
              <FeaturedRewardCard 
                key={reward.id} 
                reward={reward} 
                onRedeem={handleRedeem}
                canAfford={balance >= reward.cost}
                userRole={user?.role}
              />
            ))}
          </div>
        </section>

        {/* All Rewards Section */}
        <section className="mt-12">
          <h3 className={`text-2xl font-bold tracking-tight ${isRTL ? 'text-right' : 'text-left'}`}>
            {t('rewards.allRewards')}
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {displayAllRewards.map((reward) => (
              <RewardCard 
                key={reward.id} 
                reward={reward} 
                onRedeem={handleRedeem}
                canAfford={balance >= reward.cost}
                userRole={user?.role}
              />
            ))}
          </div>
        </section>
      </div>
  );
};

// Featured Reward Card Component
interface RewardCardProps {
  reward: RewardDto;
  onRedeem: (reward: RewardDto) => void;
  canAfford: boolean;
  userRole?: string;
}

const FeaturedRewardCard = ({ reward, onRedeem, canAfford, userRole }: RewardCardProps) => {
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white shadow-md transition-all hover:-translate-y-1 hover:shadow-xl">
      <div 
        className="aspect-square w-full bg-cover bg-center"
        style={{ backgroundImage: `url("${reward.image}")` }}
      />
      <div className="p-4">
        <h4 className={`font-bold ${isRTL ? 'text-right' : 'text-left'}`}>
          {isRTL && reward.arabicTitle ? reward.arabicTitle : reward.title}
        </h4>
        <p className={`text-sm text-gray-600 ${isRTL ? 'text-right' : 'text-left'}`}>
          {t('rewards.cost')}: {reward.cost} {t('common.points')}
        </p>
        {userRole === 'Child' && (
          <button 
            onClick={() => onRedeem(reward)}
            disabled={!canAfford}
            className={`absolute ${isRTL ? 'bottom-4 left-4' : 'bottom-4 right-4'} flex h-10 w-10 items-center justify-center rounded-full text-white opacity-0 transition-opacity group-hover:opacity-100 ${
              canAfford 
                ? 'bg-primary-500 hover:bg-primary-600' 
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            <span className="material-symbols-outlined">shopping_cart</span>
          </button>
        )}
      </div>
    </div>
  );
};

// Regular Reward Card Component  
const RewardCard = ({ reward, onRedeem, canAfford, userRole }: RewardCardProps) => {
  const { t } = useTranslation();
  const { isRTL } = useLanguage();
  
  return (
    <div className="group relative">
      <div className="aspect-square w-full overflow-hidden rounded-2xl bg-white shadow-md transition-shadow group-hover:shadow-xl">
        <div 
          className="h-full w-full bg-cover bg-center transition-transform group-hover:scale-105"
          style={{ backgroundImage: `url("${reward.image}")` }}
        />
      </div>
      <div className="mt-2">
        <h4 className={`font-semibold ${isRTL ? 'text-right' : 'text-left'}`}>
          {isRTL && reward.arabicTitle ? reward.arabicTitle : reward.title}
        </h4>
        <p className={`text-sm text-gray-600 ${isRTL ? 'text-right' : 'text-left'}`}>
          {reward.cost} {t('common.points')}
        </p>
      </div>
      {userRole === 'Child' && (
        <button 
          onClick={() => onRedeem(reward)}
          disabled={!canAfford}
          className={`mt-2 w-full rounded-lg bg-primary-500 py-2 text-sm font-bold text-white opacity-0 transition-opacity group-hover:opacity-100 ${
            canAfford 
              ? 'hover:bg-primary-600' 
              : 'bg-gray-400 cursor-not-allowed'
          }`}
        >
          {t('rewards.redeem')}
        </button>
      )}
    </div>
  );
};

export default Rewards;
