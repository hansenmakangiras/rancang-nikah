import { Head, Link, usePage } from '@inertiajs/react';
import { ThemeToggle } from '@/components/theme-toggle';
import { register } from '@/routes';

type Props = {
    plan: {
        name: string;
        price: number;
        billing_period: string;
        audience: string[];
    };
    paymentAvailable: boolean;
    dashboardUrl: string;
};

const focusStyle =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:focus-visible:outline-[#C5A059]';

const currency = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export default function VendorPlan({
    plan,
    paymentAvailable,
    dashboardUrl,
}: Props) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Paket Mitra Vendor RancangNikah" />
            <div className="min-h-screen bg-[#FAF8F5] text-[#1B1C1A] dark:bg-[#181A18] dark:text-[#F5F2EC]">
                <header className="border-b border-[#D5CFC4] bg-white dark:border-[#484B47] dark:bg-[#222622]">
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
                        <Link
                            href="/"
                            className={`font-display text-xl font-semibold text-[#0F5132] dark:text-[#D5E6DA] ${focusStyle}`}
                        >
                            RancangNikah
                        </Link>
                        <nav
                            aria-label="Navigasi paket vendor"
                            className="flex flex-wrap items-center gap-2"
                        >
                            <ThemeToggle />
                            <Link
                                href={auth.user ? dashboardUrl : register()}
                                className={`inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                            >
                                {auth.user ? 'Dasbor vendor' : 'Daftar akun'}
                            </Link>
                            {auth.user && (
                                <Link
                                    href={dashboardUrl}
                                    className={`inline-flex min-h-11 items-center rounded-md bg-[#0F5132] px-4 text-sm font-semibold text-white hover:bg-[#0A3622] ${focusStyle}`}
                                >
                                    Dasbor acara
                                </Link>
                            )}
                        </nav>
                    </div>
                </header>

                <main className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_0.8fr] lg:items-start lg:px-8 lg:py-16">
                    <div>
                        <p className="text-sm font-semibold text-[#7A1C24] dark:text-[#E8A6A9]">
                            UNTUK MITRA LOKAL
                        </p>
                        <h1 className="mt-3 max-w-2xl font-display text-4xl leading-tight font-semibold text-[#0F5132] sm:text-5xl dark:text-[#D5E6DA]">
                            Kelola acara klien dari satu akun.
                        </h1>
                        <p className="mt-5 max-w-2xl text-base leading-7 text-[#4A4E4B] dark:text-[#D1D5D1]">
                            Paket vendor dirancang untuk MUA, WO, dan percetakan
                            lokal yang perlu mengatur beberapa proyek acara.
                        </p>
                        <h2 className="mt-8 font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground">
                            Mitra yang dituju
                        </h2>
                        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                            {plan.audience.map((item) => (
                                <li
                                    key={item}
                                    className="rounded-lg border border-[#D5CFC4] bg-white p-3 text-sm font-medium dark:border-border dark:bg-card"
                                >
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <section
                        aria-labelledby="vendor-price-title"
                        className="rounded-xl border border-[#C5A059] bg-white p-5 sm:p-7 dark:bg-card"
                    >
                        <p className="text-sm font-semibold text-[#775A19] dark:text-[#F0D9A5]">
                            LANGGANAN BULANAN
                        </p>
                        <h2
                            id="vendor-price-title"
                            className="mt-2 font-display text-2xl font-semibold text-[#0F5132] dark:text-[#D5E6DA]"
                        >
                            {plan.name}
                        </h2>
                        <p className="mt-3 font-display text-3xl font-semibold text-[#1B1C1A] dark:text-foreground">
                            {currency.format(plan.price)}
                        </p>
                        <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                            {plan.billing_period}
                        </p>
                        <ul className="mt-5 space-y-3 border-t border-[#D5CFC4] pt-5 text-sm leading-6 text-[#4A4E4B] dark:border-border dark:text-muted-foreground">
                            <li>
                                Profil usaha untuk kategori layanan pernikahan.
                            </li>
                            <li>Ruang kerja multi-proyek untuk acara klien.</li>
                            <li>
                                Setiap proyek tetap memiliki data, undangan, dan
                                izin akses sendiri.
                            </li>
                        </ul>
                        {paymentAvailable ? (
                            <button
                                type="button"
                                className={`mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-md bg-[#0F5132] px-4 text-sm font-semibold text-white hover:bg-[#0A3622] ${focusStyle}`}
                            >
                                Lanjutkan pembayaran
                            </button>
                        ) : (
                            <button
                                type="button"
                                disabled
                                className="mt-6 inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-md bg-[#6F7470] px-4 text-sm font-semibold text-white"
                            >
                                Pembayaran belum tersedia
                            </button>
                        )}
                        <p className="mt-3 text-center text-xs leading-5 text-[#4A4E4B] dark:text-muted-foreground">
                            Belum ada transaksi yang dibuat. Profil vendor tidak
                            mengaktifkan langganan berbayar.
                        </p>
                        <Link
                            href={auth.user ? dashboardUrl : register()}
                            className={`mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-md border border-[#775A19] px-4 text-sm font-semibold text-[#412D00] hover:bg-[#FFEFD7] dark:border-[#C5A059] dark:text-[#F0D9A5] dark:hover:bg-[#3A3325] ${focusStyle}`}
                        >
                            {auth.user
                                ? 'Buka dasbor saya'
                                : 'Buat akun RancangNikah'}
                        </Link>
                    </section>
                </main>
            </div>
        </>
    );
}
