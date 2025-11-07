import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import InviteMemberModal from "@/components/modals/InviteMemberModal";
import { UserResponse } from "@/services/api";

interface FamilyMember {
  id: string;
  name: string;
  role: "Parent" | "Child" | "Watcher" | "Grandfather" | "Grandmother" | "Uncle" | "Aunt";
  avatar: string;
}

const FamilyTree = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [scale, setScale] = useState(1);
  const [hoveredMember, setHoveredMember] = useState<string | null>(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  // Static data matching the design
  const familyData = {
    grandparents: [
      {
        id: "g1",
        name: "Robert Smith",
        role: "Grandfather" as const,
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuC661qAi6WPmtHbYslUAVyzCfwo8vJLnSf7Y1sUBD7-8dLApk8PiytL0c8yZBfH1o0dVIqOR3Ierup_5sUNDt93O7w5cb9eseLAA0urAADQUFeUmzJ5zFSls8Y2ub5K0b__4G0ke7BqdjN6oB4vI4fbW_toaiX-ND6-qY9tLSvwkIztWAmusAQCnZKjYplxh8A4bKSbbmVb4TX8MFImCzB4jmnxM197js8G8TNIbBBmfskFvmmocgf2RhQpg4P1gR-2al4wRutB5x0"
      },
      {
        id: "g2",
        name: "Margaret Smith",
        role: "Grandmother" as const,
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuAfQbVD8zZnZ17VzhAgSG4Qr023nTuVuG0pPxlw-ZWzIUp4kn-dPnIbOeuIdiqJK1rrx2XkU_IqH3ELqnDQdRhrLgoqBn2ZzhpLRzDs6rcv8lTUsyiBLHDNjXghX7_8ksXvEVMngQjANldboEslcsDP2QDt6uNRVRj8zz0Qw7B5sjjavEaiUZDwBhEA8UVTgECag9Jc61x6VqyQcfu4CnT2JYapwDuAERzQcX8HVXzy6ZO6HygHBPhRzbRkQiGBJIHIiWr6h6pzQ60"
      }
    ],
    parents: [
      {
        id: "1",
        name: "Sarah Smith",
        role: "Parent" as const,
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuAfQbVD8zZnZ17VzhAgSG4Qr023nTuVuG0pPxlw-ZWzIUp4kn-dPnIbOeuIdiqJK1rrx2XkU_IqH3ELqnDQdRhrLgoqBn2ZzhpLRzDs6rcv8lTUsyiBLHDNjXghX7_8ksXvEVMngQjANldboEslcsDP2QDt6uNRVRj8zz0Qw7B5sjjavEaiUZDwBhEA8UVTgECag9Jc61x6VqyQcfu4CnT2JYapwDuAERzQcX8HVXzy6ZO6HygHBPhRzbRkQiGBJIHIiWr6h6pzQ60"
      },
      {
        id: "2",
        name: "Tom Smith",
        role: "Parent" as const,
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuC661qAi6WPmtHbYslUAVyzCfwo8vJLnSf7Y1sUBD7-8dLApk8PiytL0c8yZBfH1o0dVIqOR3Ierup_5sUNDt93O7w5cb9eseLAA0urAADQUFeUmzJ5zFSls8Y2ub5K0b__4G0ke7BqdjN6oB4vI4fbW_toaiX-ND6-qY9tLSvwkIztWAmusAQCnZKjYplxh8A4bKSbbmVb4TX8MFImCzB4jmnxM197js8G8TNIbBBmfskFvmmocgf2RhQpg4P1gR-2al4wRutB5x0"
      }
    ],
    unclesAndAunts: [
      {
        id: "u1",
        name: "Uncle Mike",
        role: "Uncle" as const,
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuC661qAi6WPmtHbYslUAVyzCfwo8vJLnSf7Y1sUBD7-8dLApk8PiytL0c8yZBfH1o0dVIqOR3Ierup_5sUNDt93O7w5cb9eseLAA0urAADQUFeUmzJ5zFSls8Y2ub5K0b__4G0ke7BqdjN6oB4vI4fbW_toaiX-ND6-qY9tLSvwkIztWAmusAQCnZKjYplxh8A4bKSbbmVb4TX8MFImCzB4jmnxM197js8G8TNIbBBmfskFvmmocgf2RhQpg4P1gR-2al4wRutB5x0"
      },
      {
        id: "a1",
        name: "Aunt Jane",
        role: "Aunt" as const,
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDzi0ALay1GD5FkmHInb5WPMdY60ND-XzP6n0e9Wu8DAs5f-T-99FacheUYwKojXsDgCuTnzIFgt9xKoiaNYz2ZcaUBrC1NS6gM94m4V9cqHm4t6CavTF9Wwqi-w4dyRNBemOSFqTe7ATOXi7PHzMgXDBBvxkGdWAsaUuRU0zQiJLWi8UKxH5TwugWPTvCY7M_AqbGrHR4DG9KNlwoc1DDm60Jzrqe-mkUtSe8Jikr0EdzFmrU9wYP7mMK6KFWMNTGERliMegYbXqU"
      }
    ],
    children: [
      {
        id: "3",
        name: "Leo Smith",
        role: "Child" as const,
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuCyMyVcRnAtmbTYnV4awOFlaSdRO-u8dtwx6h07xTmdhMOHi_cH3gX3uYqjAdqWE4tRQQzadnSFxRIaFqgsuuuzmhcSfHppyUNvvBoW0nYLLV1FoIGs69zS1K1vMoV3CZJgYaKE-KdAtNZDSSfVm2xbjQ3BJrAvhUE4dStLBWjcu4Dnl3SsyzJM4dnWuZX0iyn5RPEgK337TsN7hVeMUG3iouIgyScXzk4feAqFK37bDCLzcz5kcFOPpl1Zd5dOSj8uKiZ__F_dN34"
      },
      {
        id: "4",
        name: "Mia Smith",
        role: "Child" as const,
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuB1lB5e5QfFXsXu8atJoOhiP-8v-rVk4UU-POfF0k73XTBqWdfI5aJ2JIleUU8ZPJSnGXJf_8lNLNNpkZrkPRhno1HL0eUkUuk44eht5cA8AHmc2p7E6EOd4YKfzJxPmDtNiZxF0DaqoPjM1xxTLwq_Cxg3PeXc0GLkpEXRHsmd-zHhhovwNqN8CTf24q_migZnJGFq6OhSrr_eWSWEgdthqCvUcJx989uNvpDhWt7UeEm6hcBSnRSueObkP84_AAV828DQhDeFiRc"
      }
    ],
    watchers: [
      {
        id: "5",
        name: "Aunt Jane",
        role: "Watcher" as const,
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDzi0ALay1GD5FkmHInb5WPMdY60ND-XzP6n0e9Wu8DAs5f-T-99FacheUYwKojXsDgCuTnzIFgt9xKoiaNYz2ZcaUBrC1NS6gM94m4V9cqHm4t6CavTF9Wwqi-w4dyRNBemOSFqTe7ATOXi7PHzMgXDBBvxkGdWAsaUuRU0zQiJLWi8UKxH5TwugWPTvCY7M_AqbGrHR4DG9KNlwoc1DDm60Jzrqe-mkUtSe8Jikr0EdzFmrU9wYP7mMK6KFWMNTGERliMegYbXqU"
      }
    ]
  };

  const getBorderColor = (role: string) => {
    switch (role) {
      case "Parent": return "border-primary-500";
      case "Child": return "border-teal-500";
      case "Grandfather":
      case "Grandmother": return "border-purple-500";
      case "Uncle":
      case "Aunt": return "border-orange-500";
      case "Watcher": return "border-dashed border-gray-400 dark:border-gray-500";
      default: return "border-gray-400";
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto p-8">
        <header className="flex flex-wrap justify-between items-center gap-4 mb-4">
          <h1 className="text-gray-900 dark:text-gray-100 text-4xl font-black leading-tight tracking-[-0.033em]">
            My Family Tree
          </h1>

          {/* zoom controls ------------------------ */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setScale((s) => Math.max(0.5, s - 0.1))}
              className="px-4 py-1 rounded-full bg-gray-200 dark:bg-gray-700 text-xl font-bold"
            >
              –
            </button>
            <span className="text-gray-700 dark:text-gray-300 w-10 text-center">{(scale*100).toFixed(0)}%</span>
            <button
              onClick={() => setScale((s) => Math.min(2, s + 0.1))}
              className="px-4 py-1 rounded-full bg-gray-200 dark:bg-gray-700 text-xl font-bold"
            >
              +
            </button>
          </div>
        </header>

        {/* ZOOM WRAPPER --------------------------- */}
        <div
          className="origin-top"
          style={{
            transform: `scale(${scale})`,
            transition: "transform 0.2s ease",
          }}
        >
          <div className="relative flex flex-col items-center space-y-16 py-8">
            {/* Grandparents Row */}
            {familyData.grandparents.length > 0 && (
              <div className="relative flex justify-center gap-8">
                {familyData.grandparents.map((grandparent, index) => (
                  <div
                    key={grandparent.id}
                    className="flex flex-col items-center group relative"
                    onMouseEnter={() => setHoveredMember(grandparent.id)}
                    onMouseLeave={() => setHoveredMember(null)}
                  >
                    <div
                      className={`bg-center bg-no-repeat aspect-square bg-cover rounded-full w-20 h-20 border-4 ${getBorderColor(
                        grandparent.role
                      )} shadow-lg relative z-10`}
                      style={{ backgroundImage: `url("${grandparent.avatar}")` }}
                    />
                    <div className="mt-3 text-center">
                      <p className="text-gray-900 dark:text-gray-100 text-base font-bold">
                        {grandparent.name}
                      </p>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">{grandparent.role}</p>
                    </div>
                  </div>
                ))}
                
                {/* Horizontal line connecting grandparents */}
                <div className="absolute top-10 left-1/2 -translate-x-1/2 w-32 h-px bg-gray-300 dark:bg-gray-600 z-0"></div>
                
                {/* Vertical line down from grandparents */}
                <div className="absolute top-20 left-1/2 -translate-x-1/2 w-px h-16 bg-gray-300 dark:bg-gray-600 z-0"></div>
              </div>
            )}

            {/* Parents and Siblings Row */}
            <div className="relative grid grid-cols-4 gap-6 items-start justify-items-center w-full max-w-3xl mx-auto px-4">
              {/* Enhanced connecting lines with gradient */}
              <div className="absolute top-10 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-200 via-green-200 to-orange-200 dark:from-orange-800 dark:via-green-800 dark:to-orange-800 z-0 shadow-sm"></div>
              
              {/* Enhanced vertical lines with glow effect */}
              <div className="absolute top-0 left-[12.5%] w-0.5 h-10 bg-gradient-to-b from-purple-300 to-orange-300 dark:from-purple-700 dark:to-orange-700 z-0 shadow-sm"></div>
              <div className="absolute top-0 left-[37.5%] w-0.5 h-10 bg-gradient-to-b from-purple-300 to-green-300 dark:from-purple-700 dark:to-green-700 z-0 shadow-sm"></div>
              <div className="absolute top-0 left-[62.5%] w-0.5 h-10 bg-gradient-to-b from-purple-300 to-green-300 dark:from-purple-700 dark:to-green-700 z-0 shadow-sm"></div>
              <div className="absolute top-0 left-[87.5%] w-0.5 h-10 bg-gradient-to-b from-purple-300 to-orange-300 dark:from-purple-700 dark:to-orange-700 z-0 shadow-sm"></div>

              {/* Aunt Jane - Left side with enhanced styling */}
              <div 
                className="flex flex-col items-center group relative z-10 cursor-pointer transform transition-all duration-300 hover:scale-105"
                onMouseEnter={() => setHoveredMember(familyData.unclesAndAunts[1]?.id)}
                onMouseLeave={() => setHoveredMember(null)}
              >
                <div className="relative">
                  <div
                    className={`bg-center bg-no-repeat aspect-square bg-cover rounded-full w-20 h-20 border-4 ${getBorderColor("Aunt")} shadow-xl transition-all duration-300 group-hover:shadow-2xl group-hover:border-orange-400 group-hover:-translate-y-1`}
                    style={{ backgroundImage: `url("${familyData.unclesAndAunts[1]?.avatar}")` }}
                  />
                  {/* Glow effect on hover */}
                  <div className="absolute inset-0 rounded-full bg-orange-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md -z-10"></div>
                  
                  {/* Action buttons on hover */}
                  {hoveredMember === familyData.unclesAndAunts[1]?.id && (
                    <div className="absolute -top-2 -right-2 flex flex-col gap-1 animate-fade-in">
                      <button className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 shadow-lg border-2 border-orange-300 flex items-center justify-center text-orange-600 hover:bg-orange-50 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-110">
                        <span className="material-symbols-outlined text-sm">visibility</span>
                      </button>
                      <button className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 shadow-lg border-2 border-orange-300 flex items-center justify-center text-orange-600 hover:bg-orange-50 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-110">
                        <span className="material-symbols-outlined text-sm">edit</span>
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="mt-4 text-center transform transition-all duration-300 group-hover:-translate-y-1">
                  <p className="text-gray-900 dark:text-gray-100 text-base font-bold group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors duration-300">
                    {familyData.unclesAndAunts[1]?.name}
                  </p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm group-hover:text-orange-500 transition-colors duration-300">
                    {familyData.unclesAndAunts[1]?.role}
                  </p>
                  {/* Role badge */}
                  <div className="mt-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    Family Member
                  </div>
                </div>
              </div>

              {/* Sarah Smith - Parent with enhanced styling */}
              <div 
                className="flex flex-col items-center group relative z-10 cursor-pointer transform transition-all duration-300 hover:scale-105"
                onMouseEnter={() => setHoveredMember(familyData.parents[0]?.id)}
                onMouseLeave={() => setHoveredMember(null)}
              >
                <div className="relative">
                  <div
                    className={`bg-center bg-no-repeat aspect-square bg-cover rounded-full w-28 h-28 border-4 ${getBorderColor("Parent")} shadow-xl transition-all duration-300 group-hover:shadow-2xl group-hover:border-green-400 group-hover:-translate-y-2 ring-4 ring-green-100 dark:ring-green-900 ring-opacity-50`}
                    style={{ backgroundImage: `url("${familyData.parents[0]?.avatar}")` }}
                  />
                  {/* Enhanced glow effect for parents */}
                  <div className="absolute inset-0 rounded-full bg-green-400/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-lg -z-10"></div>
                  
                  {/* Crown icon for parents */}
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center shadow-md">
                    <span className="material-symbols-outlined text-xs text-yellow-800">star</span>
                  </div>
                  
                  {/* Action buttons on hover */}
                  {hoveredMember === familyData.parents[0]?.id && (
                    <div className="absolute -top-2 -right-2 flex flex-col gap-1 animate-fade-in">
                      <button className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 shadow-lg border-2 border-green-300 flex items-center justify-center text-green-600 hover:bg-green-50 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-110">
                        <span className="material-symbols-outlined text-sm">visibility</span>
                      </button>
                      <button className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 shadow-lg border-2 border-green-300 flex items-center justify-center text-green-600 hover:bg-green-50 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-110">
                        <span className="material-symbols-outlined text-sm">edit</span>
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="mt-4 text-center transform transition-all duration-300 group-hover:-translate-y-2">
                  <p className="text-gray-900 dark:text-gray-100 text-lg font-bold group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors duration-300">
                    {familyData.parents[0]?.name}
                  </p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm group-hover:text-green-500 transition-colors duration-300 font-medium">
                    {familyData.parents[0]?.role}
                  </p>
                  {/* Enhanced role badge for parents */}
                  <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-sm">
                    ✨ Primary Guardian
                  </div>
                </div>
                
                {/* Enhanced vertical line down to children */}
                <div className="absolute top-28 left-1/2 -translate-x-1/2 w-0.5 h-20 bg-gradient-to-b from-green-400 to-teal-400 dark:from-green-600 dark:to-teal-600 z-0 shadow-sm"></div>
              </div>

              {/* Tom Smith - Parent with enhanced styling */}
              <div 
                className="flex flex-col items-center group relative z-10 cursor-pointer transform transition-all duration-300 hover:scale-105"
                onMouseEnter={() => setHoveredMember(familyData.parents[1]?.id)}
                onMouseLeave={() => setHoveredMember(null)}
              >
                <div className="relative">
                  <div
                    className={`bg-center bg-no-repeat aspect-square bg-cover rounded-full w-28 h-28 border-4 ${getBorderColor("Parent")} shadow-xl transition-all duration-300 group-hover:shadow-2xl group-hover:border-green-400 group-hover:-translate-y-2 ring-4 ring-green-100 dark:ring-green-900 ring-opacity-50`}
                    style={{ backgroundImage: `url("${familyData.parents[1]?.avatar}")` }}
                  />
                  {/* Enhanced glow effect for parents */}
                  <div className="absolute inset-0 rounded-full bg-green-400/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-lg -z-10"></div>
                  
                  {/* Crown icon for parents */}
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center shadow-md">
                    <span className="material-symbols-outlined text-xs text-yellow-800">star</span>
                  </div>
                  
                  {/* Action buttons on hover */}
                  {hoveredMember === familyData.parents[1]?.id && (
                    <div className="absolute -top-2 -right-2 flex flex-col gap-1 animate-fade-in">
                      <button className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 shadow-lg border-2 border-green-300 flex items-center justify-center text-green-600 hover:bg-green-50 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-110">
                        <span className="material-symbols-outlined text-sm">visibility</span>
                      </button>
                      <button className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 shadow-lg border-2 border-green-300 flex items-center justify-center text-green-600 hover:bg-green-50 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-110">
                        <span className="material-symbols-outlined text-sm">edit</span>
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="mt-4 text-center transform transition-all duration-300 group-hover:-translate-y-2">
                  <p className="text-gray-900 dark:text-gray-100 text-lg font-bold group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors duration-300">
                    {familyData.parents[1]?.name}
                  </p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm group-hover:text-green-500 transition-colors duration-300 font-medium">
                    {familyData.parents[1]?.role}
                  </p>
                  {/* Enhanced role badge for parents */}
                  <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-sm">
                    ✨ Primary Guardian
                  </div>
                </div>
                
                {/* Enhanced vertical line down to children */}
                <div className="absolute top-28 left-1/2 -translate-x-1/2 w-0.5 h-20 bg-gradient-to-b from-green-400 to-teal-400 dark:from-green-600 dark:to-teal-600 z-0 shadow-sm"></div>
              </div>

              {/* Uncle Mike - Right side with enhanced styling */}
              <div 
                className="flex flex-col items-center group relative z-10 cursor-pointer transform transition-all duration-300 hover:scale-105"
                onMouseEnter={() => setHoveredMember(familyData.unclesAndAunts[0]?.id)}
                onMouseLeave={() => setHoveredMember(null)}
              >
                <div className="relative">
                  <div
                    className={`bg-center bg-no-repeat aspect-square bg-cover rounded-full w-20 h-20 border-4 ${getBorderColor("Uncle")} shadow-xl transition-all duration-300 group-hover:shadow-2xl group-hover:border-orange-400 group-hover:-translate-y-1`}
                    style={{ backgroundImage: `url("${familyData.unclesAndAunts[0]?.avatar}")` }}
                  />
                  {/* Glow effect on hover */}
                  <div className="absolute inset-0 rounded-full bg-orange-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md -z-10"></div>
                  
                  {/* Action buttons on hover */}
                  {hoveredMember === familyData.unclesAndAunts[0]?.id && (
                    <div className="absolute -top-2 -right-2 flex flex-col gap-1 animate-fade-in">
                      <button className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 shadow-lg border-2 border-orange-300 flex items-center justify-center text-orange-600 hover:bg-orange-50 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-110">
                        <span className="material-symbols-outlined text-sm">visibility</span>
                      </button>
                      <button className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 shadow-lg border-2 border-orange-300 flex items-center justify-center text-orange-600 hover:bg-orange-50 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-110">
                        <span className="material-symbols-outlined text-sm">edit</span>
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="mt-4 text-center transform transition-all duration-300 group-hover:-translate-y-1">
                  <p className="text-gray-900 dark:text-gray-100 text-base font-bold group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors duration-300">
                    {familyData.unclesAndAunts[0]?.name}
                  </p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm group-hover:text-orange-500 transition-colors duration-300">
                    {familyData.unclesAndAunts[0]?.role}
                  </p>
                  {/* Role badge */}
                  <div className="mt-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    Family Member
                  </div>
                </div>
              </div>
              
              {/* Enhanced horizontal line connecting parents to children */}
              <div className="absolute top-48 left-[40%] right-[20%] h-0.5 bg-gradient-to-r from-green-400 to-teal-400 dark:from-green-600 dark:to-teal-600 z-0 shadow-sm"></div>
            </div>

            {/* Children Row */}
            <div className="relative grid grid-cols-4 gap-6 items-center justify-items-center w-full max-w-3xl mx-auto">
              {/* Empty space to align with aunt */}
              <div></div>
              
              {/* Leo Smith - Child */}
              <div className="relative flex flex-col items-center z-10">
                <div
                  className="flex flex-col items-center group"
                  onMouseEnter={() => setHoveredMember(familyData.children[0]?.id)}
                  onMouseLeave={() => setHoveredMember(null)}
                >
                  <div
                    className={`bg-center bg-no-repeat aspect-square bg-cover rounded-full w-24 h-24 border-4 ${getBorderColor("Child")} shadow-lg`}
                    style={{ backgroundImage: `url("${familyData.children[0]?.avatar}")` }}
                  />
                  <div className="mt-3 text-center">
                    <p className="text-gray-900 dark:text-gray-100 text-lg font-bold">
                      {familyData.children[0]?.name}
                    </p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">{familyData.children[0]?.role}</p>
                  </div>
                </div>
              </div>

              {/* Mia Smith - Child */}
              <div className="relative flex flex-col items-center z-10">
                <div
                  className="flex flex-col items-center group"
                  onMouseEnter={() => setHoveredMember(familyData.children[1]?.id)}
                  onMouseLeave={() => setHoveredMember(null)}
                >
                  <div
                    className={`bg-center bg-no-repeat aspect-square bg-cover rounded-full w-24 h-24 border-4 ${getBorderColor("Child")} shadow-lg`}
                    style={{ backgroundImage: `url("${familyData.children[1]?.avatar}")` }}
                  />
                  <div className="mt-3 text-center">
                    <p className="text-gray-900 dark:text-gray-100 text-lg font-bold">
                      {familyData.children[1]?.name}
                    </p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">{familyData.children[1]?.role}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Watchers Row */}
            {familyData.watchers.length > 0 && (
              <div className="flex justify-center">
                {familyData.watchers.map((watcher) => (
                  <div
                    key={watcher.id}
                    className="flex flex-col items-center group"
                    onMouseEnter={() => setHoveredMember(watcher.id)}
                    onMouseLeave={() => setHoveredMember(null)}
                  >
                    <div
                      className={`bg-center bg-no-repeat aspect-square bg-cover rounded-full w-24 h-24 border-4 ${getBorderColor(
                        watcher.role
                      )} shadow-lg`}
                      style={{ backgroundImage: `url("${watcher.avatar}")` }}
                    />
                    <div className="mt-3 text-center">
                      <p className="text-gray-900 dark:text-gray-100 text-lg font-bold">
                        {watcher.name}
                      </p>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">{watcher.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* bottom action -------------------------- */}
        <div className="w-full flex justify-center gap-4 mt-12">
          <button
            onClick={() => setIsInviteModalOpen(true)}
            className="flex min-w-[84px] cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl h-12 px-6 bg-primary-500 text-white text-base font-bold leading-normal tracking-[0.015em] hover:bg-primary-600 transition-colors shadow-lg shadow-primary-500/30"
          >
            <span className="material-symbols-outlined">person_add</span>
            <span className="truncate">{t('familyTree.inviteMember')}</span>
          </button>
          <button
            onClick={() => navigate("/children")}
            className="flex min-w-[84px] cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl h-12 px-6 bg-primary-500 text-white text-base font-bold leading-normal tracking-[0.015em] hover:bg-primary-600 transition-colors shadow-lg shadow-primary-500/30"
          >
            <span className="material-symbols-outlined">add</span>
            <span className="truncate">Add Family Member</span>
          </button>
        </div>

        {/* Invite Member Modal */}
        <InviteMemberModal
          isOpen={isInviteModalOpen}
          onClose={() => setIsInviteModalOpen(false)}
          onUserSelect={(user: UserResponse) => {
            // TODO: Implement actual invite functionality
            console.log('Selected user:', user);
            // You can add API call here to invite the user to the family
          }}
        />
      </div>
    </div>
  );
};

export default FamilyTree;
