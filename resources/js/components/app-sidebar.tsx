import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Calculator,
    CalendarCheck2,
    CheckSquare,
    CreditCard,
    LayoutDashboard,
    LayoutGrid,
    Mail,
    Settings,
    ShieldCheck,
    Store,
    Wallet,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const conceptLabels: Record<'adat' | 'modern' | 'hybrid', string> = {
    adat: 'Adat Bugis-Makassar',
    modern: 'Modern / Nasional',
    hybrid: 'Hybrid (Adat + Modern)',
};

function formatDate(value: string): string {
    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(new Date(`${value}T00:00:00`));
}

export function AppSidebar() {
    const { activeProject } = usePage().props;
    const projectUrl = (path: string) =>
        activeProject ? `/projects/${activeProject.id}${path}` : '/onboarding';

    const mainNavItems: NavItem[] = [
        {
            title: 'Dasbor Acara',
            href: dashboard(),
            icon: LayoutGrid,
        },
        {
            title: 'Ringkasan',
            href: projectUrl('/summary'),
            icon: LayoutDashboard,
        },
        {
            title: 'Anggaran & Kas',
            href: projectUrl('/budget'),
            icon: Wallet,
        },
        {
            title: 'Kalkulator Dapur/Katering',
            href: '/kalkulator',
            icon: Calculator,
        },
        {
            title: 'Rundown & Teks MC',
            href: projectUrl('/rundown'),
            icon: CalendarCheck2,
        },
        {
            title: 'Undangan Cetak & Digital',
            href: projectUrl('/invitations'),
            icon: Mail,
        },
        {
            title: 'Buku Tamu / Passolo',
            href: projectUrl('/guests'),
            icon: BookOpen,
        },
        {
            title: 'Panitia & Checklist',
            href: projectUrl('/committee'),
            icon: CheckSquare,
        },
        {
            title: 'Akses Panitia',
            href: projectUrl('/settings/access'),
            icon: ShieldCheck,
        },
        {
            title: 'Paket Komplit',
            href: projectUrl('/checkout'),
            icon: CreditCard,
        },
        {
            title: 'Mitra Vendor B2B',
            href: '/mitra-vendor/dashboard',
            icon: Store,
        },
    ];

    const footerNavItems: NavItem[] = [
        {
            title: 'Pengaturan akun',
            href: '/settings/profile',
            icon: Settings,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                {activeProject ? (
                    <div className="mx-2 mb-2 rounded-md border border-[#C5A059]/50 bg-[#F5F2EC] p-3 text-xs group-data-[collapsible=icon]:hidden dark:border-[#775A19] dark:bg-[#222622]">
                        <p className="font-semibold text-[#7A1C24] dark:text-[#E8A6A9]">
                            Konsep: {conceptLabels[activeProject.concept]}
                        </p>
                        <p className="mt-1 text-[#1B1C1A] dark:text-[#F5F2EC]">
                            {activeProject.event_date
                                ? formatDate(activeProject.event_date)
                                : 'Tanggal belum ditentukan'}
                        </p>
                        <p className="mt-0.5 truncate text-[#4A4E4B] dark:text-[#B8BEB8]">
                            {activeProject.venue_name || 'Lokasi belum diisi'}
                        </p>
                    </div>
                ) : (
                    <Link
                        href="/onboarding"
                        className="mx-2 mb-2 block rounded-md border border-[#C5A059]/50 bg-[#F5F2EC] p-3 text-xs transition-colors group-data-[collapsible=icon]:hidden hover:bg-[#FFEFD7] dark:border-[#775A19] dark:bg-[#222622] dark:hover:bg-[#3A3325]"
                    >
                        <p className="font-semibold text-[#7A1C24] dark:text-[#E8A6A9]">
                            Belum ada acara aktif
                        </p>
                        <p className="mt-1 text-[#1B1C1A] dark:text-[#F5F2EC]">
                            Klik untuk mulai Wizard Acara
                        </p>
                    </Link>
                )}
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
