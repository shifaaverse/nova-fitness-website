import { lazy } from 'react'

/** Single shared lazy reference so the heavy three/R3F chunk is fetched once and reused across sections. */
export const ConstellationField = lazy(() =>
  import('./ConstellationField').then((module) => ({ default: module.ConstellationField })),
)
