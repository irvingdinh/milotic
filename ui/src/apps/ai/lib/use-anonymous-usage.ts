import { useQuery } from "@tanstack/react-query";

import { fetchAnonymousUsage } from "@/apps/ai/lib/api";
import { useAuth } from "@/apps/user/components/auth-provider";

export function useAnonymousUsage() {
  const { user } = useAuth();

  const query = useQuery({
    queryKey: ["anonymous-usage"],
    queryFn: fetchAnonymousUsage,
    enabled: !user,
  });

  const remaining = query.data?.data.remaining ?? 0;
  const total = query.data?.data.total ?? 0;

  return { remaining, total, isLoading: query.isLoading };
}
