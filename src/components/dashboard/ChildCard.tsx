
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
    <div className="flex flex-col gap-3 sm:gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-base sm:text-lg font-bold leading-tight text-gray-900">{child.name}</p>
          <p className="text-xs sm:text-sm font-normal leading-normal text-gray-500">Age {child.age}</p>
        </div>
        <div 
          className="h-12 w-12 sm:h-16 sm:w-16 flex-shrink-0 rounded-full bg-cover bg-center" 
          style={{
            backgroundImage: child.avatar 
              ? `url("${child.avatar}")` 
              : `url("https://lh3.googleusercontent.com/aida-public/AB6AXuBGB47c_B5Xdew6WIdXtw97-AhycLD7oMsyEvKd1m3Kpaa4hTDnGFkuRk_TlmJtgypLzcqqlx1tZSFk8JrcFgr-yxuCds_1Pca7S64qmafQxESOKRQEhndtJ8sCsZGBSXYsCrfcR1P7q1dGKu43U0x1EaD5Tas-Zb3KKxJ7Nw4dMR7RZgdAIIYqREc2I5q0r3ke4Ti0zvf4i7wXiN6Fl1OzyTVWZHsg1Rw22cyc7FvY55SB5oT6yCT1i9cT7RVeppboCeDsX2mtTus")`
          }}
        />
      </div>
      <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
        <div className="flex items-center gap-1 text-yellow-500">
          <span className="material-symbols-outlined text-sm sm:text-base">star</span>
          <span>{child.points.toLocaleString()} pts</span>
        </div>
        <span className="text-gray-400">·</span>
        <div className="flex items-center gap-1 text-green-500">
          <span className="material-symbols-outlined text-sm sm:text-base">task_alt</span>
          <span>{child.completedTasks} tasks</span>
        </div>
      </div>
      <button className="flex h-9 sm:h-10 w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-primary-500 text-xs sm:text-sm font-bold leading-normal text-white hover:bg-primary-600">
        <span>View Profile</span>
      </button>
    </div>
  );
};

export default ChildCard;