import type { ReactNode } from 'react'
import { isLook27 } from './look'

/** One page, two looks: the current one, or the 2027 one while that is being tried out. */
export default function Pick({ now, next }: { now: ReactNode; next: ReactNode }) {
  return <>{isLook27() ? next : now}</>
}
