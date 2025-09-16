import { Card, CardContent } from "@/components/ui/card";

const StatsOverview = () => {
  const stats = [
    {
      title: "Total Children",
      value: "3",
      icon: "group",
      color: "text-primary bg-primary/10",
      change: "+1 this month"
    },
    {
      title: "Tasks Completed Today",
      value: "12",
      icon: "task_alt",
      color: "text-success bg-success/10",
      change: "+8 from yesterday"
    },
    {
      title: "Points Earned This Week",
      value: "450",
      icon: "star",
      color: "text-reward-gold bg-yellow-100",
      change: "+125 from last week"
    },
    {
      title: "Active Streaks",
      value: "2",
      icon: "local_fire_department",
      color: "text-info bg-info/10",
      change: "Longest: 12 days"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <Card key={index} className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">{stat.title}</p>
                <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${stat.color}`}>
                <span className="material-symbols-outlined text-xl">{stat.icon}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default StatsOverview;