import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

export type ActiveProject = {
    id: number;
    name: string;
    concept: 'adat' | 'modern' | 'hybrid';
    event_date: string | null;
    venue_name: string | null;
    complete: boolean;
};

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            activeProject?: ActiveProject | null;
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
