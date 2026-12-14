import React from 'react';
import { BookOpen, Globe2, Layers, Trophy } from 'lucide-react';

export type SimTab = 'decisions' | 'summit' | 'leaderboard' | 'chronicle';

interface BottomNavProps {
  activeTab: SimTab;
  onSelectTab: (tab: SimTab) => void;
}

const ITEMS: {
  id: SimTab;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'decisions', label: 'Решения', Icon: Layers },
  { id: 'summit', label: 'Саммит', Icon: Globe2 },
  { id: 'leaderboard', label: 'Лидеры', Icon: Trophy },
  { id: 'chronicle', label: 'Хроника', Icon: BookOpen },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Навигация симулятора"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#07090F]/95 backdrop-blur-md"
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-4 items-center pb-safe lg:max-w-2xl">
        {ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                active ? 'text-[#E5C158]' : 'text-[#9BA1AE] hover:text-[#F4F1EA]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[11px] font-semibold tracking-tight leading-none">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
