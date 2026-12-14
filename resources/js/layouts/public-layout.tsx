import { Link, usePage } from '@inertiajs/react';
import { Menu, MessageCircle, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { dashboard, login, register } from '@/routes';

const navigation = [
    { href: '/#fitur', label: 'Fitur Utama', inertia: false },
    { href: '/kalkulator', label: 'Kalkulator Gratis', inertia: true },
    { href: '/#undangan', label: 'Template Undangan', inertia: false },
    { href: '/#harga', label: 'Harga', inertia: false },
];

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { auth } = usePage().props;
    const currentPath = usePage().url.split('?')[0];
    const [menuOpen, setMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > 12);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const primaryDestination = auth.user ? dashboard() : register();
    const primaryCtaLabel = auth.user
        ? 'Buka Dasbor Acara'
        : 'Mulai Rencanakan Gratis';

    const navLinkClass = (active: boolean) =>
        `relative py-1 text-sm font-semibold transition-colors duration-150 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#C5A059] after:transition-all after:duration-200 ${
            active
                ? 'text-[#0F5132] dark:text-[#B9D2C3] after:w-full'
                : 'text-[#4A4E4B] hover:text-[#0F5132] dark:text-[#D1D5D1] dark:hover:text-[#B9D2C3] after:w-0 hover:after:w-full'
        }`;

    return (
        <div className="flex min-h-screen flex-col bg-[#FAF8F5] font-sans text-[#1B1C1A] antialiased dark:bg-[#181A18] dark:text-[#F5F2EC]">
            {/* Navbar */}
            <header
                className={`sticky top-0 z-30 border-b border-[#D5CFC4] bg-[#FAF8F5]/95 backdrop-blur-sm transition-shadow duration-200 dark:border-[#484B47] dark:bg-[#181A18]/95 ${
                    isScrolled ? 'shadow-sm' : ''
                }`}
            >
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
                    <Link
                        href="/"
                        className="flex items-center gap-2 rounded-md transition-opacity duration-150 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#C5A059] focus-visible:outline-none"
                    >
                        <img
                            src="/images/logo/logo-light.png"
                            alt="RancangNikah"
                            className="h-9 w-auto object-contain dark:hidden"
                        />
                        <img
                            src="/images/logo/logo-dark.png"
                            alt="RancangNikah"
                            className="hidden h-9 w-auto object-contain dark:block"
                        />
                    </Link>

                    <nav
                        aria-label="Navigasi Utama"
                        className="hidden items-center gap-8 md:flex"
                    >
                        {navigation.map((item) =>
                            item.inertia ? (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className={navLinkClass(
                                        currentPath === item.href,
                                    )}
                                >
                                    {item.label}
                                </Link>
                            ) : (
                                <a
                                    key={item.label}
                                    href={item.href}
                                    className={navLinkClass(false)}
                                >
                                    {item.label}
                                </a>
                            ),
                        )}
                    </nav>

                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        {!auth.user && (
                            <Link
                                href={login()}
                                className="hidden rounded-lg px-4 py-2 text-sm font-semibold text-[#1B1C1A] transition-colors duration-150 hover:bg-[#F5F2EC] sm:inline-flex dark:text-[#F5F2EC] dark:hover:bg-[#292D29]"
                            >
                                Masuk
                            </Link>
                        )}
                        <Link
                            href={primaryDestination}
                            className="inline-flex items-center justify-center rounded-lg bg-[#0F5132] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-[#0A3622] hover:shadow active:scale-[0.99]"
                        >
                            {primaryCtaLabel}
                        </Link>
                        <button
                            type="button"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D5CFC4] text-[#1B1C1A] hover:bg-[#F5F2EC] md:hidden dark:border-[#484B47] dark:text-[#F5F2EC] dark:hover:bg-[#292D29]"
                            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
                            aria-expanded={menuOpen}
                            onClick={() => setMenuOpen((prev) => !prev)}
                        >
                            {menuOpen ? (
                                <X className="h-5 w-5" />
                            ) : (
                                <Menu className="h-5 w-5" />
                            )}
                        </button>
                    </div>
                </div>

                {menuOpen && (
                    <div className="flex flex-col gap-3 border-t border-[#D5CFC4] bg-[#FAF8F5] px-6 py-4 md:hidden dark:border-[#484B47] dark:bg-[#181A18]">
                        {navigation.map((item) =>
                            item.inertia ? (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className="py-2 text-sm font-semibold text-[#4A4E4B] hover:text-[#0F5132] dark:text-[#D1D5D1] dark:hover:text-[#B9D2C3]"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    {item.label}
                                </Link>
                            ) : (
                                <a
                                    key={item.label}
                                    href={item.href}
                                    className="py-2 text-sm font-semibold text-[#4A4E4B] hover:text-[#0F5132] dark:text-[#D1D5D1] dark:hover:text-[#B9D2C3]"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    {item.label}
                                </a>
                            ),
                        )}
                        {!auth.user && (
                            <Link
                                href={login()}
                                className="py-2 text-sm font-semibold text-[#0F5132] dark:text-[#B9D2C3]"
                                onClick={() => setMenuOpen(false)}
                            >
                                Masuk
                            </Link>
                        )}
                    </div>
                )}
            </header>

            <main className="flex-1">{children}</main>

            {/* Footer with Cultural Motif Divider */}
            <footer className="border-t border-[#D5CFC4] bg-[#F5F2EC] dark:border-[#484B47] dark:bg-[#202420]">
                <div
                    className="flex h-2.5 w-full items-center justify-center overflow-hidden bg-[#0F5132]"
                    aria-hidden="true"
                >
                    <div
                        className="h-full w-full opacity-40"
                        style={{
                            backgroundImage:
                                'repeating-linear-gradient(90deg, #C5A059 0px, #C5A059 8px, transparent 8px, transparent 16px)',
                        }}
                    />
                </div>

                <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-12 md:flex-row md:items-center">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-3">
                            <img
                                src="/images/logo/logo-light.png"
                                alt="RancangNikah"
                                className="h-8 w-auto object-contain dark:hidden"
                            />
                            <img
                                src="/images/logo/logo-dark.png"
                                alt="RancangNikah"
                                className="hidden h-8 w-auto object-contain dark:block"
                            />
                        </div>
                        <p className="max-w-md text-xs text-[#4A4E4B] dark:text-[#D1D5D1]">
                            Satu Aplikasi untuk Setiap Rencana Pernikahan — Dari
                            Urusan Dapur hingga Pelaminan.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-6">
                        <a
                            href="/#fitur"
                            className="text-xs text-[#4A4E4B] hover:text-[#0F5132] dark:text-[#D1D5D1] dark:hover:text-[#B9D2C3]"
                        >
                            Fitur Utama
                        </a>
                        <Link
                            href="/kalkulator"
                            className="text-xs text-[#4A4E4B] hover:text-[#0F5132] dark:text-[#D1D5D1] dark:hover:text-[#B9D2C3]"
                        >
                            Kalkulator Porsi
                        </Link>
                        <a
                            href="/#harga"
                            className="text-xs text-[#4A4E4B] hover:text-[#0F5132] dark:text-[#D1D5D1] dark:hover:text-[#B9D2C3]"
                        >
                            Paket Harga
                        </a>
                        <a
                            href="/#whatsapp"
                            className="inline-flex items-center gap-2 rounded-full border border-[#15803D] bg-white px-4 py-2 text-xs font-semibold text-[#15803D] transition-colors duration-150 hover:bg-[#DCFCE7] dark:border-[#15803D] dark:bg-[#222622] dark:text-[#86EFAC] dark:hover:bg-[#1E3526]"
                        >
                            <MessageCircle
                                className="h-[18px] w-[18px]"
                                aria-hidden="true"
                            />
                            <span>Bantuan WhatsApp</span>
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
