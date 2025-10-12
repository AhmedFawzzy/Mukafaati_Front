import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import ChildCard from "@/components/dashboard/ChildCard";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import PendingApprovals from "@/components/dashboard/PendingApprovals";

const Index = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Redirect users based on their role
  useEffect(() => {
    if (user?.role === 'Child') {
      navigate('/wallet', { replace: true });
    } else if (user?.role === 'Parent') {
      navigate('/tasks', { replace: true });
    }
  }, [user?.role, navigate]);
  const children = [
    {
      id: "1",
      name: "Sophia",
      age: 8,
      points: 2500,
      completedTasks: 12,
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuBGB47c_B5Xdew6WIdXtw97-AhycLD7oMsyEvKd1m3Kpaa4hTDnGFkuRk_TlmJtgypLzcqqlx1tZSFk8JrcFgr-yxuCds_1Pca7S64qmafQxESOKRQEhndtJ8sCsZGBSXYsCrfcR1P7q1dGKu43U0x1EaD5Tas-Zb3KKxJ7Nw4dMR7RZgdAIIYqREc2I5q0r3ke4Ti0zvf4i7wXiN6Fl1OzyTVWZHsg1Rw22cyc7FvY55SB5oT6yCT1i9cT7RVeppboCeDsX2mtTus"
    },
    {
      id: "2", 
      name: "Ethan",
      age: 10,
      points: 3200,
      completedTasks: 15,
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuA9Hk2Im0lO9TDOHqBNzlz0g2HkDwM9x7yu-64Sv2rKRTRQ7zfajB_eMgxanuym67cWMq-rILORwGUEmhThHXXMegNF2ulmVORp4yWspDDXr3px7Oke4aXRWtiHn9jtqO5RanyrEgy6WFUI8O-tU64QZt8eFbjmNtaL9kSZQAup-lhIATmDrvPUmMzE32FW_JsaztewLQCMgu1Ze7VaLWbaLSFUvkvh6u4yiDDBd05DCHq08ANI7K92w5bLck9ApIdxZ8z51KNBSpU"
    }
  ];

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
            <ActivityFeed />
          </section>
        </div>

        {/* Pending Approvals - Full width on mobile, sidebar on desktop */}
        <div className="xl:col-span-1">
          <PendingApprovals />
        </div>
      </div>
    </>
  );
};

export default Index;
