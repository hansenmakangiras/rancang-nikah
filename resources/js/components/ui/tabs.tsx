import * as React from 'react';
import { cn } from '@/lib/utils';

type TabsContextValue = {
    value: string;
    onValueChange: (value: string) => void;
};

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabsContext() {
    const context = React.useContext(TabsContext);
    if (!context) {
        throw new Error('Tabs components must be used within <Tabs>.');
    }
    return context;
}

function Tabs({
    value,
    defaultValue = '',
    onValueChange,
    className,
    children,
    ...props
}: React.ComponentProps<'div'> & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
}) {
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const activeValue = value !== undefined ? value : internalValue;

    const handleChange = React.useCallback(
        (next: string) => {
            if (value === undefined) {
                setInternalValue(next);
            }
            onValueChange?.(next);
        },
        [onValueChange, value],
    );

    return (
        <TabsContext.Provider
            value={{ value: activeValue, onValueChange: handleChange }}
        >
            <div
                data-slot="tabs"
                className={cn('flex flex-col gap-3', className)}
                {...props}
            >
                {children}
            </div>
        </TabsContext.Provider>
    );
}

function TabsList({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="tabs-list"
            role="tablist"
            className={cn(
                'inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#D5CFC4] bg-[#F5F2EC] p-1 dark:border-[#484B47] dark:bg-[#292D29]',
                className,
            )}
            {...props}
        />
    );
}

function TabsTrigger({
    value,
    className,
    children,
    ...props
}: React.ComponentProps<'button'> & { value: string }) {
    const { value: activeValue, onValueChange } = useTabsContext();
    const isActive = activeValue === value;

    return (
        <button
            data-slot="tabs-trigger"
            type="button"
            role="tab"
            aria-selected={isActive}
            data-state={isActive ? 'active' : 'inactive'}
            onClick={() => onValueChange(value)}
            className={cn(
                'inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A059]',
                isActive
                    ? 'bg-[#0F5132] text-white shadow-xs'
                    : 'text-[#4A4E4B] hover:bg-white/70 hover:text-[#1B1C1A] dark:text-[#D1D5D1] dark:hover:bg-[#222622] dark:hover:text-[#F5F2EC]',
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}

function TabsContent({
    value,
    className,
    children,
    ...props
}: React.ComponentProps<'div'> & { value: string }) {
    const { value: activeValue } = useTabsContext();
    if (activeValue !== value) {
        return null;
    }

    return (
        <div
            data-slot="tabs-content"
            role="tabpanel"
            className={cn('rn-panel-reveal outline-none', className)}
            {...props}
        >
            {children}
        </div>
    );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
