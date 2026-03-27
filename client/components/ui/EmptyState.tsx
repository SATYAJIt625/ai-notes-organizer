import { LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
}

export default function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-6 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-ink-100 dark:bg-ink-800 flex items-center justify-center mb-4">
        <Icon size={28} className="text-ink-400 dark:text-ink-500" />
      </div>
      <h3 className="font-display text-xl font-medium text-ink-800 dark:text-ink-200 mb-2">
        {title}
      </h3>
      <p className="text-ink-500 dark:text-ink-400 max-w-sm text-sm leading-relaxed mb-6">
        {description}
      </p>
      {action && (
        action.href ? (
          <Link href={action.href} className="btn-primary">
            {action.label}
          </Link>
        ) : (
          <button onClick={action.onClick} className="btn-primary">
            {action.label}
          </button>
        )
      )}
    </div>
  );
}
