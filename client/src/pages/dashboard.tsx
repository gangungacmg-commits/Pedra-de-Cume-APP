import { useStats } from "@/hooks/use-contributions";
import { StatsCards } from "@/components/stats-cards";
import { DashboardCharts } from "@/components/charts";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import { ContributionForm } from "@/components/contribution-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";

export default function DashboardPage() {
  const { data: stats, isLoading } = useStats();
  const [isContributionModalOpen, setIsContributionModalOpen] = useState(false);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (!stats) return null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 font-display">Dashboard</h2>
          <p className="text-slate-500 mt-1">Financial overview and recent activity</p>
        </div>
        <Button 
          onClick={() => setIsContributionModalOpen(true)}
          className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25 rounded-xl"
        >
          <Plus className="mr-2 h-4 w-4" /> New Contribution
        </Button>
      </div>

      <StatsCards stats={stats} />

      <DashboardCharts 
        monthlyData={stats.monthlyData} 
        byTypeData={stats.byTypeData} 
      />

      <Card className="shadow-sm border-slate-200">
        <CardHeader>
          <CardTitle>Recent Contributions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50/50">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Member</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentContributions.map((contribution) => (
                  <tr key={contribution.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 text-slate-600">
                      {format(new Date(contribution.date), "MMM d, yyyy")}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {contribution.member?.fullName || "Anonymous"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 capitalize">
                        {contribution.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">
                      ${(contribution.amount / 100).toFixed(2)}
                    </td>
                  </tr>
                ))}
                {stats.recentContributions.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                      No recent contributions found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <ContributionForm 
        open={isContributionModalOpen} 
        onOpenChange={setIsContributionModalOpen} 
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-40 rounded-xl" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Skeleton className="col-span-4 h-[400px] rounded-xl" />
        <Skeleton className="col-span-3 h-[400px] rounded-xl" />
      </div>
    </div>
  );
}
