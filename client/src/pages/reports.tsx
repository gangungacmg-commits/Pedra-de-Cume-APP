import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, FileDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function ReportsPage() {
  const [memberId, setMemberId] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: members } = useQuery<any[]>({ queryKey: ["/api/members"] });
  
  const queryParams = new URLSearchParams();
  if (memberId !== "all") queryParams.append("memberId", memberId);
  if (category !== "all") queryParams.append("category", category);
  if (startDate) queryParams.append("startDate", startDate);
  if (endDate) queryParams.append("endDate", endDate);

  const { data: contributions, isLoading } = useQuery<any[]>({
    queryKey: ["/api/contributions", queryParams.toString()],
    queryFn: async () => {
      const res = await fetch(`/api/contributions?${queryParams.toString()}`);
      return res.json();
    }
  });

  const totalMonetary = contributions
    ?.filter(c => c.category === "VALOR")
    .reduce((sum, c) => sum + (c.amount || 0), 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-muted-foreground mt-1">Filtre e exporte dados de contribuições</p>
        </div>
        <Button variant="outline" onClick={() => window.print()}>
          <FileDown className="mr-2 h-4 w-4" /> Imprimir / PDF
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Membro</label>
              <Select value={memberId} onValueChange={setMemberId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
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
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="VALOR">Monetária (Valor)</SelectItem>
                  <SelectItem value="MATERIAL">Material</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Data Início</label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Data Fim</label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Button variant="secondary" onClick={() => {
              setMemberId("all");
              setCategory("all");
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
            <div className="text-2xl font-bold mt-1">
              R$ {(totalMonetary / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm font-medium text-muted-foreground uppercase">Registros Encontrados</div>
            <div className="text-2xl font-bold mt-1">{contributions?.length || 0}</div>
          </CardContent>
        </Card>
      </div>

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
              {isLoading ? (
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
                    {c.category === "VALOR"
                      ? `R$ ${(c.amount / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                      : `${c.materialDescription} (${c.quantity})`
                    }
                  </TableCell>
                </TableRow>
              ))}
              {contributions?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    Nenhum registro encontrado para os filtros selecionados.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
