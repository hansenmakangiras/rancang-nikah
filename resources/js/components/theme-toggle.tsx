import { Moon, Sun } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';

export function ThemeToggle({ className = '' }: { className?: string }) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    return (
        <button
            type="button"
            onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={isDark ? 'Mode terang' : 'Mode gelap'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D5CFC4] bg-white text-[#1B1C1A] transition-colors hover:bg-[#F5F2EC] focus-visible:ring-2 focus-visible:ring-[#C5A059] focus-visible:outline-none dark:border-[#484B47] dark:bg-[#222622] dark:text-[#F5F2EC] dark:hover:bg-[#292D29] ${className}`}
        >
            {isDark ? (
                <Sun className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
            ) : (
                <Moon className="h-4 w-4 text-[#0F5132]" aria-hidden="true" />
            )}
        </button>
    );
}
