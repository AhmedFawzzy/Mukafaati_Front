import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface PendingTask {
  id: string;
  title: string;
  type: "quran" | "study" | "chores" | "course";
  childName: string;
  submittedAt: string;
  points: number;
  attachment?: string;
}

const PendingApprovals = () => {
  const { toast } = useToast();
  
  const pendingTasks: PendingTask[] = [
    {
      id: "1",
      title: "Surah Al-Baqarah Verses 1-10",
      type: "quran",
      childName: "Sophia",
      submittedAt: "2 hours ago",
      points: 50,
      attachment: "voice_recording"
    },
    {
      id: "2",
      title: "Mathematics Assignment",
      type: "study",
      childName: "Ethan",
      submittedAt: "1 hour ago",
      points: 30
    },
    {
      id: "3",
      title: "Morning Azkar Recitation",
      type: "quran",
      childName: "Sophia",
      submittedAt: "30 minutes ago",
      points: 15
    }
  ];

  const getTaskIcon = (type: string) => {
    switch (type) {
      case "quran":
        return { icon: "menu_book", color: "text-primary bg-primary/10" };
      case "study":
        return { icon: "school", color: "text-info bg-info/10" };
      case "chores":
        return { icon: "cleaning_services", color: "text-warning bg-warning/10" };
      case "course":
        return { icon: "video_library", color: "text-success bg-success/10" };
      default:
        return { icon: "task_alt", color: "text-muted-foreground bg-muted" };
    }
  };

  const handleApprove = (taskId: string, childName: string, points: number) => {
    toast({
      title: "Task Approved! ✅",
      description: `${childName} earned ${points} points!`,
    });
  };

  const handleReject = (taskId: string, childName: string) => {
    toast({
      title: "Task Needs Revision",
      description: `Feedback sent to ${childName}`,
      variant: "destructive",
    });
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <span className="material-symbols-outlined text-warning animate-bounce-gentle">pending_actions</span>
          Pending Approvals
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {pendingTasks.map((task) => {
          const { icon, color } = getTaskIcon(task.type);
          return (
            <div key={task.id} className="flex items-center gap-4 rounded-lg border border-border bg-card p-4">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${color}`}>
                <span className="material-symbols-outlined">{icon}</span>
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="font-medium text-card-foreground truncate">{task.title}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{task.childName}</span>
                  <span>•</span>
                  <span>{task.submittedAt}</span>
                  {task.attachment && (
                    <>
                      <span>•</span>
                      <span className="material-symbols-outlined text-xs">attachment</span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <span className="material-symbols-outlined text-reward-gold text-sm">star</span>
                  <span className="text-sm font-medium text-reward-gold">{task.points} points</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => handleApprove(task.id, task.childName, task.points)}
                  className="bg-success hover:bg-success/90 text-white"
                >
                  <span className="material-symbols-outlined text-sm mr-1">check</span>
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleReject(task.id, task.childName)}
                  className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                >
                  <span className="material-symbols-outlined text-sm mr-1">close</span>
                  Reject
                </Button>
              </div>
            </div>
          );
        })}

        <Button variant="outline" className="w-full mt-4">
          <span className="material-symbols-outlined mr-2">visibility</span>
          View All Pending Tasks
        </Button>
      </CardContent>
    </Card>
  );
};

export default PendingApprovals;