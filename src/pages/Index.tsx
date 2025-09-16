import Header from "@/components/layout/Header";
import ChildCard from "@/components/dashboard/ChildCard";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import PendingApprovals from "@/components/dashboard/PendingApprovals";
import StatsOverview from "@/components/dashboard/StatsOverview";

const Index = () => {
  const children = [
    {
      id: "1",
      name: "Sophia",
      age: 8,
      points: 2500,
      completedTasks: 12
    },
    {
      id: "2", 
      name: "Ethan",
      age: 10,
      points: 3200,
      completedTasks: 15
    },
    {
      id: "3",
      name: "Amira", 
      age: 6,
      points: 1800,
      completedTasks: 8
    }
  ];

  return (
    <div className="min-h-screen bg-background islamic-pattern">
      <Header />
      
      <main className="container mx-auto px-6 py-8 lg:px-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Family Dashboard</h1>
          <p className="text-muted-foreground">
            Track your children's Islamic education and daily tasks with love and care
          </p>
        </div>

        <StatsOverview />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Children Overview - Takes 2 columns */}
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">group</span>
                Children Overview
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {children.map((child) => (
                  <ChildCard key={child.id} child={child} />
                ))}
              </div>
            </section>

            <ActivityFeed />
          </div>

          {/* Sidebar - Takes 1 column */}
          <div className="lg:col-span-1">
            <PendingApprovals />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
