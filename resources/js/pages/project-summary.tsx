import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Circle,
    Download,
    Pencil,
    Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { dashboard } from '@/routes';

type Project = {
    id: number;
    name: string;
    concept: 'adat' | 'modern' | 'hybrid';
    catering_mode: 'self_cook' | 'catering';
    event_date: string | null;
    venue_name: string | null;
    guest_multiplier: number;
    is_paid: boolean;
};

type Metrics = {
    planned_budget: number;
    realized_budget: number;
    invitation_count: number;
    estimated_portions: number;
    rundown_count: number;
    guest_count: number;
    rsvp_responses: number;
    confirmed_pax: number;
    days_until_event: number | null;
};

type EventItem = {
    id: number;
    name: string;
    date: string | null;
    start_time: string | null;
    end_time: string | null;
    venue: string | null;
};

type ChecklistItem = {
    label: string;
    complete: boolean;
    href: string | null;
};

type Props = {
    project: Project;
    metrics: Metrics;
    events: EventItem[];
    checklist: ChecklistItem[];
    canEdit: boolean;
    canManageMembers: boolean;
    canUsePaidFeatures: boolean;
    urls: {
        onboarding: string;
        budget: string;
        rundown: string;
        invitations?: string;
        guests: string;
        committee: string;
        access: string;
        checkout: string;
        marketPdf: string;
    };
};

const currency = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const dateFormat = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

function displayDate(value: string | null): string {
    if (!value) {
        return 'Tanggal belum ditentukan';
    }

    return dateFormat.format(new Date(`${value}T00:00:00`));
}

function conceptLabel(concept: Project['concept']): string {
    const labels: Record<Project['concept'], string> = {
        adat: 'Adat',
        modern: 'Modern / Nasional',
        hybrid: 'Hybrid',
    };

    return labels[concept];
}

export default function ProjectSummary({
    project,
    metrics,
    events,
    checklist,
    canEdit,
    canManageMembers,
    canUsePaidFeatures,
    urls,
}: Props) {
    const completedItems = checklist.filter((item) => item.complete).length;

    return (
        <>
            <Head title={`Ringkasan acara ${project.name}`} />
            <main className="workspace-page min-w-0 flex-1 bg-[#FAF8F5] p-4 text-[#1B1C1A] sm:p-6 lg:p-8 dark:bg-background dark:text-foreground">
                <PageHeader
                    eyebrow={
                        <Button
                            variant="link"
                            className="h-auto p-0 text-[#0F5132] dark:text-[#D5E6DA]"
                            asChild
                        >
                            <Link href={dashboard()}>
                                <ArrowLeft
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                <span>Semua acara</span>
                            </Link>
                        </Button>
                    }
                    title="Ringkasan persiapan"
                    subtitle={
                        <p className="text-base font-semibold text-[#1B1C1A] dark:text-foreground">
                            {project.name || 'Acara tanpa nama'}
                            <span className="mx-2 font-normal text-[#737874]">
                                &bull;
                            </span>
                            <span className="text-sm font-normal text-[#4A4E4B] dark:text-muted-foreground">
                                {conceptLabel(project.concept)} ·{' '}
                                {displayDate(project.event_date)}
                                {project.venue_name
                                    ? ` · ${project.venue_name}`
                                    : ''}
                            </span>
                        </p>
                    }
                    actions={
                        <>
                            {metrics.days_until_event !== null &&
                                metrics.days_until_event >= 0 && (
                                    <Badge
                                        variant="gold"
                                        className="px-3.5 py-1.5 text-sm font-semibold"
                                    >
                                        <CalendarDays
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            {metrics.days_until_event === 0
                                                ? 'Hari acara'
                                                : `${metrics.days_until_event} hari menuju acara`}
                                        </span>
                                    </Badge>
                                )}
                            {canManageMembers && (
                                <Button variant="goldOutline" asChild>
                                    <Link href={urls.onboarding}>
                                        <Pencil
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                        <span>Ubah detail</span>
                                    </Link>
                                </Button>
                            )}
                            {project.catering_mode === 'self_cook' &&
                                canUsePaidFeatures && (
                                    <Button variant="emerald" asChild>
                                        <a href={urls.marketPdf}>
                                            <Download
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            <span>PDF Belanja</span>
                                        </a>
                                    </Button>
                                )}
                            {canManageMembers && !project.is_paid && (
                                <Button variant="emerald" asChild>
                                    <Link href={urls.checkout}>
                                        <Sparkles
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        <span>Aktifkan Paket Komplit</span>
                                    </Link>
                                </Button>
                            )}
                        </>
                    }
                />

                {!canUsePaidFeatures && (
                    <p className="mt-5 rounded-xl border border-[#C5A059] bg-[#FFEFD7] p-4 text-sm leading-6 text-[#412D00] dark:bg-[#3A3325] dark:text-[#F0D9A5]">
                        Pratinjau tetap tersedia. Naskah MC, RSVP publik, dan
                        undangan cetak akan aktif setelah Paket Komplit
                        diverifikasi.
                    </p>
                )}

                <section
                    aria-label="Indikator persiapan acara"
                    className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
                >
                    <StatCard
                        label="Anggaran direncanakan"
                        value={currency.format(metrics.planned_budget)}
                        hint={`${currency.format(metrics.realized_budget)} sudah tercatat sebagai realisasi`}
                        tone="emerald"
                    />
                    <StatCard
                        label="Target konsumsi"
                        value={`${metrics.estimated_portions.toLocaleString('id-ID')} porsi`}
                        hint={`Dari ${metrics.invitation_count.toLocaleString('id-ID')} undangan, faktor ${project.guest_multiplier.toLocaleString('id-ID')}×`}
                        tone="neutral"
                    />
                    <StatCard
                        label="Rundown tersimpan"
                        value={`${metrics.rundown_count.toLocaleString('id-ID')} sesi`}
                        hint="Jumlah sesi yang sudah disusun"
                        tone="maroon"
                    />
                    <StatCard
                        label="Respons RSVP"
                        value={`${metrics.rsvp_responses.toLocaleString('id-ID')} respons`}
                        hint={`${metrics.confirmed_pax.toLocaleString('id-ID')} tamu menyatakan hadir`}
                        tone="gold"
                        highlight
                    />
                </section>

                <div className="mt-6 grid min-w-0 gap-5 xl:grid-cols-[1.15fr_0.85fr]">
                    <Card
                        variant="gold"
                        aria-labelledby="checklist-title"
                        className="min-w-0 gap-0 py-0"
                    >
                        <CardHeader className="flex-row flex-wrap items-end justify-between gap-3 border-b border-[#D5CFC4] px-5 py-5 sm:px-6 dark:border-border">
                            <div>
                                <CardTitle
                                    id="checklist-title"
                                    className="font-display text-xl text-[#1B1C1A] dark:text-foreground"
                                >
                                    Daftar persiapan
                                </CardTitle>
                                <CardDescription className="mt-1 text-[#4A4E4B] dark:text-muted-foreground">
                                    Status dihitung dari data acara yang sudah
                                    tersimpan.
                                </CardDescription>
                            </div>
                            <Badge variant="emerald">
                                {completedItems} dari {checklist.length} bagian
                                terisi
                            </Badge>
                        </CardHeader>
                        <CardContent className="px-5 py-2 sm:px-6">
                            {checklist.length === 0 ? (
                                <p className="my-4 rounded-lg bg-[#F5F2EC] p-4 text-sm text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                                    Belum ada item persiapan. Lengkapi detail
                                    acara untuk memulai.
                                </p>
                            ) : (
                                <ul className="divide-y divide-[#D5CFC4] dark:divide-border">
                                    {checklist.map((item) => (
                                        <li
                                            key={item.label}
                                            className="flex items-center justify-between gap-3 py-3.5"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                {item.complete ? (
                                                    <CheckCircle2
                                                        className="size-5 shrink-0 text-[#0F5132] dark:text-[#B9D2C3]"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <Circle
                                                        className="size-5 shrink-0 text-[#737874] dark:text-[#A4AAA5]"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                <span className="text-sm font-medium break-words text-[#1B1C1A] dark:text-foreground">
                                                    {item.label}
                                                </span>
                                                <Badge
                                                    variant={
                                                        item.complete
                                                            ? 'emerald'
                                                            : 'muted'
                                                    }
                                                    className="hidden sm:inline-flex"
                                                >
                                                    {item.complete
                                                        ? 'Selesai'
                                                        : 'Belum'}
                                                </Badge>
                                            </div>
                                            {item.href &&
                                            (item.complete ||
                                                canEdit ||
                                                item.label ===
                                                    'Daftar tamu dan RSVP') ? (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-[#0F5132] hover:bg-[#E6F0EB] dark:text-[#D5E6DA] dark:hover:bg-[#25372C]"
                                                    asChild
                                                >
                                                    <Link href={item.href}>
                                                        {item.complete
                                                            ? 'Periksa'
                                                            : 'Lengkapi'}
                                                    </Link>
                                                </Button>
                                            ) : (
                                                <span className="inline-flex min-h-9 shrink-0 items-center px-3 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                                    {item.complete
                                                        ? 'Tersimpan'
                                                        : 'Belum dimulai'}
                                                </span>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>

                    <Card
                        aria-labelledby="events-title"
                        className="min-w-0 gap-0 py-0"
                    >
                        <CardHeader className="border-b border-[#D5CFC4] px-5 py-5 sm:px-6 dark:border-border">
                            <CardTitle
                                id="events-title"
                                className="font-display text-xl text-[#1B1C1A] dark:text-foreground"
                            >
                                Jadwal acara
                            </CardTitle>
                            <CardDescription className="mt-1 text-[#4A4E4B] dark:text-muted-foreground">
                                Sesi dan waktu yang dicatat pada pengaturan
                                acara.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-5 py-5 sm:px-6">
                            {events.length === 0 ? (
                                <div className="rounded-lg bg-[#F5F2EC] p-4 dark:bg-muted">
                                    <p className="text-sm font-semibold text-[#1B1C1A] dark:text-foreground">
                                        Jadwal sesi belum tersedia
                                    </p>
                                    <p className="mt-1 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                                        Tambahkan tanggal dan waktu sesi agar
                                        panitia melihat susunan acara yang sama.
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="mt-3"
                                        asChild
                                    >
                                        <Link href={urls.onboarding}>
                                            Atur jadwal
                                        </Link>
                                    </Button>
                                </div>
                            ) : (
                                <ol className="space-y-3">
                                    {events.map((event) => (
                                        <li
                                            key={event.id}
                                            className="rounded-lg border border-[#D5CFC4] bg-[#F5F2EC] p-4 dark:border-border dark:bg-muted"
                                        >
                                            <p className="font-semibold text-[#0F5132] dark:text-[#D5E6DA]">
                                                {event.name}
                                            </p>
                                            <p className="mt-1 text-sm text-[#1B1C1A] dark:text-foreground">
                                                {displayDate(event.date)}
                                                {event.start_time
                                                    ? ` · ${event.start_time}`
                                                    : ''}
                                                {event.end_time
                                                    ? `–${event.end_time}`
                                                    : ''}
                                            </p>
                                            {event.venue && (
                                                <p className="mt-1 text-xs break-words text-[#4A4E4B] dark:text-muted-foreground">
                                                    {event.venue}
                                                </p>
                                            )}
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card
                    variant="soft"
                    aria-labelledby="rsvp-title"
                    className="mt-5 py-5"
                >
                    <CardContent className="flex flex-col gap-4 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <div>
                            <h2
                                id="rsvp-title"
                                className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                            >
                                Kehadiran tamu
                            </h2>
                            <p className="mt-1 max-w-2xl text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                                Respons yang masuk akan dirangkum di sini dan
                                dapat dipakai untuk meninjau kembali kebutuhan
                                konsumsi.
                            </p>
                        </div>
                        <div className="flex shrink-0 flex-wrap items-center gap-3">
                            <Badge variant="maroon">
                                {metrics.guest_count.toLocaleString('id-ID')}{' '}
                                tamu tercatat
                            </Badge>
                            {urls.invitations && (
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={urls.invitations}>
                                        Generator Undangan
                                    </Link>
                                </Button>
                            )}
                            <Button variant="goldOutline" size="sm" asChild>
                                <Link href={urls.guests}>Kelola tamu</Link>
                            </Button>
                        </div>
                    </CardContent>
                    {metrics.guest_count === 0 && (
                        <CardContent className="px-5 sm:px-6">
                            <p className="rounded-lg border border-[#D5CFC4] bg-white p-4 text-sm text-[#4A4E4B] dark:border-border dark:bg-card dark:text-muted-foreground">
                                Belum ada daftar tamu. Respons RSVP akan muncul
                                setelah tamu dicatat atau mengisi undangan
                                digital.
                            </p>
                        </CardContent>
                    )}
                </Card>
            </main>
        </>
    );
}
