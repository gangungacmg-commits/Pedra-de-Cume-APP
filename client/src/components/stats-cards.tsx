import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardStats } from "@shared/schema";
import { TrendingUp, Users, Calendar, Wallet } from "lucide-react";

interface StatsCardsProps {
  stats: DashboardStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const formatCurrency = (val: number) => {
    return (val / 100).toLocaleString('pt-AO', { 
      style: 'currency', 
      currency: 'AOA',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).replace('AOA', 'KZ');
  };

  const cards = [
    {
      title: "Saldo em Caixa",
      value: formatCurrency(stats.cashBalance),
      icon: Wallet,
      description: "Total disponível no momento",
      color: "text-blue-600"
    },
    {
      title: "Total do Mês",
      value: formatCurrency(stats.totalMonth),
      icon: TrendingUp,
      description: "Contribuições monetárias",
      color: "text-green-600"
    },
    {
      title: "Total do Ano",
      value: formatCurrency(stats.totalYear),
      icon: Calendar,
      description: "Total acumulado",
      color: "text-orange-600"
    },
    {
      title: "Contribuições",
      value: stats.countMonth.toString(),
      icon: Users,
      description: "No mês atual",
      color: "text-purple-600"
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title} className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {card.title}
            </CardTitle>
            <card.icon className={`h-4 w-4 ${card.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {card.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
