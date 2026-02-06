import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileDown, Loader2, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { contributionTypes, type ExpenseType } from "@shared/schema";

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("contributions");
  
  // Contributions filters
  const [memberId, setMemberId] = useState<string>("all");
  const [contributionCategory, setContributionCategory] = useState<string>("all");
  const [contributionType, setContributionType] = useState<string>("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Cash filters
  const [cashType, setCashType] = useState<string>("all");
  const [expenseTypeId, setExpenseTypeId] = useState<string>("all");
  const [cashStartDate, setCashStartDate] = useState("");
  const [cashEndDate, setCashEndDate] = useState("");

  const { data: members } = useQuery<any[]>({ queryKey: ["/api/members"] });
  const { data: expenseTypes } = useQuery<ExpenseType[]>({ queryKey: ["/api/config/expense-types"] });
  
  const contributionParams = new URLSearchParams();
  if (memberId !== "all") contributionParams.append("memberId", memberId);
  if (contributionCategory !== "all") contributionParams.append("category", contributionCategory);
  if (contributionType !== "all") contributionParams.append("type", contributionType);
  if (startDate) contributionParams.append("startDate", startDate);
  if (endDate) contributionParams.append("endDate", endDate);

  const { data: contributions, isLoading: isLoadingContributions } = useQuery<any[]>({
    queryKey: ["/api/contributions", contributionParams.toString()],
    queryFn: async () => {
      const res = await fetch(`/api/contributions?${contributionParams.toString()}`);
      return res.json();
    }
  });

  const cashParams = new URLSearchParams();
  if (cashType !== "all") cashParams.append("type", cashType);
  if (expenseTypeId !== "all") cashParams.append("expenseTypeId", expenseTypeId);
  if (cashStartDate) cashParams.append("startDate", cashStartDate);
  if (cashEndDate) cashParams.append("endDate", cashEndDate);

  const { data: cashTransactions, isLoading: isLoadingCash } = useQuery<any[]>({
    queryKey: ["/api/cash", cashParams.toString()],
    queryFn: async () => {
      const res = await fetch(`/api/cash?${cashParams.toString()}`);
      return res.json();
    }
  });

  const totalMonetary = contributions
    ?.filter(c => c.category === "VALOR")
    .reduce((sum, c) => sum + (c.amount || 0), 0) || 0;

  // Material summary
  const materialSummary = contributions
    ?.filter(c => c.category === "MATERIAL")
    .reduce((acc: Record<string, number>, c) => {
      const desc = c.materialDescription || "Sem descrição";
      const qty = parseFloat(c.quantity || "0") || 0;
      acc[desc] = (acc[desc] || 0) + qty;
      return acc;
    }, {});

  const totalCashIncome = cashTransactions
    ?.filter(t => t.type === "INCOME")
    .reduce((sum, t) => sum + (t.amount || 0), 0) || 0;

  const totalCashExpense = cashTransactions
    ?.filter(t => t.type === "EXPENSE")
    .reduce((sum, t) => sum + (t.amount || 0), 0) || 0;

  const formatCurrency = (val: number) => {
    return (val / 100).toLocaleString('pt-AO', { 
      style: 'currency', 
      currency: 'AOA',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).replace('AOA', 'KZ');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-muted-foreground mt-1">Filtre e exporte dados do sistema</p>
        </div>
        <Button variant="outline" onClick={() => window.print()}>
          <FileDown className="mr-2 h-4 w-4" /> Imprimir / PDF
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="contributions">Contribuições</TabsTrigger>
          <TabsTrigger value="cash">Livro de Caixa</TabsTrigger>
        </TabsList>

        <TabsContent value="contributions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Filtros de Contribuições</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Membro</label>
                  <Select value={memberId} onValueChange={setMemberId}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      {members?.map(m => (
                        <SelectItem key={m.id} value={m.id.toString()}>{m.fullName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Categoria</label>
                  <Select value={contributionCategory} onValueChange={setContributionCategory}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      <SelectItem value="VALOR">Monetária (Valor)</SelectItem>
                      <SelectItem value="MATERIAL">Material</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Tipo</label>
                  <Select value={contributionType} onValueChange={setContributionType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      {contributionTypes.map(t => (
                        <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Início</label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Fim</label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <Button variant="secondary" onClick={() => {
                  setMemberId("all");
                  setContributionCategory("all");
                  setContributionType("all");
                  setStartDate("");
                  setEndDate("");
                }}>
                  Limpar Filtros
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm font-medium text-muted-foreground uppercase">Total Monetário</div>
                <div className="text-2xl font-bold mt-1">{formatCurrency(totalMonetary)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm font-medium text-muted-foreground uppercase">Registros Encontrados</div>
                <div className="text-2xl font-bold mt-1">{contributions?.length || 0}</div>
              </CardContent>
            </Card>
          </div>

          {materialSummary && Object.keys(materialSummary).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Resumo de Materiais</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {Object.entries(materialSummary).map(([desc, qty]) => (
                    <div key={desc} className="border rounded-md p-3">
                      <div className="text-xs text-muted-foreground truncate" title={desc}>{desc}</div>
                      <div className="text-lg font-bold">{qty as number} un</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Membro</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead className="text-right">Detalhes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingContributions ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                      </TableCell>
                    </TableRow>
                  ) : contributions?.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>{format(new Date(c.date), "dd/MM/yyyy", { locale: ptBR })}</TableCell>
                      <TableCell className="font-medium">{c.member?.fullName || "Anônimo"}</TableCell>
                      <TableCell className="capitalize">{c.type}</TableCell>
                      <TableCell>{c.category}</TableCell>
                      <TableCell className="text-right font-medium">
                        {c.category === "VALOR" ? formatCurrency(c.amount) : `${c.materialDescription} (${c.quantity})`}
                      </TableCell>
                    </TableRow>
                  ))}
                  {!isLoadingContributions && contributions?.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        Nenhum registro encontrado.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cash" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Filtros de Caixa</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tipo</label>
                  <Select value={cashType} onValueChange={setCashType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="INCOME">Entrada</SelectItem>
                      <SelectItem value="EXPENSE">Saída</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Classificação</label>
                  <Select value={expenseTypeId} onValueChange={setExpenseTypeId}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      {expenseTypes?.map(t => (
                        <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Início</label>
                  <Input type="date" value={cashStartDate} onChange={(e) => setCashStartDate(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Fim</label>
                  <Input type="date" value={cashEndDate} onChange={(e) => setCashEndDate(e.target.value)} />
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <Button variant="secondary" onClick={() => {
                  setCashType("all");
                  setExpenseTypeId("all");
                  setCashStartDate("");
                  setCashEndDate("");
                }}>
                  Limpar Filtros
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm font-medium text-muted-foreground uppercase text-green-600">Total Entradas</div>
                <div className="text-2xl font-bold mt-1">{formatCurrency(totalCashIncome)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm font-medium text-muted-foreground uppercase text-red-600">Total Saídas</div>
                <div className="text-2xl font-bold mt-1">{formatCurrency(totalCashExpense)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm font-medium text-muted-foreground uppercase">Saldo Período</div>
                <div className="text-2xl font-bold mt-1">{formatCurrency(totalCashIncome - totalCashExpense)}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Classificação</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingCash ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                      </TableCell>
                    </TableRow>
                  ) : cashTransactions?.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell>{format(new Date(t.date), "dd/MM/yyyy")}</TableCell>
                      <TableCell>
                        {t.type === "INCOME" ? (
                          <span className="flex items-center text-green-600 gap-1"><ArrowUpCircle className="h-4 w-4" /> Entrada</span>
                        ) : (
                          <span className="flex items-center text-red-600 gap-1"><ArrowDownCircle className="h-4 w-4" /> Saída</span>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{t.description}</TableCell>
                      <TableCell>{t.expenseType?.name || "-"}</TableCell>
                      <TableCell className="text-right font-bold">
                        {formatCurrency(t.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {!isLoadingCash && cashTransactions?.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        Nenhuma transação encontrada.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

