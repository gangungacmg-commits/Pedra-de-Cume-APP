import { useQuery } from "@tanstack/react-query";
import { StatsCards } from "@/components/stats-cards";
import { DashboardCharts } from "@/components/charts";
import { Button } from "@/components/ui/button";
import { Plus, Wallet } from "lucide-react";
import { useState } from "react";
import { ContributionForm } from "@/components/contribution-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link } from "wouter";

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery<any>({ queryKey: ["/api/stats"] });
  const [isContributionModalOpen, setIsContributionModalOpen] = useState(false);

  if (isLoading) return <DashboardSkeleton />;
  if (!stats) return null;

  const formatCurrency = (val: number) => {
    return (val / 100).toLocaleString('pt-AO', { 
      style: 'currency', 
      currency: 'AOA',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).replace('AOA', 'KZ');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Resumo financeiro e atividades recentes</p>
        </div>
        <div className="flex gap-2">
          <Link href="/cash">
            <Button variant="outline">
              <Wallet className="mr-2 h-4 w-4" /> Gestão de Caixa
            </Button>
          </Link>
          <Button onClick={() => setIsContributionModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Nova Contribuição
          </Button>
        </div>
      </div>

      <StatsCards stats={stats} />

      <DashboardCharts 
        monthlyData={stats.monthlyData} 
        byTypeData={stats.byTypeData} 
      />

      <Card>
        <CardHeader>
          <CardTitle>Contribuições Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                <tr>
                  <th className="px-4 py-3 font-medium">Data</th>
                  <th className="px-4 py-3 font-medium">Membro</th>
                  <th className="px-4 py-3 font-medium">Tipo</th>
                  <th className="px-4 py-3 font-medium">Categoria</th>
                  <th className="px-4 py-3 font-medium text-right">Detalhes</th>
                </tr>
              </thead>
              <tbody className="divide-y bg-card">
                {stats.recentContributions.map((contribution: any) => (
                  <tr key={contribution.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      {format(new Date(contribution.date), "dd 'de' MMM, yyyy", { locale: ptBR })}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {contribution.member?.fullName || "Anônimo"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-700 capitalize">
                        {contribution.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">{contribution.category}</td>
                    <td className="px-4 py-3 text-right font-medium">
                      {contribution.category === "VALOR" 
                        ? formatCurrency(contribution.amount)
                        : `${contribution.materialDescription} (${contribution.quantity})`
                      }
                    </td>
                  </tr>
                ))}
                {stats.recentContributions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      Nenhuma contribuição recente encontrada.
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
        <Skeleton className="h-10 w-40" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32" />)}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Skeleton className="col-span-4 h-[400px]" />
        <Skeleton className="col-span-3 h-[400px]" />
      </div>
    </div>
  );
}
