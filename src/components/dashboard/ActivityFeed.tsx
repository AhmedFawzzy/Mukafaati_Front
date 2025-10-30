import { ActivityItemDto } from "@/services/api";

interface ActivityFeedProps {
  items?: ActivityItemDto[];
}

const formatTimeAgo = (isoDate: string) => {
  const now = new Date();
  const then = new Date(isoDate);
  const diffMs = now.getTime() - then.getTime();
  const sec = Math.floor(diffMs / 1000);
  const min = Math.floor(sec / 60);
  const hr = Math.floor(min / 60);
  const day = Math.floor(hr / 24);
  if (day > 0) return `${day} day${day > 1 ? 's' : ''} ago`;
  if (hr > 0) return `${hr} hour${hr > 1 ? 's' : ''} ago`;
  if (min > 0) return `${min} minute${min > 1 ? 's' : ''} ago`;
  return 'just now';
};

const ActivityFeed = ({ items }: ActivityFeedProps) => {
  const activities = items ?? [];

  const getActivityIcon = (pointsChange?: number | null) => {
    if (typeof pointsChange === 'number') {
      if (pointsChange > 0) return { icon: "check_circle", color: "text-success bg-success/10" };
      if (pointsChange < 0) return { icon: "redeem", color: "text-warning bg-warning/10" };
    }
    return { icon: "circle", color: "text-muted-foreground bg-muted" };
  };

  return (
    <section>
      <h2 className="mb-4 text-lg sm:text-xl font-bold leading-tight tracking-[-0.015em] text-gray-800">Recent Activity</h2>
      <div className="space-y-3 sm:space-y-4">
        {activities.map((activity, idx) => {
          const { icon, color } = getActivityIcon(activity.pointsChange);
          return (
            <div key={`${activity.createdAt}-${idx}`} className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3 sm:p-4">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                <div className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full flex-shrink-0 ${color}`}>
                  <span className="material-symbols-outlined text-sm sm:text-base">{icon}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-800 text-sm sm:text-base truncate">{activity.description ?? 'Activity'}</p>
                  <p className="text-xs sm:text-sm text-gray-500 truncate">
                    {activity.childName} • {new Date(activity.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="text-right flex-shrink-0 ml-2">
                <p className="text-xs sm:text-sm text-gray-500">{formatTimeAgo(activity.createdAt)}</p>
                {typeof activity.pointsChange === 'number' && (
                  <p className={`text-xs sm:text-sm font-bold ${
                    activity.pointsChange > 0 ? 'text-green-500' : 'text-yellow-600'
                  }`}>
                    {activity.pointsChange > 0 ? '+' : ''}{activity.pointsChange} pts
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