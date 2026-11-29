import { useQuery } from '@tanstack/react-query';
import { DEFAULT_SERVICE_VISIBILITY, serviceVisibilityApi } from '../api/serviceVisibility';
export function useServiceVisibility() {
  const query = useQuery({
    queryKey: ['service-visibility'],
    queryFn: serviceVisibilityApi.get,
    staleTime: 10000,
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
    retry: 1,
  });
  return query.data ?? DEFAULT_SERVICE_VISIBILITY;
}
