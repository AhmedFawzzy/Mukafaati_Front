interface Activity {
  id: string;
  type: "task_completed" | "reward_redeemed" | "streak_achieved";
  title: string;
  description: string;
  childName: string;
  timeAgo: string;
  points?: number;
}

const ActivityFeed = () => {
  const activities: Activity[] = [
    {
      id: "1",
      type: "task_completed",
      title: "Quran Recitation Completed",
      description: "Recited Surah Al-Fatiha beautifully",
      childName: "Sophia",
      timeAgo: "2 hours ago",
      points: 25
    },
    {
      id: "2",
      type: "reward_redeemed",
      title: "Reward Redeemed",
      description: "Exchanged 100 points for extra playtime",
      childName: "Ethan",
      timeAgo: "3 hours ago",
      points: -100
    },
    {
      id: "3",
      type: "task_completed",
      title: "Mathematics Homework",
      description: "Completed all algebra exercises",
      childName: "Sophia",
      timeAgo: "5 hours ago",
      points: 30
    },
    {
      id: "4",
      type: "streak_achieved",
      title: "7-Day Streak!",
      description: "Maintained daily Wird recitation streak",
      childName: "Ethan",
      timeAgo: "1 day ago",
      points: 50
    }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "task_completed":
        return { icon: "check_circle", color: "text-success bg-success/10" };
      case "reward_redeemed":
        return { icon: "redeem", color: "text-warning bg-warning/10" };
      case "streak_achieved":
        return { icon: "local_fire_department", color: "text-info bg-info/10" };
      default:
        return { icon: "circle", color: "text-muted-foreground bg-muted" };
    }
  };

  return (
    <section>
      <h2 className="mb-4 text-lg sm:text-xl font-bold leading-tight tracking-[-0.015em] text-gray-800">Recent Activity</h2>
      <div className="space-y-3 sm:space-y-4">
        {activities.map((activity) => {
          const { icon, color } = getActivityIcon(activity.type);
          return (
            <div key={activity.id} className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3 sm:p-4">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                <div className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full flex-shrink-0 ${color}`}>
                  <span className="material-symbols-outlined text-sm sm:text-base">{icon}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-800 text-sm sm:text-base truncate">{activity.title}</p>
                  <p className="text-xs sm:text-sm text-gray-500 truncate">
                    {activity.childName} - {activity.description}
                  </p>
                </div>
              </div>
              <div className="text-right flex-shrink-0 ml-2">
                <p className="text-xs sm:text-sm text-gray-500">{activity.timeAgo}</p>
                {activity.points && (
                  <p className={`text-xs sm:text-sm font-bold ${
                    activity.points > 0 ? 'text-green-500' : 'text-yellow-600'
                  }`}>
                    {activity.points > 0 ? '+' : ''}{activity.points} pts
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ActivityFeed;