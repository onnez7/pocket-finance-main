import { cn } from '@/lib/utils';
import { type LucideIcon } from 'lucide-react';

interface IconPickerProps {
  icons: { name: string; icon: LucideIcon }[];
  selectedIcon: string;
  selectedColor: string;
  onSelectIcon: (iconName: string) => void;
}

export function IconPicker({ icons, selectedIcon, selectedColor, onSelectIcon }: IconPickerProps) {
  return (
    <div className="grid grid-cols-6 gap-2">
      {icons.map(({ name, icon: Icon }) => (
        <button
          key={name}
          type="button"
          onClick={() => onSelectIcon(name)}
          className={cn(
            "h-10 w-10 rounded-lg flex items-center justify-center transition-all",
            selectedIcon === name
              ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
              : "bg-muted hover:bg-muted/80"
          )}
          style={selectedIcon === name ? { backgroundColor: `${selectedColor}20` } : {}}
        >
          <Icon
            className="h-5 w-5"
            style={{ color: selectedIcon === name ? selectedColor : 'currentColor' }}
          />
        </button>
      ))}
    </div>
  );
}
