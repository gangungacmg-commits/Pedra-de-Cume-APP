import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Loader2, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCashSchema, ExpenseType } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function CashPage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const { data: transactions, isLoading } = useQuery<any[]>({ queryKey: ["/api/cash"] });
  const { data: expenseTypes } = useQuery<ExpenseType[]>({ queryKey: ["/api/config/expense-types"] });
  const { data: stats } = useQuery<any>({ queryKey: ["/api/stats"] });

  const form = useForm({
    resolver: zodResolver(insertCashSchema),
    defaultValues: {
      type: "INCOME" as const,
      description: "",
      amount: 0,
      date: new Date().toISOString().split("T")[0],
      expenseTypeId: undefined,
    }
  });

  const transactionType = form.watch("type");

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      // O backend espera o valor em centavos (integer)
      const payload = {
        type: data.type,
        description: data.description,
        amount: Math.round(Number(data.amount) * 100),
        date: data.date,
        expenseTypeId: data.type === "EXPENSE" ? (data.expenseTypeId ? Number(data.expenseTypeId) : null) : null
      };
      
      console.log("Enviando payload:", payload);
      const res = await apiRequest("POST", "/api/cash", payload);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Erro ao salvar transação");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cash"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({ title: "Sucesso", description: "Transação registrada com sucesso." });
      setOpen(false);
      form.reset();
    },
    onError: (error: Error) => {
      console.error("Erro na mutação:", error);
      toast({ 
        title: "Erro", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  if (isLoading) return <Loader2 className="h-8 w-8 animate-spin mx-auto mt-20" />;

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
          <h1 className="text-3xl font-bold tracking-tight">Gestão de Caixa</h1>
          <p className="text-muted-foreground mt-1">Controle de Entradas e Saídas</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Nova Transação</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar Movimentação</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="INCOME">Entrada</SelectItem>
                          <SelectItem value="EXPENSE">Saída</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valor (KZ)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.01" 
                          {...field} 
                          value={field.value || ""}
                          onChange={e => {
                            const val = e.target.value === "" ? 0 : parseFloat(e.target.value);
                            field.onChange(val);
                          }} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {transactionType === "EXPENSE" && (
                  <FormField
                    control={form.control}
                    name="expenseTypeId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Classificação</FormLabel>
                        <Select onValueChange={v => field.onChange(parseInt(v))} value={field.value?.toString()}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {expenseTypes?.map(t => (
                              <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data</FormLabel>
                      <FormControl><Input type="date" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={mutation.isPending}>
                  {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Salvar Transação
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm font-medium text-muted-foreground uppercase">Saldo em Caixa</div>
            <div className="text-2xl font-bold mt-1">
              {formatCurrency(stats?.cashBalance || 0)}
            </div>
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
              {transactions?.map((t) => (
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
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
