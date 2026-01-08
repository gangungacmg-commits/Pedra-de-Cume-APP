import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Users, 
  Banknote, 
  PieChart, 
  LogOut, 
  Church
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface LayoutShellProps {
  children: React.ReactNode;
}

export function LayoutShell({ children }: LayoutShellProps) {
  const [location] = useLocation();
  const { logoutMutation, user } = useAuth();

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Members", href: "/members", icon: Users },
    { name: "Contributions", href: "/contributions", icon: Banknote },
    { name: "Reports", href: "/reports", icon: PieChart },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <div className="hidden md:flex w-64 flex-col fixed inset-y-0 z-50 bg-white border-r border-slate-200 shadow-sm">
        <div className="flex h-16 shrink-0 items-center px-6 border-b border-slate-100">
          <Church className="h-8 w-8 text-primary mr-2" />
          <h1 className="text-xl font-bold text-slate-900 font-display">Ecclesia</h1>
        </div>
        <div className="flex flex-1 flex-col gap-y-7 px-4 py-6">
          <nav className="flex flex-1 flex-col">
            <ul role="list" className="space-y-1">
              {navigation.map((item) => {
                const isActive = location === item.href;
                return (
                  <li key={item.name}>
                    <Link href={item.href}>
                      <a
                        className={cn(
                          isActive
                            ? "bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                          "group flex gap-x-3 rounded-xl p-3 text-sm font-semibold leading-6 transition-all duration-200"
                        )}
                      >
                        <item.icon
                          className={cn(
                            isActive ? "text-primary" : "text-slate-400 group-hover:text-slate-600",
                            "h-5 w-5 shrink-0 transition-colors"
                          )}
                          aria-hidden="true"
                        />
                        {item.name}
                      </a>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          
          <div className="mt-auto border-t border-slate-100 pt-6">
            <div className="flex items-center gap-x-3 px-2 mb-4">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                {user?.username.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-slate-900">{user?.fullName}</span>
                <span className="text-xs text-slate-500 capitalize">{user?.role}</span>
              </div>
            </div>
            <Button 
              variant="outline" 
              className="w-full justify-start text-slate-600 hover:text-red-600 hover:bg-red-50 hover:border-red-200"
              onClick={() => logoutMutation.mutate()}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 md:pl-64">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-enter">
          {children}
        </div>
      </main>
    </div>
  );
}
