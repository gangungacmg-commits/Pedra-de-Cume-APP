import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { InsertContribution } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

type ContributionFilter = {
  memberId?: string;
  startDate?: string;
  endDate?: string;
};

export function useContributions(filters?: ContributionFilter) {
  return useQuery({
    queryKey: [api.contributions.list.path, filters],
    queryFn: async () => {
      const url = new URL(api.contributions.list.path, window.location.origin);
      if (filters?.memberId) url.searchParams.set("memberId", filters.memberId);
      if (filters?.startDate) url.searchParams.set("startDate", filters.startDate);
      if (filters?.endDate) url.searchParams.set("endDate", filters.endDate);

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch contributions");
      return api.contributions.list.responses[200].parse(await res.json());
    },
  });
}

export function useStats() {
  return useQuery({
    queryKey: [api.stats.get.path],
    queryFn: async () => {
      const res = await fetch(api.stats.get.path);
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.stats.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateContribution() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertContribution) => {
      const res = await fetch(api.contributions.create.path, {
        method: api.contributions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create contribution");
      }
      return api.contributions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.contributions.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.stats.get.path] });
      toast({ title: "Success", description: "Contribution recorded successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useDeleteContribution() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.contributions.delete.path, { id });
      const res = await fetch(url, { method: api.contributions.delete.method });
      if (!res.ok) throw new Error("Failed to delete contribution");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.contributions.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.stats.get.path] });
      toast({ title: "Success", description: "Contribution deleted successfully" });
    },
  });
}
