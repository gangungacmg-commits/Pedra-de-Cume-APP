import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/hooks/use-auth";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import Dashboard from "@/pages/dashboard";
import Members from "@/pages/members";
import Contributions from "@/pages/contributions";
import Reports from "@/pages/reports";
import CashPage from "@/pages/cash";
import ContributionsDashboard from "@/pages/contributions-dashboard";
import UsersPage from "@/pages/users";
import Login from "@/pages/login";
import NotFound from "@/pages/not-found";
import MemberTypesConfig from "@/pages/config/member-types";
import PastoresConfig from "@/pages/config/pastores";
import OfficiosConfig from "@/pages/config/officios";
import ExpenseTypesConfig from "@/pages/config/expense-types";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

function PrivateRoute({ component: Component, path, roles }: { component: React.ComponentType<any>, path: string, roles?: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Dashboard />; // Or an unauthorized page
  }

  return <Route path={path} component={Component} />;
}

function Router() {
  const { user } = useAuth();

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {user && <AppSidebar />}
      <main className="flex-1 overflow-auto bg-background p-6">
        <Switch>
          <Route path="/auth">
            {user ? <Dashboard /> : <Login />}
          </Route>
          <PrivateRoute path="/" component={Dashboard} />
          <PrivateRoute path="/contributions-dashboard" component={ContributionsDashboard} />
          <PrivateRoute path="/members" component={Members} roles={["admin", "secretaria", "viewer"]} />
          <PrivateRoute path="/contributions" component={Contributions} roles={["admin", "tesouraria", "viewer"]} />
          <PrivateRoute path="/cash" component={CashPage} roles={["admin", "tesouraria", "viewer"]} />
          <PrivateRoute path="/reports" component={Reports} />
          <PrivateRoute path="/users" component={UsersPage} roles={["admin"]} />
          <PrivateRoute path="/config/member-types" component={MemberTypesConfig} roles={["admin"]} />
          <PrivateRoute path="/config/pastores" component={PastoresConfig} roles={["admin"]} />
          <PrivateRoute path="/config/officios" component={OfficiosConfig} roles={["admin"]} />
          <PrivateRoute path="/config/expense-types" component={ExpenseTypesConfig} roles={["admin", "tesouraria"]} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SidebarProvider>
          <Router />
          <Toaster />
        </SidebarProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
