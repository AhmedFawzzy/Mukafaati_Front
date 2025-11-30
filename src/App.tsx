import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { BalanceProvider } from "@/contexts/BalanceContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Index from "./pages/Index";
import Tasks from "./pages/Tasks";
import PendingTasks from "./pages/PendingTasks";
import TaskDetails from "./pages/TaskDetails";
import TaskCreate from "./pages/TaskCreate";
import TaskCreateFromTemplate from "./pages/TaskCreateFromTemplate";
import TaskSubmission from "./pages/TaskSubmission";
import TaskTemplates from "./pages/TaskTemplates";
import TaskTemplateCreate from "./pages/TaskTemplateCreate";
import Rewards from "./pages/Rewards";
import AddReward from "./pages/AddReward";
import ChildWallet from "./pages/ChildWallet";
import ChildRewardOrders from "./pages/ChildRewardOrders";
import Children from "./pages/Children";
import AddChild from "./pages/AddChild";
import EditChild from "./pages/EditChild";
import FamilyTree from "./pages/FamilyTree";
import CreateFamily from "./pages/CreateFamily";
import FamilyInvitation from "./pages/FamilyInvitation";
import Tools from "./pages/Tools";
import QuranChapters from "./pages/QuranChapters";
import QuranChapter from "./pages/QuranChapter";
import DailyAzkar from "./pages/DailyAzkar";
import ChatBot from "./pages/ChatBot";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Component to handle authenticated routes
const AuthenticatedApp = () => {
  return (
    <AuthGuard>
      <Routes>
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/register" element={<Navigate to="/" replace />} />
        <Route
          path="/"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Child', 'Admin']}>
              <Index />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Child', 'Admin']}>
              <Tasks />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pending-tasks"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Admin']}>
              <PendingTasks />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks/:taskId"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Child', 'Admin']}>
              <TaskDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks/create"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Admin']}>
              <TaskCreate />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks/create-from-template"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Admin']}>
              <TaskCreateFromTemplate />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks/:taskId/submit"
          element={
            <ProtectedRoute requiredRoles={['Child', 'Parent', 'Admin']}>
              <TaskSubmission />
            </ProtectedRoute>
          }
        />
        <Route
          path="/templates"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Admin']}>
              <TaskTemplates />
            </ProtectedRoute>
          }
        />
        <Route
          path="/templates/create"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Admin']}>
              <TaskTemplateCreate />
            </ProtectedRoute>
          }
        />
        <Route
          path="/rewards"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Child', 'Admin']}>
              <Rewards />
            </ProtectedRoute>
          }
        />
        <Route
          path="/rewards/add"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Admin']}>
              <AddReward />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wallet"
          element={
            <ProtectedRoute requiredRoles={['Child']}>
              <ChildWallet />
            </ProtectedRoute>
          }
        />
        <Route
          path="/child-orders"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Admin']}>
              <ChildRewardOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/children"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Admin']}>
              <Children />
            </ProtectedRoute>
          }
        />
        <Route
          path="/children/add"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Admin']}>
              <AddChild />
            </ProtectedRoute>
          }
        />
        <Route
          path="/children/edit/:id"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Admin']}>
              <EditChild />
            </ProtectedRoute>
          }
        />
        <Route
          path="/family-tree"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Admin']}>
              <FamilyTree />
            </ProtectedRoute>
          }
        />
        <Route
          path="/family/create"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Admin']}>
              <CreateFamily />
            </ProtectedRoute>
          }
        />
        <Route
          path="/family/invitation/:invitationId"
          element={
            <ProtectedRoute>
              <FamilyInvitation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tools"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Child', 'Admin']}>
              <Tools />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quran/chapter/:chapterId"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Child', 'Admin']}>
              <QuranChapter />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quran"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Child', 'Admin']}>
              <QuranChapters />
            </ProtectedRoute>
          }
        />
        <Route
          path="/daily-azkar"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Child', 'Admin']}>
              <DailyAzkar />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chatbot/:chatbotType"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Child', 'Admin']}>
              <ChatBot />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute requiredRoles={['Parent', 'Child', 'Admin']}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthGuard>
  );
};

// Component to handle unauthenticated routes
const UnauthenticatedApp = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

// Main App Router
const AppRouter = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated && user) {
    return (
      <BalanceProvider>
        <DashboardLayout>
          <AuthenticatedApp />
        </DashboardLayout>
      </BalanceProvider>
    );
  }

  return <UnauthenticatedApp />;
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <LanguageProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
              }}
            >
              <AppRouter />
            </BrowserRouter>
          </LanguageProvider>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
