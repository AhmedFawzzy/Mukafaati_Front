interface PendingTask {
  id: string;
  title: string;
  type: "study" | "math";
  childName: string;
}

const PendingApprovals = () => {
  const pendingTasks: PendingTask[] = [
    {
      id: "1",
      title: "Complete Reading Assignment",
      type: "study",
      childName: "Sophia"
    },
    {
      id: "2",
      title: "Finish Math Homework",
      type: "math",
      childName: "Ethan"
    }
  ];

  const getTaskIcon = (type: string) => {
    switch (type) {
      case "study":
        return { icon: "book", color: "bg-blue-100 text-blue-600" };
      case "math":
        return { icon: "calculate", color: "bg-orange-100 text-orange-600" };
      default:
        return { icon: "task_alt", color: "bg-gray-100 text-gray-600" };
    }
  };

  return (
    <section>
      <h2 className="mb-4 text-lg sm:text-xl font-bold leading-tight tracking-[-0.015em] text-gray-800">Pending Approvals</h2>
      <div className="space-y-3 sm:space-y-4 rounded-xl border border-gray-200 bg-white p-4 sm:p-6 shadow-sm">
        {pendingTasks.map((task) => {
          const { icon, color } = getTaskIcon(task.type);
          return (
            <div key={task.id} className="flex items-center gap-3 sm:gap-4">
              <div className={`flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg ${color}`}>
                <span className="material-symbols-outlined text-sm sm:text-base">{icon}</span>
              </div>
              <div className="flex-grow min-w-0">
                <p className="font-medium text-gray-800 text-sm sm:text-base truncate">{task.title}</p>
                <p className="text-xs sm:text-sm text-gray-500">{task.childName}</p>
              </div>
            </div>
          );
        })}
        
        <button className="mt-3 sm:mt-4 flex h-9 sm:h-10 w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-xs sm:text-sm font-bold leading-normal text-gray-700 hover:bg-gray-200">
          <span>View All</span>
        </button>
      </div>
    </section>
  );
};

export default PendingApprovals;