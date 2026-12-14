import { Head, Link } from '@inertiajs/react';

type Props = {
    project: {
        id: number;
        name: string;
        is_paid: boolean;
    };
    plan: {
        name: string;
        price_range: string;
        billing_period: string;
        features: string[];
    };
    urls: {
        summary: string;
        rundown: string;
        vendor: string;
    };
    paymentAvailable: boolean;
};

const focusStyle =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:focus-visible:outline-[#C5A059]';

export default function ProjectCheckout({
    project,
    plan,
    urls,
    paymentAvailable,
}: Props) {
    return (
        <>
            <Head title={`${plan.name} untuk ${project.name}`} />
            <main className="workspace-page min-w-0 flex-1 bg-[#FAF8F5] p-4 text-[#1B1C1A] sm:p-6 lg:p-8 dark:bg-background dark:text-foreground">
                <header className="mx-auto max-w-3xl">
                    <Link
                        href={urls.summary}
                        className={`inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                    >
                        Kembali ke ringkasan
                    </Link>
                    <h1 className="mt-3 font-display text-3xl font-semibold text-[#0F5132] dark:text-[#D5E6DA]">
                        Paket untuk acara
                    </h1>
                    <p className="mt-2 text-base font-semibold text-[#1B1C1A] dark:text-foreground">
                        {project.name}
                    </p>
                </header>

                <section
                    aria-labelledby="plan-title"
                    className="mx-auto mt-6 max-w-3xl rounded-xl border border-[#C5A059] bg-white p-5 sm:p-8 dark:bg-card"
                >
                    <p className="text-sm font-semibold text-[#775A19] dark:text-[#F0D9A5]">
                        PER ACARA
                    </p>
                    <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
                        <h2
                            id="plan-title"
                            className="font-display text-2xl font-semibold text-[#0F5132] dark:text-[#D5E6DA]"
                        >
                            {plan.name}
                        </h2>
                        <p className="text-xl font-semibold text-[#1B1C1A] dark:text-foreground">
                            {plan.price_range}
                        </p>
                    </div>
                    <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                        {plan.billing_period}. Rentang harga mengikuti PRD;
                        belum ada harga final yang dipilih.
                    </p>

                    {project.is_paid ? (
                        <p
                            className="mt-5 rounded-lg border border-[#0F5132] bg-[#E6F0EB] p-4 text-sm font-semibold text-[#0F5132] dark:border-[#759882] dark:bg-[#25372C] dark:text-[#D5E6DA]"
                            role="status"
                        >
                            Paket Komplit aktif untuk acara ini.
                        </p>
                    ) : (
                        <div className="mt-5 rounded-lg border border-[#C5A059] bg-[#FFEFD7] p-4 text-sm leading-6 text-[#412D00] dark:bg-[#3A3325] dark:text-[#F0D9A5]">
                            <p className="font-semibold">Paket belum aktif</p>
                            <p className="mt-1">
                                Pembayaran belum tersedia. Belum ada transaksi
                                dibuat dan fitur berbayar tidak akan terbuka
                                sampai pembayaran dapat diverifikasi.
                            </p>
                        </div>
                    )}

                    <h3 className="mt-7 font-semibold text-[#1B1C1A] dark:text-foreground">
                        Yang termasuk
                    </h3>
                    <ul className="mt-3 divide-y divide-[#D5CFC4] dark:divide-border">
                        {plan.features.map((feature) => (
                            <li
                                key={feature}
                                className="flex min-h-12 items-center gap-3 py-3 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground"
                            >
                                <span
                                    aria-hidden="true"
                                    className="flex size-7 shrink-0 items-center justify-center rounded-md border border-[#0F5132] text-[#0F5132] dark:border-[#759882] dark:text-[#D5E6DA]"
                                >
                                    ✓
                                </span>
                                {feature}
                            </li>
                        ))}
                    </ul>

                    {paymentAvailable ? (
                        <button
                            type="button"
                            className={`mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-md bg-[#0F5132] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] ${focusStyle}`}
                        >
                            Lanjutkan pembayaran
                        </button>
                    ) : (
                        <button
                            type="button"
                            disabled
                            className="mt-6 inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-md bg-[#6F7470] px-4 py-3 text-sm font-semibold text-white"
                        >
                            Pembayaran belum tersedia
                        </button>
                    )}
                    <p className="mt-3 text-center text-xs leading-5 text-[#4A4E4B] dark:text-muted-foreground">
                        Status berbayar hanya diubah setelah pembayaran dapat
                        diverifikasi. Jangan mengirim data rekening atau rahasia
                        melalui formulir ini.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-2 border-t border-[#D5CFC4] pt-5 dark:border-border">
                        <Link
                            href={urls.rundown}
                            className={`inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                        >
                            Lihat pratinjau rundown
                        </Link>
                        <Link
                            href={urls.vendor}
                            className={`inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-[#7A1C24] hover:bg-[#FFEDEC] dark:text-[#F2C6C8] dark:hover:bg-[#47292A] ${focusStyle}`}
                        >
                            Paket Mitra Vendor
                        </Link>
                    </div>
                </section>
            </main>
        </>
    );
}
