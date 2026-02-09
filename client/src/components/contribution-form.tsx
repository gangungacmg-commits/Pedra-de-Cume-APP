import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertContributionSchema, contributionCategory, contributionTypes, Member } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { z } from "zod";
import { useState, useMemo } from "react";

interface ContributionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Custom schema for the form to handle string -> number transformation for amount
const formSchema = insertContributionSchema.extend({
  amount: z.preprocess((val) => {
    if (typeof val === "string" && val === "") return 0;
    if (typeof val === "string") return parseFloat(val);
    return val;
  }, z.number().nullable().optional()),
});

export function ContributionForm({ open, onOpenChange }: ContributionFormProps) {
  const { toast } = useToast();
  const { data: members } = useQuery<Member[]>({ queryKey: ["/api/members"] });
  const [memberSearch, setMemberSearch] = useState("");

  const filteredMembers = useMemo(() => {
    if (!members) return [];
    if (!memberSearch) return members;
    return members.filter(m => 
      m.fullName.toLowerCase().includes(memberSearch.toLowerCase())
    );
  }, [members, memberSearch]);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      memberId: undefined as any,
      category: "VALOR",
      amount: 0,
      materialDescription: "",
      quantity: "",
      type: "oferta",
      date: new Date().toISOString().split("T")[0],
      notes: ""
    }
  });

  const category = form.watch("category");

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const payload = { ...data };
      if (payload.category === "VALOR") {
        payload.amount = Math.round((data.amount || 0) * 100);
        payload.materialDescription = null;
        payload.quantity = null;
      } else {
        payload.amount = null;
      }
      const res = await apiRequest("POST", "/api/contributions", payload);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/contributions"] });
      toast({ title: "Sucesso", description: "Contribuição registrada com sucesso." });
      form.reset();
      setMemberSearch("");
      onOpenChange(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={(val) => {
      if (!val) {
        setMemberSearch("");
      }
      onOpenChange(val);
    }}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Nova Contribuição</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
            <FormField
              control={form.control}
              name="memberId"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Membro</FormLabel>
                  <div className="space-y-2">
                    <div className="relative">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Pesquisar membro..."
                        className="pl-8"
                        value={memberSearch}
                        onChange={(e) => setMemberSearch(e.target.value)}
                      />
                    </div>
                    <Select 
                      onValueChange={(v) => field.onChange(parseInt(v))} 
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o membro filtrado" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {filteredMembers.map((m) => (
                          <SelectItem key={m.id} value={m.id.toString()}>
                            {m.fullName}
                          </SelectItem>
                        ))}
                        {filteredMembers.length === 0 && (
                          <div className="p-2 text-sm text-muted-foreground text-center">
                            Nenhum membro encontrado
                          </div>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categoria</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="VALOR">Monetária (Valor)</SelectItem>
                        <SelectItem value="MATERIAL">Material</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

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
                        {contributionTypes.map((t) => (
                          <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {category === "VALOR" ? (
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
                        onChange={(e) => field.onChange(e.target.value)}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="materialDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição do Material</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Ex: Cesta básica..." />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantidade</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Ex: 2 unidades..." />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observações</FormLabel>
                  <FormControl>
                    <Textarea {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Registrar Contribuição
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
