import { formatPace } from '../lib/units'
import { useUnitSystem } from '../state/settings'

export default function Pace({
  meters,
  seconds,
}: {
  meters: number
  seconds: number
}) {
  const system = useUnitSystem()
  return <>{formatPace({ meters, seconds }, system)}</>
}
