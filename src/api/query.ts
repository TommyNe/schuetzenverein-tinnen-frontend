import { keepPreviousData, QueryClient, queryOptions, useMutation, useQuery } from '@tanstack/react-query'
import type { Eingang, FormEndpoints } from './types'
import { ApiError, apiGet, apiPost } from './client'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      // 4xx (z. B. 404 bei unbekannter Seite) nicht wiederholen
      retry: (count, err) => !(err instanceof ApiError && err.status >= 400 && err.status < 500) && count < 2,
    },
  },
})

/** Query-Optionen für einen GET-Pfad der API, z. B. für prefetchQuery. */
export const apiQuery = <T>(path: string | null) =>
  queryOptions<T, ApiError>({
    queryKey: ['api', path],
    queryFn: () => apiGet<T>(path!),
  })

/**
 * Lädt einen API-Pfad über TanStack Query.
 * `path = null` überspringt die Abfrage. Beim Wechsel des Pfads bleiben die
 * vorherigen Daten sichtbar, bis die neuen da sind.
 */
export function useApi<T>(path: string | null) {
  const q = useQuery({
    ...apiQuery<T>(path),
    enabled: !!path,
    placeholderData: keepPreviousData,
  })
  return {
    ...q,
    data: q.data ?? null,
    loading: q.isLoading || q.isPlaceholderData,
  }
}

/** POST an einen Formular-Endpunkt als Mutation. */
export const useApiPost = <P extends keyof FormEndpoints>(path: P) =>
  useMutation<Eingang, ApiError, FormEndpoints[P]>({ mutationFn: (body) => apiPost<Eingang>(path, body) })

export type ApiState<T> = ReturnType<typeof useApi<T>>
