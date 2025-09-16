import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">timeline</span>
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.map((activity) => {
          const { icon, color } = getActivityIcon(activity.type);
          return (
            <div key={activity.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-4 hover:bg-accent/5 transition-colors">
              <div className="flex items-center gap-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-full ${color}`}>
                  <span className="material-symbols-outlined">{icon}</span>
                </div>
                <div>
                  <p className="font-medium text-card-foreground">{activity.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {activity.childName} - {activity.description}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">{activity.timeAgo}</p>
                {activity.points && (
                  <p className={`text-sm font-bold ${
                    activity.points > 0 ? 'text-success' : 'text-warning'
                  }`}>
                    {activity.points > 0 ? '+' : ''}{activity.points} pts
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default ActivityFeed;