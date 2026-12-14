import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type StatTone = 'emerald' | 'neutral' | 'maroon' | 'gold';

const valueClasses: Record<StatTone, string> = {
    emerald: 'text-[#0F5132] dark:text-[#D5E6DA]',
    neutral: 'text-[#1B1C1A] dark:text-foreground',
    maroon: 'text-[#7A1C24] dark:text-[#E8A6A9]',
    gold: 'text-[#775A19] dark:text-[#F0D9A5]',
};

export function StatCard({
    label,
    value,
    hint,
    icon,
    tone = 'neutral',
    highlight = false,
    className,
}: {
    label: string;
    value: React.ReactNode;
    hint?: React.ReactNode;
    icon?: React.ReactNode;
    tone?: StatTone;
    highlight?: boolean;
    className?: string;
}) {
    return (
        <Card
            variant={highlight ? 'gold' : 'default'}
            className={cn('py-5', className)}
        >
            <CardContent className="flex flex-col justify-between gap-2 px-5">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[#4A4E4B] dark:text-muted-foreground">
                        {label}
                    </h2>
                    {icon && (
                        <span className="text-[#4A4E4B] dark:text-muted-foreground">
                            {icon}
                        </span>
                    )}
                </div>
                <p
                    className={cn(
                        'mt-1 font-display text-2xl font-semibold break-words tabular-nums',
                        valueClasses[tone],
                    )}
                >
                    {value}
                </p>
                {hint && (
                    <p className="text-xs text-[#4A4E4B] dark:text-muted-foreground">
                        {hint}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
