import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    Calculator,
    CalendarCheck2,
    CheckCircle2,
    QrCode,
    UtensilsCrossed,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import PublicLayout from '@/layouts/public-layout';
import { dashboard, register } from '@/routes';

type ConceptKey = 'adat' | 'modern' | 'hybrid';
type TemplateKey = 'zamrud' | 'marun' | 'minimalis';

const badgeTertiary =
    'bg-[#FFEDEC] text-[#551E22] dark:bg-[#47292A] dark:text-[#F2C6C8]';
const badgePrimary =
    'bg-[#E6F0EB] text-[#0A3622] dark:bg-[#25372C] dark:text-[#B9D2C3]';
const badgeSecondary =
    'bg-[#FFEFD7] text-[#412D00] dark:bg-[#3A3325] dark:text-[#F0D9A5]';

const invitationTemplates: {
    key: TemplateKey;
    name: string;
    category: string;
    description: string;
    accentClass: string;
    cardBgClass: string;
    titleClass: string;
    badgeClass: string;
    tag: string;
}[] = [
    {
        key: 'zamrud',
        name: 'Lipak Sabbe Zamrud',
        category: 'Adat Bugis-Makassar',
        description:
            'Motif geometris sutera Bugis dengan bingkai emas sampanye, blok Turut Mengundang, serta QR Google Maps & RSVP.',
        accentClass: 'border-[#C5A059]',
        cardBgClass:
            'bg-[#FAF8F5] dark:bg-[#1D2420] border-[#C5A059] dark:border-[#C5A059]/70',
        titleClass: 'text-[#0F5132] dark:text-[#B9D2C3]',
        badgeClass: badgePrimary,
        tag: 'Terlaris Adat',
    },
    {
        key: 'marun',
        name: 'Lontara Marun Klasik',
        category: 'Adat Bugis-Makassar',
        description:
            'Nuansa marun keraton dan emas yang khidmat untuk rangkaian Mappettu Ada, Mappacci, Akad, hingga Resepsi.',
        accentClass: 'border-[#7A1C24]',
        cardBgClass:
            'bg-[#FFEDEC]/55 dark:bg-[#2B1D1E] border-[#7A1C24]/50 dark:border-[#E8A6A9]/40',
        titleClass: 'text-[#7A1C24] dark:text-[#F2C6C8]',
        badgeClass: badgeTertiary,
        tag: 'Nuansa Keraton',
    },
    {
        key: 'minimalis',
        name: 'Botanical Editorial',
        category: 'Modern / Nasional',
        description:
            'Tipografi editorial bersih dengan tata letak sesi resepsi gedung dan amplop digital QRIS terintegrasi.',
        accentClass: 'border-[#775A19]',
        cardBgClass:
            'bg-white dark:bg-[#222622] border-[#D5CFC4] dark:border-[#484B47]',
        titleClass: 'text-[#1B1C1A] dark:text-[#F5F2EC]',
        badgeClass: badgeSecondary,
        tag: 'Modern Minimalis',
    },
];

const conceptTabs: { key: ConceptKey; label: string }[] = [
    { key: 'adat', label: 'Adat Bugis-Makassar' },
    { key: 'modern', label: 'Modern / Nasional' },
    { key: 'hybrid', label: 'Hybrid' },
];

const conceptPanels: Record<
    ConceptKey,
    {
        badge: string;
        badgeClass: string;
        title: string;
        description: React.ReactNode;
    }[]
> = {
    adat: [
        {
            badge: 'Prosesi & Teks MC',
            badgeClass: badgeTertiary,
            title: 'Mappettu Ada & Mappacci',
            description: (
                <>
                    Termasuk naskah sambutan keluarga, daftar seserahan adat (
                    <em>Erang-erang</em>), dan panduan tata letak pelaminan
                    serta <em>Indo Botting</em>.
                </>
            ),
        },
        {
            badge: 'Dapur & Saro',
            badgeClass: badgePrimary,
            title: 'Kalkulator Masak Sendiri',
            description: (
                <>
                    Takaran otomatis untuk menu khas seperti{' '}
                    <em>Toppalada Daging</em>, <em>Nasu Likku Ayam</em>, dan{' '}
                    <em>Kue Bosara</em> lengkap dengan daftar belanja H-2 &amp;
                    H-1.
                </>
            ),
        },
        {
            badge: 'Undangan & Passolo',
            badgeClass: badgeSecondary,
            title: 'Motif Lipak Sabbe & Lontara',
            description: (
                <>
                    Template undangan bernuansa sutera Bugis dengan blok
                    &ldquo;Turut Mengundang&rdquo; keluarga besar dan pencatatan
                    buku tamu <em>Passolo</em>.
                </>
            ),
        },
    ],
    modern: [
        {
            badge: 'Prosesi & Teks MC',
            badgeClass: badgePrimary,
            title: 'Akad & Resepsi Intimate / Gedung',
            description:
                'Rundown ringkas mulai dari sesi foto keluarga, kirab pengantin, pemotongan kue, hingga sesi lempar buket dan hiburan musik.',
        },
        {
            badge: 'Katering & Stall',
            badgeClass: badgeSecondary,
            title: 'Rasio Prasmanan & Gubukan',
            description:
                'Perhitungan otomatis porsi buffet utama vs. pondokan/stall (Zuppa Soup, Dimsum, Sate) agar tidak ada makanan terbuang atau kurang.',
        },
        {
            badge: 'Undangan Minimalis',
            badgeClass: badgePrimary,
            title: 'Tipografi Editorial & RSVP Digital',
            description:
                'Desain undangan bersih dengan pilihan jadwal sesi kehadiran tamu (Sesi 1 / Sesi 2) serta amplop digital QRIS terintegrasi.',
        },
    ],
    hybrid: [
        {
            badge: '2-Hari Terpadu',
            badgeClass: badgeTertiary,
            title: 'Mappacci Rumah + Resepsi Gedung',
            description: (
                <>
                    Memisahkan anggaran dan jadwal antara malam{' '}
                    <em>Mappacci</em> di kediaman orang tua dengan resepsi
                    nasional keesokan harinya di gedung.
                </>
            ),
        },
        {
            badge: 'Konsumsi Ganda',
            badgeClass: badgePrimary,
            title: 'Saro Rumah & Katering Gedung',
            description:
                'Kalkulator belanja pasar aktif untuk acara keluarga di rumah, sementara porsi resepsi gedung dihitung menggunakan rasio katering profesional.',
        },
        {
            badge: 'Undangan Multi-Sesi',
            badgeClass: badgeSecondary,
            title: 'Undangan Khusus Keluarga & Umum',
            description:
                'Cetak varian undangan berbeda untuk kerabat dekat (menyertakan jadwal Mappacci) dan tamu umum/rekan kerja (khusus resepsi).',
        },
    ],
};

function useRevealOnScroll<T extends HTMLElement>() {
    const ref = useRef<T | null>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node) {
            return;
        }

        if (
            typeof IntersectionObserver === 'undefined' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            setVisible(true);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.12 },
        );

        observer.observe(node);

        return () => observer.disconnect();
    }, []);

    return { ref, visible };
}

export default function Landing() {
    const { auth } = usePage().props;
    const [activeConcept, setActiveConcept] = useState<ConceptKey>('adat');
    const [activeTemplate, setActiveTemplate] = useState<TemplateKey>('zamrud');

    const pillarsReveal = useRevealOnScroll<HTMLElement>();
    const templateReveal = useRevealOnScroll<HTMLElement>();
    const pricingReveal = useRevealOnScroll<HTMLElement>();

    const selectedTemplate =
        invitationTemplates.find((tpl) => tpl.key === activeTemplate) ??
        invitationTemplates[0];

    const primaryDestination = auth.user ? dashboard() : register();

    return (
        <PublicLayout>
            <Head title="RancangNikah — Rencanakan Pernikahan Adat & Modern Tanpa Pusing Hitung Ulang" />
            {/* Hero Section */}
            <section className="lipak-sabbe-bg relative overflow-hidden border-b border-[#D5CFC4] dark:border-[#484B47]">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -right-16 h-[380px] w-[380px] opacity-[0.06] select-none lg:h-[480px] lg:w-[480px] dark:opacity-[0.08]"
                >
                    <img
                        src="/images/logo/favicon.png"
                        alt=""
                        className="h-full w-full object-contain dark:hidden"
                    />
                    <img
                        src="/images/logo/favicon-dark.png"
                        alt=""
                        className="hidden h-full w-full object-contain dark:block"
                    />
                </div>

                <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-6 py-16 lg:grid-cols-12 lg:py-20">
                    <div className="rn-enter flex flex-col gap-6 lg:col-span-6">
                        <h1 className="font-display text-4xl leading-[1.16] font-bold tracking-[-0.5px] text-balance text-[#1B1C1A] sm:text-5xl dark:text-[#F5F2EC]">
                            Rencanakan Pernikahan Adat &amp; Modern Tanpa Pusing
                            Hitung Ulang
                        </h1>

                        <p className="max-w-prose text-base leading-[26px] text-pretty text-[#4A4E4B] dark:text-[#D1D5D1]">
                            Cukup masukkan jumlah tamu dan konsep acara satu
                            kali. RancangNikah otomatis menghitung kebutuhan
                            belanja dapur (<em>Saro</em>) atau porsi katering,
                            menyusun rundown lengkap dengan teks MC, hingga
                            mencetak undangan PDF 2-up siap potong dan undangan
                            digital.
                        </p>

                        <div className="flex flex-wrap items-center gap-4 pt-2">
                            <Link
                                href="/kalkulator"
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F5132] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#0A3622] hover:shadow-md active:translate-y-0 motion-reduce:transform-none"
                            >
                                <Calculator
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                                <span>Coba Kalkulator Porsi Gratis</span>
                            </Link>
                            <a
                                href="#fitur"
                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#C5A059] bg-white px-5 py-3.5 text-sm font-semibold text-[#1B1C1A] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#FFEFD7] active:translate-y-0 motion-reduce:transform-none dark:bg-[#222622] dark:text-[#F0D9A5] dark:hover:bg-[#3A3325]"
                            >
                                <span>Lihat Demo Fitur</span>
                            </a>
                        </div>

                        <div className="flex flex-wrap items-center gap-6 pt-2 text-[#4A4E4B] dark:text-[#D1D5D1]">
                            <div className="flex items-center gap-2">
                                <BadgeCheck
                                    className="h-[18px] w-[18px] text-[#0F5132] dark:text-[#B9D2C3]"
                                    aria-hidden="true"
                                />
                                <span className="text-xs">
                                    Takaran Pasar Akurat (kg &amp; ekor)
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <BadgeCheck
                                    className="h-[18px] w-[18px] text-[#0F5132] dark:text-[#B9D2C3]"
                                    aria-hidden="true"
                                />
                                <span className="text-xs">
                                    Siap Cetak A4 2-Up + QR Maps
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Hero Dashboard UI Preview Mockup */}
                    <div className="rn-enter rn-enter-delay-1 relative lg:col-span-6">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-4 rounded-3xl bg-[radial-gradient(circle_at_60%_40%,rgba(197,160,89,0.14),transparent_70%)] dark:bg-[radial-gradient(circle_at_60%_40%,rgba(197,160,89,0.09),transparent_70%)]"
                        />
                        <div className="relative flex flex-col gap-4 rounded-2xl border border-[#C5A059] bg-white p-6 shadow-lg transition-shadow duration-300 hover:shadow-xl dark:border-[#775A19] dark:bg-[#222622]">
                            <div className="flex items-center justify-between gap-2 border-b border-[#D5CFC4] pb-3 dark:border-[#484B47]">
                                <div className="flex items-center gap-2">
                                    <img
                                        src="/images/logo/favicon.png"
                                        alt=""
                                        aria-hidden="true"
                                        className="h-5 w-5 object-contain dark:hidden"
                                    />
                                    <img
                                        src="/images/logo/favicon-dark.png"
                                        alt=""
                                        aria-hidden="true"
                                        className="hidden h-5 w-5 object-contain dark:block"
                                    />
                                    <span className="text-xs font-semibold text-[#4A4E4B] dark:text-[#D1D5D1]">
                                        Pratinjau Dasbor — Andi Fajar &amp;
                                        Sitti Aisyah
                                    </span>
                                </div>
                                <span className="shrink-0 rounded-full bg-[#FFEDEC] px-2.5 py-1 text-[11px] font-semibold text-[#551E22] dark:bg-[#47292A] dark:text-[#F2C6C8]">
                                    Adat Bugis-Makassar
                                </span>
                            </div>

                            {/* Mini Budget & Portion Row */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="rounded-xl border border-[#D5CFC4] bg-[#F5F2EC] p-4 transition-colors duration-150 hover:border-[#C5A059] dark:border-[#484B47] dark:bg-[#292D29] dark:hover:border-[#C5A059]">
                                    <span className="text-[11px] font-semibold text-[#4A4E4B] dark:text-[#D1D5D1]">
                                        Anggaran (Dui Menre &amp; Pesta)
                                    </span>
                                    <p className="mt-1 font-display text-xl font-semibold text-[#0F5132] tabular-nums dark:text-[#B9D2C3]">
                                        Rp 145.500.000
                                    </p>
                                    <p className="mt-0.5 text-xs text-[#4A4E4B] dark:text-[#B8BEB8]">
                                        Teralokasi 82% aman
                                    </p>
                                </div>
                                <div className="rounded-xl border border-[#D5CFC4] bg-[#F5F2EC] p-4 transition-colors duration-150 hover:border-[#C5A059] dark:border-[#484B47] dark:bg-[#292D29] dark:hover:border-[#C5A059]">
                                    <span className="text-[11px] font-semibold text-[#4A4E4B] dark:text-[#D1D5D1]">
                                        Target Porsi Dapur
                                    </span>
                                    <p className="mt-1 font-display text-xl font-semibold text-[#1B1C1A] tabular-nums dark:text-[#F5F2EC]">
                                        300 Porsi
                                    </p>
                                    <p className="mt-0.5 text-xs text-[#4A4E4B] dark:text-[#B8BEB8]">
                                        Dari 120 undangan (&times; 2,5)
                                    </p>
                                </div>
                            </div>

                            {/* Kitchen Shopping List Card */}
                            <div className="overflow-hidden rounded-xl border border-[#D5CFC4] dark:border-[#484B47]">
                                <div className="flex items-center justify-between bg-[#0F5132] px-4 py-2.5 text-white">
                                    <span className="text-xs font-semibold">
                                        Daftar Belanja Dapur (Saro) — Otomatis
                                    </span>
                                    <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-semibold">
                                        Siap Belanja H-1
                                    </span>
                                </div>
                                <div className="divide-y divide-[#D5CFC4] bg-white dark:divide-[#484B47] dark:bg-[#1B1E1B]">
                                    <div className="flex items-center justify-between gap-2 px-4 py-3 transition-colors duration-150 hover:bg-[#FAF8F5] dark:hover:bg-[#222622]">
                                        <div>
                                            <p className="text-sm font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                                Daging Sapi (Toppalada)
                                            </p>
                                            <p className="text-xs text-[#4A4E4B] dark:text-[#B8BEB8]">
                                                Menu utama 300 porsi
                                            </p>
                                        </div>
                                        <div className="text-right tabular-nums">
                                            <p className="text-sm font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                                18 kg
                                            </p>
                                            <p className="text-xs font-semibold text-[#0F5132] dark:text-[#B9D2C3]">
                                                Rp 2.520.000
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 px-4 py-3 transition-colors duration-150 hover:bg-[#FAF8F5] dark:hover:bg-[#222622]">
                                        <div>
                                            <p className="text-sm font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                                Ayam Kampung (Nasu Likku)
                                            </p>
                                            <p className="text-xs text-[#4A4E4B] dark:text-[#B8BEB8]">
                                                Potong 12 per ekor
                                            </p>
                                        </div>
                                        <div className="text-right tabular-nums">
                                            <p className="text-sm font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                                25 ekor
                                            </p>
                                            <p className="text-xs font-semibold text-[#0F5132] dark:text-[#B9D2C3]">
                                                Rp 1.625.000
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 px-4 py-3 transition-colors duration-150 hover:bg-[#FAF8F5] dark:hover:bg-[#222622]">
                                        <div>
                                            <p className="text-sm font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                                Beras Ketan &amp; Gula Merah
                                                (Kue Bosara)
                                            </p>
                                            <p className="text-xs text-[#4A4E4B] dark:text-[#B8BEB8]">
                                                120 bosara meja tamu
                                            </p>
                                        </div>
                                        <div className="text-right tabular-nums">
                                            <p className="text-sm font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                                5 kg
                                            </p>
                                            <p className="text-xs font-semibold text-[#0F5132] dark:text-[#B9D2C3]">
                                                Rp 145.000
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Interactive Feature Highlight (3 Pillars) */}
            <section
                id="fitur"
                ref={pillarsReveal.ref}
                className="mx-auto max-w-7xl scroll-mt-20 px-6 py-16 lg:py-20"
            >
                <div
                    className={`mb-12 max-w-2xl transition-all duration-500 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transform-none motion-reduce:transition-none ${
                        pillarsReveal.visible
                            ? 'translate-y-0 opacity-100'
                            : 'translate-y-3 opacity-0'
                    }`}
                >
                    <h2 className="font-display text-3xl font-bold text-balance text-[#1B1C1A] sm:text-4xl dark:text-[#F5F2EC]">
                        Satu Input, Tiga Pilar Persiapan Pernikahan Otomatis
                    </h2>
                    <p className="mt-3 text-base leading-[26px] text-pretty text-[#4A4E4B] dark:text-[#D1D5D1]">
                        Dirancang khusus untuk kebutuhan dapur gotong royong,
                        tata cara adat, hingga undangan cetak hemat kertas.
                    </p>
                </div>

                <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
                    {/* Pillar 1 */}
                    <article
                        className={`group flex h-full flex-col gap-4 rounded-2xl border border-[#D5CFC4] bg-white p-6 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-1 hover:border-[#C5A059] hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none dark:border-[#484B47] dark:bg-[#222622] dark:hover:border-[#C5A059] ${
                            pillarsReveal.visible
                                ? 'translate-y-0 opacity-100'
                                : 'translate-y-4 opacity-0'
                        }`}
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6F0EB] text-[#0F5132] transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none dark:bg-[#25372C] dark:text-[#B9D2C3]">
                            <UtensilsCrossed
                                className="h-6 w-6"
                                aria-hidden="true"
                            />
                        </div>
                        <h3 className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                            Kalkulator Dapur (Saro) &amp; Katering
                        </h3>
                        <p className="flex-1 text-sm leading-[22px] text-[#4A4E4B] dark:text-[#D1D5D1]">
                            Hitung otomatis bahan pasar (kg daging, ekor ayam,
                            bumbu) untuk 300+ tamu masak sendiri, atau bagi
                            rasio prasmanan dan gubukan katering gedung.
                        </p>
                        <Link
                            href="/kalkulator"
                            className="flex items-center justify-between border-t border-[#D5CFC4] pt-3 text-[#0F5132] hover:text-[#0A3622] dark:border-[#484B47] dark:text-[#B9D2C3] dark:hover:text-white"
                        >
                            <span className="text-xs font-semibold">
                                Ekspor PDF &amp; WhatsApp Panitia
                            </span>
                            <ArrowRight
                                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transform-none"
                                aria-hidden="true"
                            />
                        </Link>
                    </article>

                    {/* Pillar 2 */}
                    <article
                        style={{
                            transitionDelay: pillarsReveal.visible
                                ? '90ms'
                                : '0ms',
                        }}
                        className={`group flex h-full flex-col gap-4 rounded-2xl border border-[#D5CFC4] bg-white p-6 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-1 hover:border-[#C5A059] hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none dark:border-[#484B47] dark:bg-[#222622] dark:hover:border-[#C5A059] ${
                            pillarsReveal.visible
                                ? 'translate-y-0 opacity-100'
                                : 'translate-y-4 opacity-0'
                        }`}
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFEDEC] text-[#551E22] transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none dark:bg-[#47292A] dark:text-[#F2C6C8]">
                            <CalendarCheck2
                                className="h-6 w-6"
                                aria-hidden="true"
                            />
                        </div>
                        <h3 className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                            Generator Rundown &amp; Teks MC Otomatis
                        </h3>
                        <p className="flex-1 text-sm leading-[22px] text-[#4A4E4B] dark:text-[#D1D5D1]">
                            Alur acara siap pakai lengkap dengan naskah MC untuk{' '}
                            <em>Mappettu Ada</em>, <em>Mappacci</em>, Akad
                            Nikah, Resepsi Adat, hingga resepsi Nasional Modern.
                        </p>
                        <Link
                            href={primaryDestination}
                            className="flex items-center justify-between border-t border-[#D5CFC4] pt-3 text-[#7A1C24] hover:text-[#551E22] dark:border-[#484B47] dark:text-[#F2C6C8] dark:hover:text-white"
                        >
                            <span className="text-xs font-semibold">
                                Susunan Jam &amp; Naskah Adat
                            </span>
                            <ArrowRight
                                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transform-none"
                                aria-hidden="true"
                            />
                        </Link>
                    </article>

                    {/* Pillar 3 */}
                    <article
                        style={{
                            transitionDelay: pillarsReveal.visible
                                ? '180ms'
                                : '0ms',
                        }}
                        className={`group flex h-full flex-col gap-4 rounded-2xl border border-[#D5CFC4] bg-white p-6 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-1 hover:border-[#C5A059] hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none dark:border-[#484B47] dark:bg-[#222622] dark:hover:border-[#C5A059] ${
                            pillarsReveal.visible
                                ? 'translate-y-0 opacity-100'
                                : 'translate-y-4 opacity-0'
                        }`}
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFEFD7] text-[#412D00] transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none dark:bg-[#3A3325] dark:text-[#F0D9A5]">
                            <QrCode className="h-6 w-6" aria-hidden="true" />
                        </div>
                        <h3 className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                            Undangan Cetak Siap Print (PDF) &amp; Digital
                        </h3>
                        <p className="flex-1 text-sm leading-[22px] text-[#4A4E4B] dark:text-[#D1D5D1]">
                            Tata letak cetak 2-up dalam 1 lembar A4 (300 DPI)
                            lengkap dengan garis potong dan QR Maps lokasi, plus
                            tautan undangan web ramah ponsel.
                        </p>
                        <Link
                            href={primaryDestination}
                            className="flex items-center justify-between border-t border-[#D5CFC4] pt-3 text-[#775A19] hover:text-[#412D00] dark:border-[#484B47] dark:text-[#F0D9A5] dark:hover:text-white"
                        >
                            <span className="text-xs font-semibold">
                                Hemat Kertas &amp; Revisi Tanpa Batas
                            </span>
                            <ArrowRight
                                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transform-none"
                                aria-hidden="true"
                            />
                        </Link>
                    </article>
                </div>
            </section>

            {/* Concept Switcher Preview */}
            <section
                id="konsep"
                className="scroll-mt-20 border-y border-[#D5CFC4] bg-[#F5F2EC] py-16 dark:border-[#484B47] dark:bg-[#202420]"
            >
                <div className="mx-auto max-w-7xl px-6">
                    <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                        <div>
                            <h2 className="font-display text-3xl font-bold text-[#1B1C1A] sm:text-4xl dark:text-[#F5F2EC]">
                                Menyesuaikan Konsep Pernikahan Anda
                            </h2>
                            <p className="mt-2 max-w-prose text-base leading-[26px] text-[#4A4E4B] dark:text-[#D1D5D1]">
                                Pilih konsep acara untuk melihat bagaimana
                                RancangNikah menyesuaikan pos anggaran, menu
                                konsumsi, dan susunan rundown.
                            </p>
                        </div>

                        {/* Interactive Concept Tabs */}
                        <div
                            role="tablist"
                            aria-label="Pilihan Konsep Pernikahan"
                            className="inline-flex flex-wrap gap-1 rounded-xl border border-[#D5CFC4] bg-white p-1.5 shadow-2xs dark:border-[#484B47] dark:bg-[#222622]"
                        >
                            {conceptTabs.map((tab) => {
                                const isActive = activeConcept === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        role="tab"
                                        type="button"
                                        aria-selected={isActive}
                                        onClick={() =>
                                            setActiveConcept(tab.key)
                                        }
                                        className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-150 ${
                                            isActive
                                                ? 'bg-[#0F5132] text-white shadow-xs'
                                                : 'text-[#4A4E4B] hover:bg-[#FAF8F5] hover:text-[#1B1C1A] dark:text-[#D1D5D1] dark:hover:bg-[#292D29] dark:hover:text-[#F5F2EC]'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Active Concept Panel */}
                    <div
                        key={activeConcept}
                        role="tabpanel"
                        className="rn-panel-reveal grid grid-cols-1 gap-6 rounded-2xl border border-[#C5A059] bg-white p-6 shadow-xs lg:grid-cols-3 dark:border-[#775A19] dark:bg-[#222622]"
                    >
                        {conceptPanels[activeConcept].map((item) => (
                            <div
                                key={item.title}
                                className="flex flex-col gap-2"
                            >
                                <span
                                    className={`inline-flex self-start rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.badgeClass}`}
                                >
                                    {item.badge}
                                </span>
                                <h3 className="text-lg font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                    {item.title}
                                </h3>
                                <p className="text-sm leading-[22px] text-[#4A4E4B] dark:text-[#D1D5D1]">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Invitation Templates Showcase */}
            <section
                id="undangan"
                ref={templateReveal.ref}
                className="mx-auto max-w-7xl scroll-mt-20 px-6 py-16 lg:py-20"
            >
                <div
                    className={`mb-10 flex flex-col justify-between gap-6 transition-all duration-500 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transform-none motion-reduce:transition-none lg:flex-row lg:items-end ${
                        templateReveal.visible
                            ? 'translate-y-0 opacity-100'
                            : 'translate-y-3 opacity-0'
                    }`}
                >
                    <div className="max-w-2xl">
                        <h2 className="font-display text-3xl font-bold text-[#1B1C1A] sm:text-4xl dark:text-[#F5F2EC]">
                            Template Undangan Siap Cetak &amp; Web
                        </h2>
                        <p className="mt-2 text-base leading-[26px] text-[#4A4E4B] dark:text-[#D1D5D1]">
                            Pilih gaya desain sesuai adat atau konsep acara.
                            Satu kali input otomatis mengisi undangan PDF 300
                            DPI dan tautan RSVP ponsel.
                        </p>
                    </div>
                    <Link
                        href={primaryDestination}
                        className="inline-flex items-center gap-2 self-start rounded-lg bg-[#0F5132] px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-[#0A3622] lg:self-auto"
                    >
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                        <span>Buat Undangan Sekarang</span>
                    </Link>
                </div>

                <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
                    {/* Template Selector Cards */}
                    <div className="flex flex-col gap-3 lg:col-span-5">
                        {invitationTemplates.map((tpl) => {
                            const isSelected = activeTemplate === tpl.key;

                            return (
                                <button
                                    key={tpl.key}
                                    type="button"
                                    onClick={() => setActiveTemplate(tpl.key)}
                                    aria-pressed={isSelected}
                                    className={`rounded-2xl border p-5 text-left transition-all duration-150 ${
                                        isSelected
                                            ? 'border-2 border-[#0F5132] bg-white shadow-sm dark:border-[#C5A059] dark:bg-[#222622]'
                                            : 'border-[#D5CFC4] bg-white/80 hover:border-[#C5A059] dark:border-[#484B47] dark:bg-[#222622]/70'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-display text-lg font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                            {tpl.name}
                                        </span>
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${tpl.badgeClass}`}
                                        >
                                            {tpl.tag}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-xs font-semibold text-[#775A19] dark:text-[#C5A059]">
                                        {tpl.category}
                                    </p>
                                    <p className="mt-2 text-sm leading-5 text-[#4A4E4B] dark:text-[#D1D5D1]">
                                        {tpl.description}
                                    </p>
                                </button>
                            );
                        })}
                    </div>

                    {/* Live 2-Up Print & Digital Preview */}
                    <div className="lg:col-span-7">
                        <div
                            key={selectedTemplate.key}
                            className="rn-panel-reveal flex h-full flex-col justify-between gap-5 rounded-2xl border border-[#D5CFC4] bg-[#F5F2EC] p-5 sm:p-6 dark:border-[#484B47] dark:bg-[#202420]"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-[#4A4E4B] dark:text-[#D1D5D1]">
                                    Pratinjau Kertas A4 Lanskap — 2-Up Siap
                                    Potong (300 DPI)
                                </span>
                                <span className="rounded border border-[#D5CFC4] bg-white px-2.5 py-1 font-mono text-[11px] text-[#4A4E4B] dark:border-[#484B47] dark:bg-[#222622] dark:text-[#D1D5D1]">
                                    297 &times; 210 mm
                                </span>
                            </div>

                            <div className="relative grid grid-cols-1 gap-5 rounded-xl border border-[#D5CFC4] bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-6 dark:border-[#484B47] dark:bg-[#1B1E1B]">
                                <div
                                    aria-hidden="true"
                                    className="absolute top-4 bottom-4 left-1/2 hidden -translate-x-1/2 border-l-2 border-dashed border-[#C5A059]/70 sm:block"
                                />
                                {[1, 2].map((copy) => (
                                    <div
                                        key={copy}
                                        className={`flex flex-col items-center justify-between gap-3 rounded-lg border p-4 text-center ${selectedTemplate.cardBgClass}`}
                                    >
                                        <div className="flex flex-col items-center gap-1.5">
                                            <img
                                                src="/images/logo/favicon.png"
                                                alt=""
                                                aria-hidden="true"
                                                className="h-7 w-7 object-contain dark:hidden"
                                            />
                                            <img
                                                src="/images/logo/favicon-dark.png"
                                                alt=""
                                                aria-hidden="true"
                                                className="hidden h-7 w-7 object-contain dark:block"
                                            />
                                            <span className="text-[10px] font-semibold tracking-widest text-[#775A19] uppercase dark:text-[#C5A059]">
                                                Walimatul Ursy
                                            </span>
                                            <p
                                                className={`font-display text-lg leading-snug font-bold ${selectedTemplate.titleClass}`}
                                            >
                                                Andi Fajar &amp; Sitti Aisyah
                                            </p>
                                        </div>

                                        <div className="space-y-0.5 text-[11px] text-[#4A4E4B] dark:text-[#D1D5D1]">
                                            <p className="font-semibold">
                                                Minggu, 14 Februari 2027
                                            </p>
                                            <p>
                                                Upperhills Convention Hall,
                                                Makassar
                                            </p>
                                        </div>

                                        <div className="flex w-full items-center justify-between border-t border-[#D5CFC4]/70 pt-2.5 text-[10px] text-[#4A4E4B] dark:border-[#484B47] dark:text-[#B8BEB8]">
                                            <span>
                                                Turut Mengundang &amp; RSVP
                                            </span>
                                            <span className="inline-flex items-center gap-1 font-semibold text-[#0F5132] dark:text-[#B9D2C3]">
                                                <QrCode
                                                    className="h-3.5 w-3.5"
                                                    aria-hidden="true"
                                                />
                                                QR Maps
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#4A4E4B] dark:text-[#D1D5D1]">
                                <span>
                                    Hemat 50% kertas cetak + garis potong
                                    presisi
                                </span>
                                <span className="font-semibold text-[#0F5132] dark:text-[#B9D2C3]">
                                    Termasuk versi link undangan mobile
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section
                id="harga"
                ref={pricingReveal.ref}
                className="mx-auto max-w-7xl scroll-mt-20 px-6 py-16 lg:py-20"
            >
                {/* Cultural Medallion Divider */}
                <div
                    aria-hidden="true"
                    className="mb-10 flex items-center justify-center gap-4"
                >
                    <div className="h-px w-24 bg-gradient-to-r from-transparent to-[#C5A059]/75 sm:w-44" />
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C5A059] bg-white p-2 shadow-xs ring-4 ring-[#C5A059]/10 transition-transform duration-200 hover:scale-105 motion-reduce:transform-none dark:bg-[#222622]">
                        <img
                            src="/images/logo/favicon.png"
                            alt=""
                            className="h-full w-full object-contain dark:hidden"
                        />
                        <img
                            src="/images/logo/favicon-dark.png"
                            alt=""
                            className="hidden h-full w-full object-contain dark:block"
                        />
                    </div>
                    <div className="h-px w-24 bg-gradient-to-l from-transparent to-[#C5A059]/75 sm:w-44" />
                </div>

                <div
                    className={`mx-auto mb-12 max-w-2xl text-center transition-all duration-500 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transform-none motion-reduce:transition-none ${
                        pricingReveal.visible
                            ? 'translate-y-0 opacity-100'
                            : 'translate-y-3 opacity-0'
                    }`}
                >
                    <h2 className="font-display text-3xl font-bold text-[#1B1C1A] sm:text-4xl dark:text-[#F5F2EC]">
                        Harga Sederhana &amp; Transparan
                    </h2>
                    <p className="mt-3 text-base leading-[26px] text-[#4A4E4B] dark:text-[#D1D5D1]">
                        Mulai hitung anggaran dan porsi dapur secara gratis.
                        Tingkatkan hanya saat siap mencetak dan mengunduh
                        dokumen lengkap.
                    </p>
                </div>

                <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
                    {/* Tier 1: Gratis */}
                    <article
                        className={`flex h-full flex-col justify-between gap-6 rounded-2xl border border-[#D5CFC4] bg-white p-6 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-1 hover:border-[#C5A059] hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none dark:border-[#484B47] dark:bg-[#222622] ${
                            pricingReveal.visible
                                ? 'translate-y-0 opacity-100'
                                : 'translate-y-4 opacity-0'
                        }`}
                    >
                        <div className="flex flex-col gap-4">
                            <div>
                                <h3 className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                    Gratis
                                </h3>
                                <p className="mt-1 text-xs text-[#4A4E4B] dark:text-[#B8BEB8]">
                                    Untuk mulai merancang anggaran awal
                                </p>
                            </div>
                            <div className="flex items-baseline gap-1">
                                <span className="font-display text-4xl font-bold text-[#1B1C1A] tabular-nums dark:text-[#F5F2EC]">
                                    Rp 0
                                </span>
                            </div>
                            <ul className="flex flex-col gap-3 border-t border-[#D5CFC4] pt-4 dark:border-[#484B47]">
                                <li className="flex items-start gap-2.5">
                                    <CheckCircle2
                                        className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#0F5132] dark:text-[#B9D2C3]"
                                        aria-hidden="true"
                                    />
                                    <span className="text-sm text-[#1B1C1A] dark:text-[#F5F2EC]">
                                        Kalkulator Anggaran &amp; Dui Menre
                                    </span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <CheckCircle2
                                        className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#0F5132] dark:text-[#B9D2C3]"
                                        aria-hidden="true"
                                    />
                                    <span className="text-sm text-[#1B1C1A] dark:text-[#F5F2EC]">
                                        Kalkulator Porsi Dapur &amp; Katering
                                    </span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <CheckCircle2
                                        className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#0F5132] dark:text-[#B9D2C3]"
                                        aria-hidden="true"
                                    />
                                    <span className="text-sm text-[#1B1C1A] dark:text-[#F5F2EC]">
                                        Pratinjau Rundown Adat &amp; Modern
                                    </span>
                                </li>
                            </ul>
                        </div>
                        <footer>
                            <Link
                                href={primaryDestination}
                                className="inline-flex w-full items-center justify-center rounded-lg border border-[#D5CFC4] bg-white px-4 py-3 text-sm font-semibold text-[#1B1C1A] transition-colors duration-150 hover:bg-[#F5F2EC] dark:border-[#484B47] dark:bg-[#292D29] dark:text-[#F5F2EC] dark:hover:bg-[#323732]"
                            >
                                Mulai Gratis Sekarang
                            </Link>
                        </footer>
                    </article>

                    {/* Tier 2: Paket Komplit (Best Value) */}
                    <article
                        style={{
                            transitionDelay: pricingReveal.visible
                                ? '90ms'
                                : '0ms',
                        }}
                        className={`relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-2xl border-2 border-[#C5A059] bg-white p-6 shadow-md transition-all duration-500 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-1 hover:shadow-xl motion-reduce:transform-none motion-reduce:transition-none dark:bg-[#222622] ${
                            pricingReveal.visible
                                ? 'translate-y-0 opacity-100'
                                : 'translate-y-4 opacity-0'
                        }`}
                    >
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0F5132] via-[#C5A059] to-[#0F5132]"
                        />
                        <img
                            src="/images/logo/favicon.png"
                            alt=""
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-8 -bottom-8 h-36 w-36 object-contain opacity-[0.06] select-none dark:hidden"
                        />
                        <img
                            src="/images/logo/favicon-dark.png"
                            alt=""
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-8 -bottom-8 hidden h-36 w-36 object-contain opacity-[0.07] select-none dark:block"
                        />
                        <div className="relative flex flex-col gap-4">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <h3 className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                        Paket Komplit
                                    </h3>
                                    <p className="mt-1 text-xs text-[#4A4E4B] dark:text-[#B8BEB8]">
                                        Paling hemat untuk calon pengantin
                                    </p>
                                </div>
                                <span className="rounded-full bg-[#FFEFD7] px-3 py-1 text-[11px] font-semibold text-[#412D00] dark:bg-[#3A3325] dark:text-[#F0D9A5]">
                                    Best Value
                                </span>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <span className="font-display text-4xl font-bold text-[#0F5132] tabular-nums dark:text-[#B9D2C3]">
                                    Rp 89.000
                                </span>
                                <span className="text-xs text-[#4A4E4B] dark:text-[#B8BEB8]">
                                    / Sekali Bayar
                                </span>
                            </div>
                            <ul className="flex flex-col gap-3 border-t border-[#D5CFC4] pt-4 dark:border-[#484B47]">
                                <li className="flex items-start gap-2.5">
                                    <CheckCircle2
                                        className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#0F5132] dark:text-[#B9D2C3]"
                                        aria-hidden="true"
                                    />
                                    <span className="text-sm text-[#1B1C1A] dark:text-[#F5F2EC]">
                                        Ekspor PDF Belanja Pasar &amp; Kirim
                                        WhatsApp Panitia
                                    </span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <CheckCircle2
                                        className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#0F5132] dark:text-[#B9D2C3]"
                                        aria-hidden="true"
                                    />
                                    <span className="text-sm text-[#1B1C1A] dark:text-[#F5F2EC]">
                                        Generator Rundown &amp; Teks MC Lengkap
                                        (PDF/Word)
                                    </span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <CheckCircle2
                                        className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#0F5132] dark:text-[#B9D2C3]"
                                        aria-hidden="true"
                                    />
                                    <span className="text-sm text-[#1B1C1A] dark:text-[#F5F2EC]">
                                        Undangan Digital + Undangan Cetak 300
                                        DPI Unlimited Revisi
                                    </span>
                                </li>
                            </ul>
                        </div>
                        <footer className="relative">
                            <Link
                                href={primaryDestination}
                                className="inline-flex w-full items-center justify-center rounded-lg bg-[#0F5132] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#0A3622]"
                            >
                                Pilih Paket Komplit
                            </Link>
                        </footer>
                    </article>

                    {/* Tier 3: Mitra Vendor B2B */}
                    <article
                        style={{
                            transitionDelay: pricingReveal.visible
                                ? '180ms'
                                : '0ms',
                        }}
                        className={`flex h-full flex-col justify-between gap-6 rounded-2xl border border-[#D5CFC4] bg-white p-6 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-1 hover:border-[#C5A059] hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none dark:border-[#484B47] dark:bg-[#222622] ${
                            pricingReveal.visible
                                ? 'translate-y-0 opacity-100'
                                : 'translate-y-4 opacity-0'
                        }`}
                    >
                        <div className="flex flex-col gap-4">
                            <div>
                                <h3 className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                    Mitra Vendor B2B
                                </h3>
                                <p className="mt-1 text-xs text-[#4A4E4B] dark:text-[#B8BEB8]">
                                    Untuk MUA / Indo Botting &amp; Percetakan
                                    Lokal
                                </p>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <span className="font-display text-4xl font-bold text-[#1B1C1A] tabular-nums dark:text-[#F5F2EC]">
                                    Rp 149.000
                                </span>
                                <span className="text-xs text-[#4A4E4B] dark:text-[#B8BEB8]">
                                    / Bulan
                                </span>
                            </div>
                            <ul className="flex flex-col gap-3 border-t border-[#D5CFC4] pt-4 dark:border-[#484B47]">
                                <li className="flex items-start gap-2.5">
                                    <CheckCircle2
                                        className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#0F5132] dark:text-[#B9D2C3]"
                                        aria-hidden="true"
                                    />
                                    <span className="text-sm text-[#1B1C1A] dark:text-[#F5F2EC]">
                                        Kelola hingga 25 proyek klien sekaligus
                                    </span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <CheckCircle2
                                        className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#0F5132] dark:text-[#B9D2C3]"
                                        aria-hidden="true"
                                    />
                                    <span className="text-sm text-[#1B1C1A] dark:text-[#F5F2EC]">
                                        White-label logo percetakan / WO pada
                                        PDF
                                    </span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <CheckCircle2
                                        className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#0F5132] dark:text-[#B9D2C3]"
                                        aria-hidden="true"
                                    />
                                    <span className="text-sm text-[#1B1C1A] dark:text-[#F5F2EC]">
                                        Batch export 2-up A4 siap mesin cetak
                                    </span>
                                </li>
                            </ul>
                        </div>
                        <footer>
                            <Link
                                href="/mitra-vendor"
                                className="inline-flex w-full items-center justify-center rounded-lg border border-[#C5A059] bg-white px-4 py-3 text-sm font-semibold text-[#1B1C1A] transition-colors duration-150 hover:bg-[#FFEFD7] dark:bg-[#292D29] dark:text-[#F0D9A5] dark:hover:bg-[#3A3325]"
                            >
                                Daftar Mitra Vendor
                            </Link>
                        </footer>
                    </article>
                </div>
            </section>
        </PublicLayout>
    );
}
