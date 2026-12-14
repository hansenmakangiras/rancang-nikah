import React from 'react';
import { cn } from '@/lib/utils';

export function PageHeader({
    title,
    subtitle,
    eyebrow,
    actions,
    className,
}: {
    title: string;
    subtitle?: React.ReactNode;
    eyebrow?: React.ReactNode;
    actions?: React.ReactNode;
    className?: string;
}) {
    return (
        <header
            className={cn(
                'flex flex-col gap-5 border-b border-[#D5CFC4] pb-6 lg:flex-row lg:items-end lg:justify-between dark:border-border',
                className,
            )}
        >
            <div className="max-w-3xl min-w-0">
                {eyebrow && <div className="mb-2">{eyebrow}</div>}
                <h1 className="font-display text-3xl leading-tight font-semibold break-words text-[#0F5132] sm:text-4xl dark:text-[#E6F0EB]">
                    {title}
                </h1>
                {subtitle && (
                    <div className="mt-2 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                        {subtitle}
                    </div>
                )}
            </div>
            {actions && (
                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                    {actions}
                </div>
            )}
        </header>
    );
}
