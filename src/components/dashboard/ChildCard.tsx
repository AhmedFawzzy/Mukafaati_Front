import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ChildCardProps {
  child: {
    id: string;
    name: string;
    age: number;
    points: number;
    completedTasks: number;
    avatar?: string;
  };
}

const ChildCard = ({ child }: ChildCardProps) => {
  return (
    <Card className="reward-card overflow-hidden group hover:scale-105 transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-bold text-primary-foreground">{child.name}</h3>
            <p className="text-sm text-primary-foreground/80">Age {child.age}</p>
          </div>
          <div className="h-16 w-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold text-primary-foreground backdrop-blur-sm shadow-lg">
            {child.name.charAt(0)}
          </div>
        </div>

        <div className="flex items-center gap-4 mb-4 text-sm font-medium text-primary-foreground/90">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-base text-reward-gold">star</span>
            <span>{child.points.toLocaleString()} pts</span>
          </div>
          <span className="text-primary-foreground/60">·</span>
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-base">task_alt</span>
            <span>{child.completedTasks} tasks</span>
          </div>
        </div>

        <Button 
          variant="secondary" 
          className="w-full bg-white/10 text-primary-foreground border-white/20 hover:bg-white/20 backdrop-blur-sm"
        >
          <span className="material-symbols-outlined mr-2">person</span>
          View Profile
        </Button>
      </CardContent>
    </Card>
  );
};

export default ChildCard;