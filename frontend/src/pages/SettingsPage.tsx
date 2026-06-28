import { SlidersHorizontal } from 'lucide-react';
import { Button } from '../components/Button';
import { useAppStore } from '../store/useAppStore';

export function SettingsPage() {
  const { settings, updateSettings } = useAppStore();

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-5 text-xl font-semibold">Settings</h1>
      <section className="rounded-md border border-ink/10 bg-white p-5">
        <div className="grid gap-5">
          <label className="grid gap-2 text-sm font-medium">
            API Key
            <input
              type="password"
              value={settings.apiKey}
              onChange={(event) => updateSettings({ apiKey: event.target.value })}
              placeholder="Stored locally in UI state for demo"
              className="h-10 rounded-md border border-ink/15 px-3 font-normal outline-none focus:border-coral"
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Model
            <select
              value={settings.model}
              onChange={(event) => updateSettings({ model: event.target.value })}
              className="h-10 rounded-md border border-ink/15 px-3 font-normal outline-none focus:border-coral"
            >
              <option>gpt-4o-mini</option>
              <option>gpt-4.1-mini</option>
              <option>gpt-4.1</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Temperature: {settings.temperature.toFixed(1)}
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.temperature}
              onChange={(event) => updateSettings({ temperature: Number(event.target.value) })}
            />
          </label>
          <div>
            <Button variant="ghost">
              <SlidersHorizontal size={16} />
              Saved in Browser State
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
