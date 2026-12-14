import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    CheckCircle2,
    ChevronDown,
    Copy,
    Download,
    ExternalLink,
    FileText,
    MapPin,
    Printer,
    QrCode,
    Save,
    Scissors,
    Smartphone,
    Sparkles,
    Users,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

type ThemeId =
    | 'lipak-sabbe-zamrud'
    | 'lontara-marun'
    | 'modern-minimalis'
    | 'emerald-editorial';

type ThemeCategory = 'adat' | 'modern';
type OutputMode = 'print' | 'digital';
type PaperLayout = 'a4-2up' | 'a5';

type ProjectData = {
    id: number;
    slug: string;
    name: string;
    groom_full_name: string;
    groom_nickname: string;
    groom_parents: string;
    bride_full_name: string;
    bride_nickname: string;
    bride_parents: string;
    co_hosts: string;
    event_date: string | null;
    venue_name: string;
    venue_address: string;
    maps_url: string;
    concept: 'adat' | 'modern' | 'hybrid';
    cultural_preset: string | null;
    invitation_theme: ThemeId;
    is_paid: boolean;
};

type EventItem = {
    id: number;
    name: string;
    date: string | null;
    start_time: string | null;
    end_time: string | null;
};

type GuestItem = {
    id: number;
    name: string;
    invite_url: string | null;
};

type Props = {
    project: ProjectData;
    events: EventItem[];
    guests: GuestItem[];
    canEdit: boolean;
    canUsePaidFeatures: boolean;
    canManageMembers: boolean;
    urls: {
        summary: string;
        guests: string;
        checkout: string;
        update: string;
        pdf: string;
        publicInvitation: string | null;
    };
    status: string | null;
};

type ThemeDefinition = {
    id: ThemeId;
    category: ThemeCategory;
    name: string;
    subtitle: string;
    eyebrow: string;
    silkWatermark: boolean;
    sansHeading: boolean;
    outerBorder: string;
    innerBorder: string;
    cardBg: string;
    titleColor: string;
    accentColor: string;
    swatchBg: string;
    swatchBorder: string;
    swatchTitle: string;
};

const THEMES: ThemeDefinition[] = [
    {
        id: 'lipak-sabbe-zamrud',
        category: 'adat',
        name: 'Lipak Sabbe Zamrud',
        subtitle: 'Sutera Emas',
        eyebrow: 'Walimatul Ursy',
        silkWatermark: true,
        sansHeading: false,
        outerBorder: 'border-[#C5A059]',
        innerBorder: 'border-[#0F5132]/45',
        cardBg: 'bg-[#FAF8F5]',
        titleColor: 'text-[#0F5132]',
        accentColor: 'text-[#775A19]',
        swatchBg: 'bg-[#FAF8F5]',
        swatchBorder: 'border-[#C5A059]',
        swatchTitle: 'text-[#0F5132]',
    },
    {
        id: 'lontara-marun',
        category: 'adat',
        name: 'Lontara Marun',
        subtitle: 'Marun Klasik',
        eyebrow: 'Walimatul Ursy',
        silkWatermark: true,
        sansHeading: false,
        outerBorder: 'border-[#7A1C24]',
        innerBorder: 'border-[#C5A059]/70',
        cardBg: 'bg-[#FAF8F5]',
        titleColor: 'text-[#7A1C24]',
        accentColor: 'text-[#0F5132]',
        swatchBg: 'bg-[#FFF5F5]',
        swatchBorder: 'border-[#7A1C24]/45',
        swatchTitle: 'text-[#7A1C24]',
    },
    {
        id: 'modern-minimalis',
        category: 'modern',
        name: 'Modern Minimalis',
        subtitle: 'Monokrom Bersih',
        eyebrow: 'Undangan Pernikahan',
        silkWatermark: false,
        sansHeading: true,
        outerBorder: 'border-[#1B1C1A]',
        innerBorder: 'border-[#D5CFC4]',
        cardBg: 'bg-white',
        titleColor: 'text-[#1B1C1A]',
        accentColor: 'text-[#4A4E4B]',
        swatchBg: 'bg-white',
        swatchBorder: 'border-[#1B1C1A]/40',
        swatchTitle: 'text-[#1B1C1A]',
    },
    {
        id: 'emerald-editorial',
        category: 'modern',
        name: 'Emerald Editorial',
        subtitle: 'Tipografi Hangat',
        eyebrow: 'Undangan Pernikahan',
        silkWatermark: false,
        sansHeading: false,
        outerBorder: 'border-[#0F5132]',
        innerBorder: 'border-[#D5CFC4]',
        cardBg: 'bg-[#FAF8F5]',
        titleColor: 'text-[#0F5132]',
        accentColor: 'text-[#775A19]',
        swatchBg: 'bg-[#E6F0EB]/60',
        swatchBorder: 'border-[#0F5132]/45',
        swatchTitle: 'text-[#0F5132]',
    },
];

const fullDateFormat = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

function formatEventDate(value: string | null): string {
    return value
        ? fullDateFormat.format(new Date(`${value}T00:00:00`))
        : 'Tanggal acara belum ditentukan';
}

function SampleQrBlock({ label }: { label: string }) {
    return (
        <div className="flex flex-col items-center gap-1">
            <div
                className="rounded border border-[#D5CFC4] bg-white p-1 text-[#1B1C1A]"
                aria-label={label}
            >
                <QrCode className="size-9" aria-hidden="true" />
            </div>
            <span className="text-[10px] font-medium text-[#4A4E4B]">
                {label}
            </span>
        </div>
    );
}

function PrintInvitationCard({
    theme,
    project,
    events,
    guestName,
    coHosts,
    mapsUrl,
    compact = false,
}: {
    theme: ThemeDefinition;
    project: ProjectData;
    events: EventItem[];
    guestName: string | null;
    coHosts: string;
    mapsUrl: string;
    compact?: boolean;
}) {
    const primarySchedule = events[0];
    const timeSummary = primarySchedule?.start_time
        ? `Pukul ${primarySchedule.start_time}${primarySchedule.end_time ? ` – ${primarySchedule.end_time}` : ' WITA – Selesai'}`
        : 'Waktu menyesuaikan susunan acara';

    return (
        <article
            className={cn(
                'relative flex flex-col justify-between gap-4 border-2 p-4 text-[#1B1C1A]',
                theme.outerBorder,
                theme.cardBg,
                theme.silkWatermark && 'lipak-sabbe-bg',
            )}
        >
            <div
                className={cn(
                    'flex flex-1 flex-col items-center justify-between gap-3 border bg-white/95 text-center',
                    theme.innerBorder,
                    compact ? 'p-4' : 'p-6',
                )}
            >
                <span
                    className={cn(
                        'text-[11px] font-semibold tracking-[0.18em] uppercase',
                        theme.accentColor,
                    )}
                >
                    {theme.eyebrow}
                </span>

                <p className="max-w-xs text-xs leading-relaxed text-[#4A4E4B]">
                    Dengan memohon rahmat dan ridho Allah SWT, kami mengundang
                    Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:
                </p>

                {guestName && (
                    <div className="w-full rounded border border-[#D5CFC4] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1B1C1A]">
                        Kepada Yth. {guestName}
                    </div>
                )}

                <div className="flex flex-col gap-0.5 py-1">
                    <h2
                        className={cn(
                            'text-xl leading-tight font-semibold sm:text-2xl',
                            theme.sansHeading ? 'font-sans' : 'font-display',
                            theme.titleColor,
                        )}
                    >
                        {project.bride_full_name || project.bride_nickname}
                    </h2>
                    <span className="text-[11px] text-[#4A4E4B]">
                        Putri dari {project.bride_parents}
                    </span>
                    <span
                        className={cn(
                            'my-0.5 font-display text-base italic',
                            theme.accentColor,
                        )}
                    >
                        &amp;
                    </span>
                    <h2
                        className={cn(
                            'text-xl leading-tight font-semibold sm:text-2xl',
                            theme.sansHeading ? 'font-sans' : 'font-display',
                            theme.titleColor,
                        )}
                    >
                        {project.groom_full_name || project.groom_nickname}
                    </h2>
                    <span className="text-[11px] text-[#4A4E4B]">
                        Putra dari {project.groom_parents}
                    </span>
                </div>

                <div className="h-px w-16 bg-[#C5A059]" />

                <div className="flex w-full flex-col gap-1 rounded border border-[#D5CFC4]/70 bg-[#FAF8F5]/75 px-3 py-2.5">
                    <p className="text-xs font-semibold text-[#1B1C1A]">
                        {formatEventDate(project.event_date)}
                    </p>
                    <p className="text-xs text-[#4A4E4B]">{timeSummary}</p>
                    {project.venue_name && (
                        <p className="text-xs font-semibold text-[#1B1C1A]">
                            {project.venue_name}
                        </p>
                    )}
                    {project.venue_address && (
                        <p className="text-[11px] leading-snug text-[#4A4E4B]">
                            {project.venue_address}
                        </p>
                    )}
                </div>

                <div className="flex w-full items-end justify-between gap-3 border-t border-[#D5CFC4] pt-3 text-left">
                    <div className="min-w-0 flex-1">
                        <span className="block text-[10px] font-semibold tracking-wider text-[#7A1C24] uppercase">
                            Turut Mengundang
                        </span>
                        <p className="mt-0.5 text-[11px] leading-tight whitespace-pre-line text-[#4A4E4B]">
                            {coHosts.trim() !== ''
                                ? coHosts
                                : 'Keluarga Besar Kedua Mempelai'}
                        </p>
                    </div>
                    <div className="flex shrink-0 items-end gap-2">
                        {mapsUrl.trim() !== '' && (
                            <SampleQrBlock label="Lokasi" />
                        )}
                        <SampleQrBlock label="RSVP Web" />
                    </div>
                </div>
            </div>
        </article>
    );
}

export default function ProjectInvitations({
    project,
    events,
    guests,
    canEdit,
    canUsePaidFeatures,
    canManageMembers,
    urls,
    status,
}: Props) {
    const initialTheme =
        THEMES.find((t) => t.id === project.invitation_theme) ?? THEMES[0];

    const [outputMode, setOutputMode] = useState<OutputMode>('print');
    const [categoryTab, setCategoryTab] = useState<ThemeCategory>(
        initialTheme.category,
    );
    const [paperLayout, setPaperLayout] = useState<PaperLayout>('a4-2up');
    const [selectedGuestId, setSelectedGuestId] = useState<string>('general');
    const [coHostsOpen, setCoHostsOpen] = useState(true);
    const [mapsOpen, setMapsOpen] = useState(false);
    const [copiedLink, setCopiedLink] = useState(false);

    const form = useForm({
        invitation_theme: initialTheme.id as ThemeId,
        co_hosts: project.co_hosts ?? '',
        maps_url: project.maps_url ?? '',
    });

    const activeTheme =
        THEMES.find((t) => t.id === form.data.invitation_theme) ?? THEMES[0];
    const visibleThemes = THEMES.filter((t) => t.category === categoryTab);

    const selectedGuest =
        selectedGuestId === 'general'
            ? null
            : (guests.find((g) => String(g.id) === selectedGuestId) ?? null);

    const pdfFormat = paperLayout === 'a4-2up' ? 'A4' : 'A5';
    const pdfParams = new URLSearchParams({
        format: pdfFormat,
        theme: form.data.invitation_theme,
        orientation: paperLayout === 'a4-2up' ? 'landscape' : 'portrait',
    });
    if (selectedGuest) {
        pdfParams.set('guest_id', String(selectedGuest.id));
    }
    const pdfDownloadUrl = `${urls.pdf}?${pdfParams.toString()}`;

    const digitalUrl =
        selectedGuest?.invite_url ?? urls.publicInvitation ?? null;

    function handleCategoryChange(nextCategory: string) {
        const cat = nextCategory as ThemeCategory;
        setCategoryTab(cat);
        const currentMatchesCategory =
            activeTheme.category === cat ? activeTheme : null;
        if (!currentMatchesCategory) {
            const firstInCategory = THEMES.find((t) => t.category === cat);
            if (firstInCategory) {
                form.setData('invitation_theme', firstInCategory.id);
            }
        }
    }

    function handleSaveSettings(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.patch(urls.update, {
            preserveScroll: true,
        });
    }

    async function handleCopyDigitalUrl() {
        if (!digitalUrl || !navigator.clipboard) {
            return;
        }
        try {
            await navigator.clipboard.writeText(digitalUrl);
            setCopiedLink(true);
            window.setTimeout(() => setCopiedLink(false), 2000);
        } catch {
            // Clipboard access denied; link remains visible for manual copy.
        }
    }

    return (
        <>
            <Head title={`Generator Undangan - ${project.name}`} />
            <main className="workspace-page min-w-0 flex-1 bg-[#FAF8F5] p-4 text-[#1B1C1A] sm:p-6 lg:p-8 dark:bg-background dark:text-foreground">
                <PageHeader
                    eyebrow={
                        <Button
                            variant="link"
                            className="h-auto p-0 text-[#0F5132] dark:text-[#D5E6DA]"
                            asChild
                        >
                            <Link href={urls.summary}>
                                <ArrowLeft
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                <span>Kembali ke ringkasan</span>
                            </Link>
                        </Button>
                    }
                    title="Generator Undangan Cetak & Digital"
                    subtitle={`Sesuaikan template undangan, tata letak kertas A4 2-up atau A5, dan tautan undangan digital untuk ${project.name}.`}
                    actions={
                        <>
                            <Badge
                                variant="emerald"
                                className="px-3 py-1 text-xs font-semibold"
                            >
                                <CheckCircle2
                                    className="size-3.5"
                                    aria-hidden="true"
                                />
                                <span>Siap Cetak 300 DPI</span>
                            </Badge>
                            <Button variant="goldOutline" asChild>
                                <Link href={urls.guests}>
                                    <Users
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    <span>Kelola Daftar Tamu</span>
                                </Link>
                            </Button>
                        </>
                    }
                />

                {status && (
                    <Alert
                        role="status"
                        className="mt-5 border-[#0F5132] bg-[#E6F0EB] text-[#0F5132] dark:border-[#759882] dark:bg-[#25372C] dark:text-[#D5E6DA]"
                    >
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                        <AlertDescription className="font-medium">
                            {status}
                        </AlertDescription>
                    </Alert>
                )}

                {!canUsePaidFeatures && (
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C5A059] bg-[#FFEFD7] p-4 text-sm text-[#412D00] dark:bg-[#3A3325] dark:text-[#F0D9A5]">
                        <p className="leading-6">
                            Anda dapat mencoba semua template dan pratinjau
                            secara langsung. Unduh PDF 300 DPI dan tautan
                            undangan digital publik aktif pada{' '}
                            <strong>Paket Komplit</strong>.
                        </p>
                        {canManageMembers && (
                            <Button variant="emerald" size="sm" asChild>
                                <Link href={urls.checkout}>
                                    <Sparkles
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    <span>Aktifkan Paket Komplit</span>
                                </Link>
                            </Button>
                        )}
                    </div>
                )}

                <div className="mt-6 grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12">
                    <aside className="min-w-0 lg:col-span-4">
                        <Card className="min-w-0 gap-0 py-0">
                            <CardHeader className="border-b border-[#E8E2D7] px-5 py-4 dark:border-border">
                                <CardTitle className="font-display text-xl text-[#1B1C1A] dark:text-foreground">
                                    Pengaturan Undangan
                                </CardTitle>
                                <CardDescription>
                                    Pilih format, desain, serta data cepat untuk
                                    pratinjau langsung.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-5">
                                <form
                                    onSubmit={handleSaveSettings}
                                    className="flex flex-col gap-6"
                                >
                                    <div className="flex flex-col gap-2">
                                        <Label className="text-xs font-semibold tracking-wider text-[#4A4E4B] uppercase dark:text-muted-foreground">
                                            Format Output Undangan
                                        </Label>
                                        <Tabs
                                            value={outputMode}
                                            onValueChange={(value) =>
                                                setOutputMode(
                                                    value as OutputMode,
                                                )
                                            }
                                        >
                                            <TabsList className="grid w-full grid-cols-2">
                                                <TabsTrigger
                                                    value="print"
                                                    className="justify-center gap-1.5"
                                                >
                                                    <Printer
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                    <span>Versi Cetak</span>
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="digital"
                                                    className="justify-center gap-1.5"
                                                >
                                                    <Smartphone
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                    <span>Versi Digital</span>
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <Label
                                            htmlFor="target-guest-select"
                                            className="text-xs font-semibold tracking-wider text-[#4A4E4B] uppercase dark:text-muted-foreground"
                                        >
                                            Tamu Tujuan (Personalisasi)
                                        </Label>
                                        <Select
                                            value={selectedGuestId}
                                            onValueChange={setSelectedGuestId}
                                        >
                                            <SelectTrigger
                                                id="target-guest-select"
                                                size="lg"
                                                className="w-full"
                                            >
                                                <SelectValue placeholder="Pilih tamu atau undangan umum" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="general">
                                                    Undangan Umum (Tanpa Nama
                                                    Tamu)
                                                </SelectItem>
                                                {guests.map((guest) => (
                                                    <SelectItem
                                                        key={guest.id}
                                                        value={String(guest.id)}
                                                    >
                                                        {guest.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <p className="text-xs text-[#4A4E4B] dark:text-muted-foreground">
                                            {guests.length === 0
                                                ? 'Belum ada daftar tamu. Tambahkan di menu Buku Tamu untuk QR RSVP personal.'
                                                : `Tersedia ${guests.length} tamu terdaftar untuk personalisasi nama & QR RSVP.`}
                                        </p>
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        <Label className="text-xs font-semibold tracking-wider text-[#4A4E4B] uppercase dark:text-muted-foreground">
                                            Kategori Template
                                        </Label>
                                        <Tabs
                                            value={categoryTab}
                                            onValueChange={handleCategoryChange}
                                        >
                                            <TabsList className="grid w-full grid-cols-2">
                                                <TabsTrigger
                                                    value="adat"
                                                    className="justify-center text-xs"
                                                >
                                                    Adat Bugis
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="modern"
                                                    className="justify-center text-xs"
                                                >
                                                    Modern Minimalis
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>

                                        <div className="grid grid-cols-2 gap-2.5 pt-1">
                                            {visibleThemes.map((theme) => {
                                                const selected =
                                                    form.data
                                                        .invitation_theme ===
                                                    theme.id;
                                                return (
                                                    <button
                                                        key={theme.id}
                                                        type="button"
                                                        aria-pressed={selected}
                                                        onClick={() =>
                                                            form.setData(
                                                                'invitation_theme',
                                                                theme.id,
                                                            )
                                                        }
                                                        className={cn(
                                                            'flex flex-col gap-1.5 rounded-lg border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:focus-visible:outline-[#C5A059]',
                                                            selected
                                                                ? 'border-2 border-[#0F5132] bg-[#E6F0EB]/40 dark:border-[#C5A059] dark:bg-[#25372C]/60'
                                                                : 'border-[#D5CFC4] bg-white hover:border-[#C5A059] dark:border-border dark:bg-card',
                                                        )}
                                                    >
                                                        <div
                                                            className={cn(
                                                                'flex h-20 w-full flex-col items-center justify-center rounded border p-2 text-center',
                                                                theme.swatchBg,
                                                                theme.swatchBorder,
                                                                theme.silkWatermark &&
                                                                    'lipak-sabbe-bg',
                                                            )}
                                                        >
                                                            <span
                                                                className={cn(
                                                                    'text-xs font-semibold',
                                                                    theme.sansHeading
                                                                        ? 'font-sans'
                                                                        : 'font-display',
                                                                    theme.swatchTitle,
                                                                )}
                                                            >
                                                                {project.bride_nickname ||
                                                                    'Mempelai'}{' '}
                                                                &amp;{' '}
                                                                {project.groom_nickname ||
                                                                    'Pasangan'}
                                                            </span>
                                                            <span className="mt-0.5 text-[10px] text-[#4A4E4B]">
                                                                {theme.subtitle}
                                                            </span>
                                                        </div>
                                                        <span className="text-xs font-semibold text-[#1B1C1A] dark:text-foreground">
                                                            {theme.name}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {outputMode === 'print' && (
                                        <fieldset className="flex flex-col gap-2.5">
                                            <legend className="mb-1 text-xs font-semibold tracking-wider text-[#4A4E4B] uppercase dark:text-muted-foreground">
                                                Tata Letak Kertas Cetak
                                            </legend>
                                            <label
                                                className={cn(
                                                    'flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors',
                                                    paperLayout === 'a5'
                                                        ? 'border-2 border-[#0F5132] bg-[#E6F0EB]/35 dark:border-[#C5A059] dark:bg-[#25372C]/50'
                                                        : 'border-[#D5CFC4] hover:border-[#C5A059] dark:border-border',
                                                )}
                                            >
                                                <input
                                                    type="radio"
                                                    name="paper_layout"
                                                    value="a5"
                                                    checked={
                                                        paperLayout === 'a5'
                                                    }
                                                    onChange={() =>
                                                        setPaperLayout('a5')
                                                    }
                                                    className="mt-1 size-4 accent-[#0F5132]"
                                                />
                                                <span className="block">
                                                    <span className="block text-sm font-semibold text-[#1B1C1A] dark:text-foreground">
                                                        Single Card (A5)
                                                    </span>
                                                    <span className="block text-xs text-[#4A4E4B] dark:text-muted-foreground">
                                                        1 undangan per lembar A5
                                                        standar (148 × 210 mm).
                                                    </span>
                                                </span>
                                            </label>
                                            <label
                                                className={cn(
                                                    'flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors',
                                                    paperLayout === 'a4-2up'
                                                        ? 'border-2 border-[#0F5132] bg-[#E6F0EB]/35 dark:border-[#C5A059] dark:bg-[#25372C]/50'
                                                        : 'border-[#D5CFC4] hover:border-[#C5A059] dark:border-border',
                                                )}
                                            >
                                                <input
                                                    type="radio"
                                                    name="paper_layout"
                                                    value="a4-2up"
                                                    checked={
                                                        paperLayout === 'a4-2up'
                                                    }
                                                    onChange={() =>
                                                        setPaperLayout('a4-2up')
                                                    }
                                                    className="mt-1 size-4 accent-[#0F5132]"
                                                />
                                                <span className="block">
                                                    <span className="block text-sm font-semibold text-[#0F5132] dark:text-[#D5E6DA]">
                                                        Hemat Kertas: 2-Up dalam
                                                        1 Lembar A4
                                                    </span>
                                                    <span className="block text-xs text-[#4A4E4B] dark:text-muted-foreground">
                                                        Dengan garis potong
                                                        (crop marks) siap cetak.
                                                    </span>
                                                </span>
                                            </label>
                                        </fieldset>
                                    )}

                                    <div className="divide-y divide-[#E8E2D7] rounded-lg border border-[#D5CFC4] dark:divide-border dark:border-border">
                                        <Collapsible
                                            open={coHostsOpen}
                                            onOpenChange={setCoHostsOpen}
                                        >
                                            <CollapsibleTrigger
                                                type="button"
                                                className="flex w-full items-center justify-between p-3.5 text-left text-sm font-semibold text-[#1B1C1A] hover:bg-[#FAF8F5] dark:text-foreground dark:hover:bg-muted/40"
                                            >
                                                <span>
                                                    Daftar Turut Mengundang
                                                </span>
                                                <ChevronDown
                                                    className={cn(
                                                        'size-4 text-[#4A4E4B] transition-transform',
                                                        coHostsOpen &&
                                                            'rotate-180',
                                                    )}
                                                    aria-hidden="true"
                                                />
                                            </CollapsibleTrigger>
                                            <CollapsibleContent className="px-3.5 pb-3.5">
                                                <Label
                                                    htmlFor="generator-co-hosts"
                                                    className="sr-only"
                                                >
                                                    Daftar Turut Mengundang
                                                </Label>
                                                <Textarea
                                                    id="generator-co-hosts"
                                                    rows={3}
                                                    disabled={!canEdit}
                                                    placeholder="Contoh: H. Andi Mappanyukki (Paman)&#10;Keluarga Besar Bone & Gowa"
                                                    value={form.data.co_hosts}
                                                    onChange={(e) =>
                                                        form.setData(
                                                            'co_hosts',
                                                            e.target.value,
                                                        )
                                                    }
                                                    aria-invalid={Boolean(
                                                        form.errors.co_hosts,
                                                    )}
                                                />
                                                {form.errors.co_hosts && (
                                                    <p
                                                        className="mt-1 text-xs font-medium text-[#7A1C24] dark:text-[#F2C6C8]"
                                                        role="alert"
                                                    >
                                                        {form.errors.co_hosts}
                                                    </p>
                                                )}
                                            </CollapsibleContent>
                                        </Collapsible>

                                        <Collapsible
                                            open={mapsOpen}
                                            onOpenChange={setMapsOpen}
                                        >
                                            <CollapsibleTrigger
                                                type="button"
                                                className="flex w-full items-center justify-between p-3.5 text-left text-sm font-semibold text-[#1B1C1A] hover:bg-[#FAF8F5] dark:text-foreground dark:hover:bg-muted/40"
                                            >
                                                <span>
                                                    Tautan Google Maps (QR Code)
                                                </span>
                                                <ChevronDown
                                                    className={cn(
                                                        'size-4 text-[#4A4E4B] transition-transform',
                                                        mapsOpen &&
                                                            'rotate-180',
                                                    )}
                                                    aria-hidden="true"
                                                />
                                            </CollapsibleTrigger>
                                            <CollapsibleContent className="px-3.5 pb-3.5">
                                                <Label
                                                    htmlFor="generator-maps-url"
                                                    className="sr-only"
                                                >
                                                    Tautan Google Maps
                                                </Label>
                                                <Input
                                                    id="generator-maps-url"
                                                    type="url"
                                                    disabled={!canEdit}
                                                    placeholder="https://maps.app.goo.gl/..."
                                                    value={form.data.maps_url}
                                                    onChange={(e) =>
                                                        form.setData(
                                                            'maps_url',
                                                            e.target.value,
                                                        )
                                                    }
                                                    aria-invalid={Boolean(
                                                        form.errors.maps_url,
                                                    )}
                                                />
                                                {form.errors.maps_url && (
                                                    <p
                                                        className="mt-1 text-xs font-medium text-[#7A1C24] dark:text-[#F2C6C8]"
                                                        role="alert"
                                                    >
                                                        {form.errors.maps_url}
                                                    </p>
                                                )}
                                            </CollapsibleContent>
                                        </Collapsible>
                                    </div>

                                    {canEdit && (
                                        <Button
                                            type="submit"
                                            variant="emerald"
                                            size="lg"
                                            disabled={form.processing}
                                            className="w-full"
                                        >
                                            <Save
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            <span>
                                                {form.processing
                                                    ? 'Menyimpan perubahan…'
                                                    : 'Simpan Tema & Konten'}
                                            </span>
                                        </Button>
                                    )}
                                </form>
                            </CardContent>
                        </Card>
                    </aside>

                    <section
                        aria-label="Pratinjau undangan"
                        className="flex min-w-0 flex-col gap-5 lg:col-span-8"
                    >
                        {outputMode === 'print' ? (
                            <>
                                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D5CFC4] bg-white px-4 py-3 dark:border-border dark:bg-card">
                                    <div className="flex items-center gap-2 text-sm font-medium text-[#4A4E4B] dark:text-muted-foreground">
                                        <FileText
                                            className="size-4 text-[#0F5132] dark:text-[#D5E6DA]"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            {paperLayout === 'a4-2up'
                                                ? 'Pratinjau Kertas A4 Lanskap (297 × 210 mm) — 2-Up Siap Potong'
                                                : 'Pratinjau Kertas A5 (148 × 210 mm) — Single Card'}
                                        </span>
                                    </div>

                                    {canUsePaidFeatures ? (
                                        <Button variant="emerald" asChild>
                                            <a href={pdfDownloadUrl}>
                                                <Download
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                <span>
                                                    Unduh PDF Siap Cetak (300
                                                    DPI)
                                                </span>
                                            </a>
                                        </Button>
                                    ) : (
                                        <Button variant="goldOutline" asChild>
                                            <Link href={urls.checkout}>
                                                <Sparkles
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                <span>
                                                    Aktifkan PDF Siap Cetak
                                                </span>
                                            </Link>
                                        </Button>
                                    )}
                                </div>

                                <div className="rounded-2xl border border-[#D5CFC4] bg-[#EFEBE3] p-4 sm:p-6 dark:border-border dark:bg-[#1E211E]">
                                    <div
                                        className={cn(
                                            'relative mx-auto border border-[#D5CFC4] bg-white p-4 shadow-md sm:p-6',
                                            paperLayout === 'a4-2up'
                                                ? 'w-full max-w-4xl'
                                                : 'w-full max-w-md',
                                        )}
                                    >
                                        {paperLayout === 'a4-2up' ? (
                                            <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2">
                                                <div
                                                    className="pointer-events-none absolute top-0 bottom-0 left-1/2 hidden -translate-x-1/2 border-l-2 border-dashed border-[#737874] md:block"
                                                    aria-hidden="true"
                                                />
                                                <span className="absolute -top-3 left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded border border-[#D5CFC4] bg-[#FAF8F5] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#4A4E4B] md:inline-flex">
                                                    <Scissors
                                                        className="size-3"
                                                        aria-hidden="true"
                                                    />
                                                    GARIS POTONG
                                                </span>
                                                <PrintInvitationCard
                                                    theme={activeTheme}
                                                    project={project}
                                                    events={events}
                                                    guestName={
                                                        selectedGuest?.name ??
                                                        null
                                                    }
                                                    coHosts={form.data.co_hosts}
                                                    mapsUrl={form.data.maps_url}
                                                    compact
                                                />
                                                <PrintInvitationCard
                                                    theme={activeTheme}
                                                    project={project}
                                                    events={events}
                                                    guestName={
                                                        selectedGuest?.name ??
                                                        null
                                                    }
                                                    coHosts={form.data.co_hosts}
                                                    mapsUrl={form.data.maps_url}
                                                    compact
                                                />
                                            </div>
                                        ) : (
                                            <PrintInvitationCard
                                                theme={activeTheme}
                                                project={project}
                                                events={events}
                                                guestName={
                                                    selectedGuest?.name ?? null
                                                }
                                                coHosts={form.data.co_hosts}
                                                mapsUrl={form.data.maps_url}
                                            />
                                        )}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D5CFC4] bg-white px-4 py-3 dark:border-border dark:bg-card">
                                    <div className="flex items-center gap-2 text-sm font-medium text-[#4A4E4B] dark:text-muted-foreground">
                                        <Smartphone
                                            className="size-4 text-[#0F5132] dark:text-[#D5E6DA]"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            Pratinjau Undangan Digital (Mobile
                                            Web &amp; RSVP)
                                        </span>
                                    </div>

                                    {digitalUrl ? (
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Button
                                                type="button"
                                                variant="goldOutline"
                                                size="sm"
                                                onClick={handleCopyDigitalUrl}
                                            >
                                                {copiedLink ? (
                                                    <Check
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <Copy
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                <span>
                                                    {copiedLink
                                                        ? 'Tautan tersalin'
                                                        : 'Salin Tautan'}
                                                </span>
                                            </Button>
                                            <Button
                                                variant="emerald"
                                                size="sm"
                                                asChild
                                            >
                                                <a
                                                    href={digitalUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <span>
                                                        Buka Halaman Publik
                                                    </span>
                                                    <ExternalLink
                                                        className="size-3.5"
                                                        aria-hidden="true"
                                                    />
                                                </a>
                                            </Button>
                                        </div>
                                    ) : (
                                        <Button
                                            variant="goldOutline"
                                            size="sm"
                                            asChild
                                        >
                                            <Link href={urls.checkout}>
                                                <Sparkles
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                <span>
                                                    Aktifkan Undangan Digital
                                                </span>
                                            </Link>
                                        </Button>
                                    )}
                                </div>

                                <div className="flex justify-center rounded-2xl border border-[#D5CFC4] bg-[#EFEBE3] p-5 sm:p-8 dark:border-border dark:bg-[#1E211E]">
                                    <div className="w-full max-w-sm rounded-[2rem] border-4 border-[#2C2F2C] bg-[#FAF8F5] p-3 shadow-lg">
                                        <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-[#D5CFC4]" />
                                        <div className="flex flex-col gap-3 rounded-[1.4rem] bg-white p-4 text-[#1B1C1A]">
                                            <div
                                                className={cn(
                                                    'rounded-xl border-2 p-4 text-center',
                                                    activeTheme.outerBorder,
                                                    activeTheme.cardBg,
                                                    activeTheme.silkWatermark &&
                                                        'lipak-sabbe-bg',
                                                )}
                                            >
                                                <p
                                                    className={cn(
                                                        'text-[11px] font-semibold tracking-[0.16em] uppercase',
                                                        activeTheme.accentColor,
                                                    )}
                                                >
                                                    {activeTheme.eyebrow}
                                                </p>
                                                {selectedGuest && (
                                                    <p className="mt-2 rounded bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#1B1C1A]">
                                                        Kepada{' '}
                                                        {selectedGuest.name}
                                                    </p>
                                                )}
                                                <h3
                                                    className={cn(
                                                        'mt-3 text-2xl font-semibold',
                                                        activeTheme.sansHeading
                                                            ? 'font-sans'
                                                            : 'font-display',
                                                        activeTheme.titleColor,
                                                    )}
                                                >
                                                    {project.bride_nickname ||
                                                        project.bride_full_name}
                                                    <span className="my-1 block text-base italic">
                                                        &amp;
                                                    </span>
                                                    {project.groom_nickname ||
                                                        project.groom_full_name}
                                                </h3>
                                                <div className="mx-auto my-3 h-px w-14 bg-[#C5A059]" />
                                                <p className="text-xs font-semibold text-[#1B1C1A]">
                                                    {formatEventDate(
                                                        project.event_date,
                                                    )}
                                                </p>
                                                {project.venue_name && (
                                                    <p className="mt-1 flex items-center justify-center gap-1 text-xs text-[#4A4E4B]">
                                                        <MapPin
                                                            className="size-3.5 shrink-0"
                                                            aria-hidden="true"
                                                        />
                                                        <span>
                                                            {project.venue_name}
                                                        </span>
                                                    </p>
                                                )}
                                                <div className="mt-4 rounded-md bg-[#0F5132] px-3 py-2 text-xs font-semibold text-white">
                                                    Buka Undangan &amp; RSVP
                                                </div>
                                            </div>

                                            <div className="rounded-lg border border-[#D5CFC4] bg-[#FAF8F5] p-3 text-xs">
                                                <p className="font-semibold text-[#1B1C1A]">
                                                    Susunan Acara (
                                                    {events.length})
                                                </p>
                                                <ul className="mt-1.5 space-y-1 text-[#4A4E4B]">
                                                    {events.map((item) => (
                                                        <li key={item.id}>
                                                            • {item.name}{' '}
                                                            {item.start_time
                                                                ? `(${item.start_time})`
                                                                : ''}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            {form.data.co_hosts.trim() !==
                                                '' && (
                                                <div className="rounded-lg border border-[#D5CFC4] bg-[#FAF8F5] p-3 text-xs">
                                                    <p className="font-semibold text-[#7A1C24]">
                                                        Turut Mengundang
                                                    </p>
                                                    <p className="mt-1 whitespace-pre-line text-[#4A4E4B]">
                                                        {form.data.co_hosts}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </section>
                </div>
            </main>
        </>
    );
}
