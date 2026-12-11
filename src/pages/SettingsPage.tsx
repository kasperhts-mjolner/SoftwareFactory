import Distance from '../components/Distance'
import Pace from '../components/Pace'
import { detectUnitSystem } from '../lib/units'
import {
  currentLocale,
  useSettings,
  type UnitSetting,
} from '../state/settings'

export default function SettingsPage() {
  const unit = useSettings((state) => state.unit)
  const setUnit = useSettings((state) => state.setUnit)
  const saveFailed = useSettings((state) => state.saveFailed)

  const autoLabel =
    detectUnitSystem(currentLocale()) === 'imperial'
      ? 'Automatic (miles)'
      : 'Automatic (kilometres)'

  const options: { value: UnitSetting; label: string }[] = [
    { value: 'auto', label: autoLabel },
    { value: 'metric', label: 'Kilometres (km, min/km)' },
    { value: 'imperial', label: 'Miles (mi, min/mi)' },
  ]

  return (
    <section className="settings">
      <h1>Settings</h1>
      <fieldset className="units">
        <legend>Units</legend>
        {options.map((option) => (
          <label key={option.value} className="unit-option">
            <input
              type="radio"
              name="units"
              value={option.value}
              checked={unit === option.value}
              onChange={() => setUnit(option.value)}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
      <p aria-live="polite" className="preview">
        Example: <Distance meters={5000} /> at{' '}
        <Pace meters={5000} seconds={1650} />
      </p>
      {saveFailed && (
        <p role="status" className="save-note">
          Your choice could not be saved on this device.
        </p>
      )}
    </section>
  )
}
