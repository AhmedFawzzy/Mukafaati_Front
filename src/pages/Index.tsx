import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { apiService, ChildOverviewDto, ActivityItemDto, PendingApprovalDto } from "@/services/api";
import ChildCard from "@/components/dashboard/ChildCard";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import PendingApprovals from "@/components/dashboard/PendingApprovals";

const Index = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  interface ChildCardData {
    id: string;
    name: string;
    age: number;
    points: number;
    completedTasks: number;
    avatar?: string;
  }
  const [children, setChildren] = useState<ChildCardData[]>([]);
  const [recentActivities, setRecentActivities] = useState<ActivityItemDto[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<PendingApprovalDto[]>([]);

  // Redirect Child users to tasks page since they don't have access to dashboard
  useEffect(() => {
    if (user?.role === 'Child') {
      navigate('/tasks', { replace: true });
    }
  }, [user?.role, navigate]);

  // Load landing data (children overview)
  useEffect(() => {
    if (!user || user.role === 'Child') return;
    let isMounted = true;
    apiService
      .getLandingPage()
      .then((data) => {
        if (!isMounted) return;
        setChildren((data.children ?? []).map((c: ChildOverviewDto) => ({
          id: c.id,
          name: c.name ?? '',
          age: c.age,
          points: c.points,
          completedTasks: c.completedTasks,
          avatar: c.avatar ?? undefined,
        })));
        setRecentActivities(data.recentActivities ?? []);
        setPendingApprovals(data.pendingApprovals ?? []);
      })
      .catch((err) => {
        console.error('Failed to load landing data', err);
      });
    return () => {
      isMounted = false;
    };
  }, [user]);

  return (
    <>
      <div className="mb-6 lg:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold leading-tight text-gray-900">Dashboard</h1>
        <p className="text-sm sm:text-base font-normal leading-normal text-gray-500">Manage your children's tasks and rewards</p>
      </div>

      <div className="space-y-6 lg:space-y-0 lg:grid lg:grid-cols-1 lg:gap-8 xl:grid-cols-3">
        {/* Children Overview and Activity Feed - Takes 2 columns on desktop */}
        <div className="xl:col-span-2 space-y-6 lg:space-y-8">
          <section>
            <h2 className="mb-4 text-lg sm:text-xl font-bold leading-tight tracking-[-0.015em] text-gray-800">Children Overview</h2>
            <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2">
              {children.map((child) => (
                <ChildCard key={child.id} child={child} />
              ))}
            </div>
          </section>

          <section>
            <ActivityFeed items={recentActivities} />
          </section>
        </div>

        {/* Pending Approvals - Full width on mobile, sidebar on desktop */}
        <div className="xl:col-span-1">
          <PendingApprovals items={pendingApprovals} />
        </div>
      </div>
    </>
  );
};

export default Index;
