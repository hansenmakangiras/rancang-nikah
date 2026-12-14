import { Head, Link } from '@inertiajs/react';
import {
    Calculator,
    CalendarCheck2,
    CheckSquare,
    CreditCard,
    Mail,
    Plus,
    ShieldCheck,
    Sparkles,
    Store,
    Wallet,
} from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

type ProjectSummary = {
    id: number;
    name: string;
    event_date: string | null;
    complete: boolean;
    role: string;
    href: string;
    action: string;
};

type Props = {
    projects: ProjectSummary[];
    createProjectUrl: string;
};

function formatDate(value: string): string {
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(`${value}T00:00:00`));
}

export default function Dashboard({ projects, createProjectUrl }: Props) {
    return (
        <>
            <Head title="Dasbor Acara" />
            <div className="workspace-page flex min-w-0 flex-1 flex-col gap-8 bg-[#FAF8F5] p-4 sm:p-6 lg:p-8 dark:bg-background">
                <PageHeader
                    title="Acara yang Anda rancang"
                    subtitle="Pilih acara untuk membuka ringkasan, kalkulator dapur/katering, anggaran, rundown MC, hingga undangan cetak & digital."
                    actions={
                        <Button variant="emerald" size="lg" asChild>
                            <Link href={createProjectUrl}>
                                <Plus className="size-4" aria-hidden="true" />
                                <span>Buat acara baru</span>
                            </Link>
                        </Button>
                    }
                />

                {projects.length === 0 ? (
                    <div className="grid gap-6">
                        <Card variant="gold" className="p-0">
                            <CardHeader className="px-6 pt-6 sm:px-8 sm:pt-8">
                                <Badge variant="maroon">
                                    <Sparkles
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    <span>Mulai Persiapan Pernikahan</span>
                                </Badge>
                                <CardTitle className="mt-2 font-display text-2xl text-[#1B1C1A] dark:text-foreground">
                                    Belum ada acara tersimpan
                                </CardTitle>
                                <CardDescription className="max-w-2xl leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                                    Mulai dengan mengisi konsep (Adat
                                    Bugis-Makassar, Modern, atau Hybrid), data
                                    mempelai, jadwal, lokasi, dan estimasi tamu.
                                    Semua menu dasbor—mulai dari Kalkulator
                                    Dapur, Anggaran &amp; Passolo, Rundown MC,
                                    hingga Undangan Cetak 2-Up—akan otomatis
                                    terhubung ke acara Anda.
                                </CardDescription>
                            </CardHeader>
                            <CardFooter className="flex-wrap gap-3 px-6 pb-6 sm:px-8 sm:pb-8">
                                <Button variant="emerald" size="lg" asChild>
                                    <Link href={createProjectUrl}>
                                        Isi pengaturan acara
                                    </Link>
                                </Button>
                                <Button variant="goldOutline" size="lg" asChild>
                                    <Link href="/kalkulator">
                                        <Calculator
                                            className="size-4 text-[#0F5132] dark:text-[#C5A059]"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            Coba Kalkulator Dapur/Katering
                                        </span>
                                    </Link>
                                </Button>
                            </CardFooter>
                        </Card>

                        <section
                            aria-label="Pintasan fitur utama"
                            className="grid gap-4 md:grid-cols-3"
                        >
                            <Card className="justify-between gap-4 py-5">
                                <CardHeader className="px-5">
                                    <div className="flex size-10 items-center justify-center rounded-lg bg-[#E6F0EB] text-[#0F5132] dark:bg-[#25372C] dark:text-[#D5E6DA]">
                                        <Calculator
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <CardTitle className="mt-2 text-base">
                                        Kalkulator Dapur &amp; Katering
                                    </CardTitle>
                                    <CardDescription className="text-[#4A4E4B] dark:text-muted-foreground">
                                        Hitung kebutuhan belanja pasar (kg
                                        daging, ekor ayam) atau rasio prasmanan
                                        &amp; gubukan.
                                    </CardDescription>
                                </CardHeader>
                                <CardFooter className="px-5">
                                    <Button
                                        variant="link"
                                        className="h-auto p-0 text-[#0F5132] dark:text-[#D5E6DA]"
                                        asChild
                                    >
                                        <Link href="/kalkulator">
                                            Buka kalkulator &rarr;
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>

                            <Card className="justify-between gap-4 py-5">
                                <CardHeader className="px-5">
                                    <div className="flex size-10 items-center justify-center rounded-lg bg-[#FFEDEC] text-[#7A1C24] dark:bg-[#47292A] dark:text-[#F2C6C8]">
                                        <Sparkles
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <CardTitle className="mt-2 text-base">
                                        Wizard Pengaturan Acara
                                    </CardTitle>
                                    <CardDescription className="text-[#4A4E4B] dark:text-muted-foreground">
                                        Aktifkan Ringkasan, Anggaran &amp; Kas,
                                        Rundown MC, Buku Tamu, dan Undangan
                                        dalam 4 langkah.
                                    </CardDescription>
                                </CardHeader>
                                <CardFooter className="px-5">
                                    <Button
                                        variant="link"
                                        className="h-auto p-0 text-[#7A1C24] dark:text-[#E8A6A9]"
                                        asChild
                                    >
                                        <Link href={createProjectUrl}>
                                            Mulai wizard &rarr;
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>

                            <Card className="justify-between gap-4 py-5">
                                <CardHeader className="px-5">
                                    <div className="flex size-10 items-center justify-center rounded-lg bg-[#FFEFD7] text-[#775A19] dark:bg-[#3A3325] dark:text-[#F0D9A5]">
                                        <Store
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <CardTitle className="mt-2 text-base">
                                        Dasbor Mitra Vendor B2B
                                    </CardTitle>
                                    <CardDescription className="text-[#4A4E4B] dark:text-muted-foreground">
                                        Kelola banyak proyek klien sekaligus
                                        untuk MUA, Indo Botting, dan percetakan.
                                    </CardDescription>
                                </CardHeader>
                                <CardFooter className="px-5">
                                    <Button
                                        variant="link"
                                        className="h-auto p-0 text-[#775A19] dark:text-[#F0D9A5]"
                                        asChild
                                    >
                                        <Link href="/mitra-vendor/dashboard">
                                            Buka dasbor vendor &rarr;
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        </section>
                    </div>
                ) : (
                    <section
                        id="projects"
                        aria-labelledby="projects-title"
                        className="grid gap-4"
                    >
                        <div>
                            <h2
                                id="projects-title"
                                className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                            >
                                Daftar acara
                            </h2>
                            <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                Data setiap acara tersimpan terpisah.
                            </p>
                        </div>
                        <ul className="grid min-w-0 gap-4">
                            {projects.map((project) => (
                                <li key={project.id}>
                                    <Card className="gap-4 py-5">
                                        <CardContent className="flex flex-col gap-4 px-5 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="min-w-0">
                                                <h3 className="text-lg font-semibold break-words text-[#0F5132] dark:text-[#E6F0EB]">
                                                    {project.name ||
                                                        'Data mempelai belum lengkap'}
                                                </h3>
                                                <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                                    {project.event_date
                                                        ? formatDate(
                                                              project.event_date,
                                                          )
                                                        : 'Tanggal acara belum ditentukan'}
                                                </p>
                                                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                                    <Badge
                                                        variant={
                                                            project.complete
                                                                ? 'emerald'
                                                                : 'gold'
                                                        }
                                                    >
                                                        {project.complete
                                                            ? 'Pengaturan acara selesai'
                                                            : 'Draf pengaturan acara'}
                                                    </Badge>
                                                    <Badge variant="muted">
                                                        Akses: {project.role}
                                                    </Badge>
                                                </div>
                                            </div>
                                            <Button
                                                variant="emerald"
                                                size="lg"
                                                className="shrink-0"
                                                asChild
                                            >
                                                <Link href={project.href}>
                                                    {project.action}
                                                </Link>
                                            </Button>
                                        </CardContent>

                                        {project.complete && (
                                            <CardFooter className="flex-wrap gap-2 border-t border-[#D5CFC4] px-5 pt-4 dark:border-[#484B47]">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/projects/${project.id}/budget`}
                                                    >
                                                        <Wallet className="size-3.5 text-[#0F5132] dark:text-[#C5A059]" />
                                                        <span>
                                                            Anggaran &amp; Kas
                                                        </span>
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/projects/${project.id}/rundown`}
                                                    >
                                                        <CalendarCheck2 className="size-3.5 text-[#7A1C24] dark:text-[#E8A6A9]" />
                                                        <span>
                                                            Rundown &amp; Teks
                                                            MC
                                                        </span>
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/projects/${project.id}/guests`}
                                                    >
                                                        <Mail className="size-3.5 text-[#775A19] dark:text-[#F0D9A5]" />
                                                        <span>
                                                            Undangan &amp; Tamu
                                                        </span>
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/projects/${project.id}/committee`}
                                                    >
                                                        <CheckSquare className="size-3.5 text-[#0F5132] dark:text-[#C5A059]" />
                                                        <span>Panitia</span>
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/projects/${project.id}/settings/access`}
                                                    >
                                                        <ShieldCheck className="size-3.5 text-[#4A4E4B] dark:text-[#B8BEB8]" />
                                                        <span>Akses</span>
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="goldOutline"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/projects/${project.id}/checkout`}
                                                    >
                                                        <CreditCard className="size-3.5" />
                                                        <span>
                                                            Paket Komplit
                                                        </span>
                                                    </Link>
                                                </Button>
                                            </CardFooter>
                                        )}
                                    </Card>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>
        </>
    );
}
