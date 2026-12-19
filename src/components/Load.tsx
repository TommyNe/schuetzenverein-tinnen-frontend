import type { ReactNode } from 'react'
import type { ApiState } from '../api'
import { ErrorBox, Loader } from './UI'

/** Zeigt Lade- und Fehlerzustand einer Abfrage und rendert sonst `children(data)`. */
export function Load<T>({ state, children }: { state: ApiState<T>; children: (data: T) => ReactNode }) {
  if (state.loading && !state.data) return <Loader />
  if (state.error) return <ErrorBox error={state.error} />
  if (!state.data) return null
  return children(state.data)
}
