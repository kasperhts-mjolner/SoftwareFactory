import { formatDistance } from '../lib/units'
import { currentLocale, useUnitSystem } from '../state/settings'

export default function Distance({ meters }: { meters: number }) {
  const system = useUnitSystem()
  return <>{formatDistance(meters, system, currentLocale())}</>
}
