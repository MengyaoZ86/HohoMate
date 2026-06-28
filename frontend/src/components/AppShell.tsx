import { Bot, Database, MessageSquare, Settings, Workflow } from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';

const nav = [
  { to: '/', label: 'Chat', icon: MessageSquare },
  { to: '/knowledge', label: 'Knowledge', icon: Database },
  { to: '/agent', label: 'Agent', icon: Workflow },
  { to: '/settings', label: 'Settings', icon: Settings }
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-mist text-ink">
      <aside className="flex w-16 flex-col items-center gap-3 border-r border-ink/10 bg-white py-4">
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md bg-coral text-white">
          <Bot size={22} />
        </div>
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            title={item.label}
            className={({ isActive }) =>
              `flex h-10 w-10 items-center justify-center rounded-md transition ${
                isActive ? 'bg-ink text-white' : 'text-ink/60 hover:bg-ink/5 hover:text-ink'
              }`
            }
          >
            <item.icon size={20} />
          </NavLink>
        ))}
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
