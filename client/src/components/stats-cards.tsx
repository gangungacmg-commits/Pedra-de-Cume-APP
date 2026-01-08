import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardStats } from "@shared/schema";
import { DollarSign, TrendingUp, Users, Calendar } from "lucide-react";

interface StatsCardsProps {
  stats: DashboardStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="shadow-sm border-slate-200 hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-600">
            Total this Month
          </CardTitle>
          <DollarSign className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-slate-900">{formatCurrency(stats.totalMonth)}</div>
          <p className="text-xs text-slate-500 mt-1">Current calendar month</p>
        </CardContent>
      </Card>

      <Card className="shadow-sm border-slate-200 hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-600">
            Year to Date
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-emerald-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-slate-900">{formatCurrency(stats.totalYear)}</div>
          <p className="text-xs text-slate-500 mt-1">Total for {new Date().getFullYear()}</p>
        </CardContent>
      </Card>

      <Card className="shadow-sm border-slate-200 hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-600">
            Contributions
          </CardTitle>
          <Calendar className="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-slate-900">{stats.countMonth}</div>
          <p className="text-xs text-slate-500 mt-1">Transactions this month</p>
        </CardContent>
      </Card>
      
      {/* Placeholder for active members if that data existed in stats, or another metric */}
      <Card className="shadow-sm border-slate-200 hover:shadow-md transition-shadow bg-primary/5 border-primary/20">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-primary">
            System Status
          </CardTitle>
          <Users className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-primary">Active</div>
          <p className="text-xs text-primary/80 mt-1">Database connected</p>
        </CardContent>
      </Card>
    </div>
  );
}
