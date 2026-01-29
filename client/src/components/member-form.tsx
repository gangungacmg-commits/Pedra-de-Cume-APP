import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMemberSchema, Member, MemberType, Pastor, Officio } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface MemberFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  memberToEdit?: Member | null;
}

export function MemberForm({ open, onOpenChange, memberToEdit }: MemberFormProps) {
  const { toast } = useToast();
  
  const { data: memberTypes } = useQuery<MemberType[]>({ queryKey: ["/api/config/member-types"] });
  const { data: pastores } = useQuery<Pastor[]>({ queryKey: ["/api/config/pastores"] });
  const { data: officios } = useQuery<Officio[]>({ queryKey: ["/api/config/officios"] });

  const form = useForm({
    resolver: zodResolver(insertMemberSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      address: "",
      department: "",
      memberTypeId: undefined as any,
      officioId: undefined as any,
      pastorId: undefined as any,
      active: true,
    },
  });

  useEffect(() => {
    if (memberToEdit) {
      form.reset({
        fullName: memberToEdit.fullName,
        email: memberToEdit.email,
        phone: memberToEdit.phone || "",
        address: memberToEdit.address || "",
        department: memberToEdit.department || "",
        memberTypeId: memberToEdit.memberTypeId || undefined,
        officioId: memberToEdit.officioId || undefined,
        pastorId: memberToEdit.pastorId || undefined,
        active: memberToEdit.active || true,
      });
    } else {
      form.reset({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        department: "",
        memberTypeId: undefined,
        officioId: undefined,
        pastorId: undefined,
        active: true,
      });
    }
  }, [memberToEdit, form, open]);

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const method = memberToEdit ? "PUT" : "POST";
      const url = memberToEdit ? `/api/members/${memberToEdit.id}` : "/api/members";
      const res = await apiRequest(method, url, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/members"] });
      toast({ title: "Sucesso", description: `Membro ${memberToEdit ? "atualizado" : "criado"} com sucesso.` });
      onOpenChange(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{memberToEdit ? "Editar Membro" : "Novo Membro"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome Completo</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>E-mail</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="exemplo@igreja.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telefone</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="memberTypeId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Membro</FormLabel>
                    <Select 
                      onValueChange={(v) => field.onChange(parseInt(v))} 
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {memberTypes?.map((t) => (
                          <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="officioId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ofício</FormLabel>
                    <Select 
                      onValueChange={(v) => field.onChange(parseInt(v))} 
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {officios?.map((o) => (
                          <SelectItem key={o.id} value={o.id.toString()}>{o.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="pastorId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pastor Responsável</FormLabel>
                    <Select 
                      onValueChange={(v) => field.onChange(parseInt(v))} 
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {pastores?.map((p) => (
                          <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="department"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Departamento</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Endereço</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} />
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
                {mutation.isPending ? "Salvando..." : memberToEdit ? "Atualizar" : "Criar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
