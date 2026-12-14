import { Link, usePage } from '@inertiajs/react';
import React from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { login, register } from '@/routes';

export default function AuthLayout({
    title = '',
    description = '',
    children,
}: {
    title?: string;
    description?: string;
    children: React.ReactNode;
}) {
    const currentPath = usePage().url.split('?')[0];
    const isLogin = currentPath.endsWith('/login');
    const isRegister = currentPath.endsWith('/register');

    return (
        <div className="lipak-sabbe-bg flex min-h-svh flex-col items-center justify-center px-4 py-10 sm:px-6">
            <a
                href="#form-akun"
                className="sr-only z-50 rounded-md bg-white px-4 py-3 text-[#1B1C1A] focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:focus-visible:outline-[#C5A059]"
            >
                Lewati ke formulir
            </a>
            <main id="form-akun" className="w-full max-w-md scroll-mt-4">
                <div className="mb-6 flex items-center justify-between gap-3">
                    <Link
                        href="/"
                        className="inline-flex min-h-11 items-center gap-2.5 rounded-md px-2 font-display text-2xl font-semibold text-[#0F5132] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:text-[#D5E6DA] dark:focus-visible:outline-[#C5A059]"
                    >
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C5A059] bg-[#0F5132] shadow-sm">
                            <svg
                                className="h-5 w-5 text-[#C5A059]"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                aria-hidden="true"
                            >
                                <path d="M12 3L20 12L12 21L4 12L12 3Z" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                        </span>
                        <span>RancangNikah</span>
                    </Link>
                    <ThemeToggle />
                </div>
                <section className="rounded-xl border border-[#C5A059] bg-white p-5 sm:p-8 dark:bg-[#222622]">
                    <nav
                        aria-label="Pilih halaman akun"
                        className="mb-7 grid grid-cols-2 gap-1 rounded-lg border border-[#D5CFC4] bg-[#F5F2EC] p-1 dark:border-[#484B47] dark:bg-[#292D29]"
                    >
                        <Link
                            href={login()}
                            aria-current={isLogin ? 'page' : undefined}
                            className={`inline-flex min-h-11 items-center justify-center rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:focus-visible:outline-[#C5A059] ${isLogin ? 'bg-white text-[#0F5132] dark:bg-[#222622] dark:text-[#D5E6DA]' : 'text-[#4A4E4B] hover:bg-white/70 dark:text-[#D1D5D1] dark:hover:bg-[#222622]'}`}
                        >
                            Masuk
                        </Link>
                        <Link
                            href={register()}
                            aria-current={isRegister ? 'page' : undefined}
                            className={`inline-flex min-h-11 items-center justify-center rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:focus-visible:outline-[#C5A059] ${isRegister ? 'bg-white text-[#0F5132] dark:bg-[#222622] dark:text-[#D5E6DA]' : 'text-[#4A4E4B] hover:bg-white/70 dark:text-[#D1D5D1] dark:hover:bg-[#222622]'}`}
                        >
                            Daftar gratis
                        </Link>
                    </nav>
                    <div className="mb-6">
                        <h1 className="font-display text-2xl font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                            {title}
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-[#4A4E4B] dark:text-[#D1D5D1]">
                            {description}
                        </p>
                    </div>
                    {children}
                </section>
            </main>
        </div>
    );
}
