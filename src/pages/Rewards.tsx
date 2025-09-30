import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useBalance } from "@/contexts/BalanceContext";
import { useToast } from "@/hooks/use-toast";

interface Reward {
  id: string;
  title: string;
  cost: number;
  image: string;
  category: "featured" | "all";
}

const Rewards = () => {
  const { user } = useAuth();
  const { balance, spendBalance } = useBalance();
  const { toast } = useToast();

  const rewards: Reward[] = [
    // Featured Rewards
    {
      id: "1",
      title: "Remote Control Car",
      cost: 50,
      image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=400&fit=crop&crop=center",
      category: "featured"
    },
    {
      id: "2", 
      title: "Family Board Game Night",
      cost: 75,
      image: "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=400&h=400&fit=crop&crop=center",
      category: "featured"
    },
    {
      id: "3",
      title: "Ice Cream Treat",
      cost: 25,
      image: "https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?w=400&h=400&fit=crop&crop=center",
      category: "featured"
    },
    {
      id: "4",
      title: "Movie Night Out",
      cost: 100,
      image: "https://images.unsplash.com/photo-1489185078230-b7d4fedeac00?w=400&h=400&fit=crop&crop=center",
      category: "featured"
    },
    // All Rewards
    {
      id: "5",
      title: "Building Blocks Set",
      cost: 60,
      image: "https://images.unsplash.com/photo-1558877385-7a7be4df2b52?w=400&h=400&fit=crop&crop=center",
      category: "all"
    },
    {
      id: "6",
      title: "Art Supplies Kit", 
      cost: 40,
      image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=400&fit=crop&crop=center",
      category: "all"
    },
    {
      id: "7",
      title: "New Book",
      cost: 30,
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=center",
      category: "all"
    },
    {
      id: "8",
      title: "Pizza Night",
      cost: 80,
      image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=400&fit=crop&crop=center",
      category: "all"
    },
    {
      id: "9",
      title: "Park Outing",
      cost: 50,
      image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=400&fit=crop&crop=center",
      category: "all"
    },
    {
      id: "10",
      title: "Video Game Time",
      cost: 90,
      image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&h=400&fit=crop&crop=center",
      category: "all"
    }
  ];

  const featuredRewards = rewards.filter(reward => reward.category === "featured");
  const allRewards = rewards.filter(reward => reward.category === "all");

  const handleRedeem = (reward: Reward) => {
    if (spendBalance(reward.cost)) {
      toast({
        title: "Reward Redeemed! 🎉",
        description: `You've successfully redeemed "${reward.title}" for ${reward.cost} coins!`,
      });
    } else {
      toast({
        title: "Insufficient Balance 😔",
        description: `You need ${reward.cost - balance} more coins to redeem "${reward.title}".`,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col items-start justify-between gap-4 mb-8">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tighter text-primary-900">
            Reward Store
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Browse and redeem your hard-earned rewards!
          </p>
        </div>

        {/* Featured Rewards Section */}
        <section className="mb-12">
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-4">Featured Rewards</h3>
          <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredRewards.map((reward) => (
              <FeaturedRewardCard 
                key={reward.id} 
                reward={reward} 
                onRedeem={handleRedeem}
                canAfford={balance >= reward.cost}
              />
            ))}
          </div>
        </section>

        {/* All Rewards Section */}
        <section>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-4">All Rewards</h3>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {allRewards.map((reward) => (
              <RewardCard 
                key={reward.id} 
                reward={reward} 
                onRedeem={handleRedeem}
                canAfford={balance >= reward.cost}
              />
            ))}
          </div>
        </section>
      </div>
  );
};

// Featured Reward Card Component
interface RewardCardProps {
  reward: Reward;
  onRedeem: (reward: Reward) => void;
  canAfford: boolean;
}

const FeaturedRewardCard = ({ reward, onRedeem, canAfford }: RewardCardProps) => {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white shadow-md transition-all hover:-translate-y-1 hover:shadow-xl">
      <div 
        className="aspect-square w-full bg-cover bg-center"
        style={{ backgroundImage: `url("${reward.image}")` }}
      />
      <div className="p-4">
        <h4 className="font-bold text-gray-900 text-sm sm:text-base">{reward.title}</h4>
        <p className="text-xs sm:text-sm text-gray-600">Cost: {reward.cost} Coins</p>
        <button 
          onClick={() => onRedeem(reward)}
          disabled={!canAfford}
          className={`absolute bottom-4 right-4 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full text-white opacity-0 transition-opacity group-hover:opacity-100 ${
            canAfford 
              ? 'bg-primary-500 hover:bg-primary-600' 
              : 'bg-gray-400 cursor-not-allowed'
          }`}
        >
          <span className="material-symbols-outlined text-lg sm:text-xl">shopping_cart</span>
        </button>
      </div>
    </div>
  );
};

// Regular Reward Card Component  
const RewardCard = ({ reward, onRedeem, canAfford }: RewardCardProps) => {
  return (
    <div className="group relative">
      <div className="aspect-square w-full overflow-hidden rounded-2xl bg-white shadow-md transition-shadow group-hover:shadow-xl">
        <div 
          className="h-full w-full bg-cover bg-center transition-transform group-hover:scale-105"
          style={{ backgroundImage: `url("${reward.image}")` }}
        />
      </div>
      <div className="mt-2">
        <h4 className="font-semibold text-gray-900 text-xs sm:text-sm">{reward.title}</h4>
        <p className="text-xs text-gray-600">{reward.cost} Coins</p>
      </div>
      <button 
        onClick={() => onRedeem(reward)}
        disabled={!canAfford}
        className={`mt-2 w-full rounded-lg py-2 text-xs sm:text-sm font-bold text-white opacity-0 transition-opacity group-hover:opacity-100 ${
          canAfford 
            ? 'bg-primary-500 hover:bg-primary-600' 
            : 'bg-gray-400 cursor-not-allowed'
        }`}
      >
        {canAfford ? 'Redeem' : 'Need More Coins'}
      </button>
    </div>
  );
};

export default Rewards;
