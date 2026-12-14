import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type Category = 'mua' | 'wo' | 'printing' | 'other';

type Project = {
    id: number;
    name: string;
    event_date: string | null;
    href: string;
};

type Props = {
    profile: {
        business_name: string | null;
        category: Category | null;
        email: string;
    };
    subscription: {
        active: boolean;
        tier: string;
        price: number;
    };
    projects: Project[];
    canManageProjects: boolean;
    urls: {
        profile: string;
        createProject: string;
        dashboard: string;
        plan: string;
    };
    status: string | null;
};

const focusStyle =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:focus-visible:outline-[#C5A059]';

const categories: { value: Category; label: string }[] = [
    { value: 'mua', label: 'MUA / Perias Adat' },
    { value: 'wo', label: 'Wedding Organizer' },
    { value: 'printing', label: 'Percetakan' },
    { value: 'other', label: 'Layanan lain' },
];

function displayDate(value: string | null): string {
    if (!value) {
        return 'Tanggal belum ditentukan';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(`${value}T00:00:00`));
}

function FieldError({ message }: { message?: string }) {
    return message ? (
        <p
            className="mt-1 text-sm font-medium text-[#7A1C24] dark:text-[#F2C6C8]"
            role="alert"
        >
            {message}
        </p>
    ) : null;
}

export default function VendorDashboard({
    profile,
    subscription,
    projects,
    canManageProjects,
    urls,
    status,
}: Props) {
    const [profileOpen, setProfileOpen] = useState(!profile.business_name);
    const form = useForm({
        vendor_business_name: profile.business_name ?? '',
        vendor_category: profile.category ?? 'mua',
    });

    function saveProfile(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.patch(urls.profile, {
            preserveScroll: true,
            onSuccess: () => setProfileOpen(false),
        });
    }

    return (
        <>
            <Head title="Dasbor Mitra Vendor" />
            <main className="workspace-page min-w-0 flex-1 bg-[#FAF8F5] p-4 text-[#1B1C1A] sm:p-6 lg:p-8 dark:bg-background dark:text-foreground">
                <header className="flex flex-col gap-5 border-b border-[#D5CFC4] pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-border">
                    <div className="min-w-0">
                        <Link
                            href={urls.dashboard}
                            className={`inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                        >
                            Dasbor utama
                        </Link>
                        <h1 className="mt-2 font-display text-3xl leading-tight font-semibold break-words text-[#0F5132] sm:text-4xl dark:text-[#E6F0EB]">
                            Dasbor Mitra Vendor
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                            Profil usaha dan ruang proyek acara yang Anda
                            kelola.
                        </p>
                    </div>
                    <Link
                        href={urls.plan}
                        className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#C5A059] px-4 py-2 text-sm font-semibold text-[#412D00] hover:bg-[#FFEFD7] dark:border-[#C5A059] dark:text-[#F0D9A5] dark:hover:bg-[#3A3325] ${focusStyle}`}
                    >
                        Paket Mitra Vendor
                    </Link>
                </header>

                {status && (
                    <p
                        className="mt-5 rounded-lg border border-[#0F5132] bg-[#E6F0EB] p-4 text-sm font-medium text-[#0F5132] dark:border-[#759882] dark:bg-[#25372C] dark:text-[#D5E6DA]"
                        role="status"
                    >
                        {status}
                    </p>
                )}

                <section
                    aria-labelledby="vendor-status-title"
                    className="mt-6 rounded-xl border border-[#C5A059] bg-white p-5 sm:p-6 dark:bg-card"
                >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <h2
                                id="vendor-status-title"
                                className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                            >
                                Langganan Mitra Vendor
                            </h2>
                            <p className="mt-1 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                                {subscription.active
                                    ? 'Langganan vendor aktif. Daftar proyek hanya menampilkan acara milik akun ini.'
                                    : 'Langganan belum aktif. Pembayaran belum tersedia dan tidak ada transaksi yang dibuat.'}
                            </p>
                        </div>
                        <span
                            className={`inline-flex min-h-9 items-center rounded-md border px-3 text-sm font-semibold ${subscription.active ? 'border-[#0F5132] text-[#0F5132] dark:border-[#759882] dark:text-[#D5E6DA]' : 'border-[#737874] text-[#4A4E4B] dark:border-[#A4AAA5] dark:text-[#D1D5D1]'}`}
                        >
                            {subscription.active ? 'Aktif' : 'Belum aktif'}
                        </span>
                    </div>
                    {!subscription.active && (
                        <p className="mt-4 border-t border-[#D5CFC4] pt-4 text-sm leading-6 text-[#4A4E4B] dark:border-border dark:text-muted-foreground">
                            Lengkapi profil usaha untuk menyiapkan akun.
                            Pengelolaan multi-proyek khusus vendor akan tersedia
                            setelah langganan dapat diverifikasi.
                        </p>
                    )}
                </section>

                <section
                    aria-labelledby="business-profile-title"
                    className="mt-5 rounded-xl border border-[#D5CFC4] bg-white p-5 sm:p-6 dark:border-border dark:bg-card"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2
                                id="business-profile-title"
                                className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                            >
                                Profil usaha
                            </h2>
                            <p className="mt-1 text-sm break-all text-[#4A4E4B] dark:text-muted-foreground">
                                {profile.email}
                            </p>
                        </div>
                        {profile.business_name && !profileOpen && (
                            <button
                                type="button"
                                onClick={() => setProfileOpen(true)}
                                className={`inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                            >
                                Ubah profil
                            </button>
                        )}
                    </div>
                    {profileOpen ? (
                        <form
                            onSubmit={saveProfile}
                            className="mt-5 grid gap-4 sm:grid-cols-2"
                        >
                            <div>
                                <label
                                    htmlFor="business-name"
                                    className="mb-1.5 block text-sm font-semibold"
                                >
                                    Nama usaha <span aria-hidden="true">*</span>
                                </label>
                                <input
                                    id="business-name"
                                    required
                                    maxLength={150}
                                    value={form.data.vendor_business_name}
                                    onChange={(event) =>
                                        form.setData(
                                            'vendor_business_name',
                                            event.target.value,
                                        )
                                    }
                                    aria-invalid={Boolean(
                                        form.errors.vendor_business_name,
                                    )}
                                    className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm dark:bg-background ${focusStyle}`}
                                />
                                <FieldError
                                    message={form.errors.vendor_business_name}
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="business-category"
                                    className="mb-1.5 block text-sm font-semibold"
                                >
                                    Kategori layanan{' '}
                                    <span aria-hidden="true">*</span>
                                </label>
                                <Select
                                    value={form.data.vendor_category}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'vendor_category',
                                            value as Category,
                                        )
                                    }
                                >
                                    <SelectTrigger
                                        id="business-category"
                                        size="lg"
                                        className="w-full"
                                        aria-invalid={Boolean(
                                            form.errors.vendor_category,
                                        )}
                                    >
                                        <SelectValue placeholder="Pilih kategori layanan" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((category) => (
                                            <SelectItem
                                                key={category.value}
                                                value={category.value}
                                            >
                                                {category.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError
                                    message={form.errors.vendor_category}
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className={`inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] disabled:cursor-not-allowed disabled:opacity-60 ${focusStyle}`}
                                >
                                    {form.processing
                                        ? 'Menyimpan…'
                                        : 'Simpan profil usaha'}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <p className="mt-4 rounded-lg bg-[#F5F2EC] p-4 text-sm text-[#1B1C1A] dark:bg-muted dark:text-foreground">
                            {profile.business_name} ·{' '}
                            {categories.find(
                                (category) =>
                                    category.value === profile.category,
                            )?.label ?? 'Kategori belum dipilih'}
                        </p>
                    )}
                </section>

                <section
                    aria-labelledby="client-projects-title"
                    className="mt-5 rounded-xl border border-[#D5CFC4] bg-white p-5 sm:p-6 dark:border-border dark:bg-card"
                >
                    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#D5CFC4] pb-4 dark:border-border">
                        <div>
                            <h2
                                id="client-projects-title"
                                className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                            >
                                Proyek acara klien
                            </h2>
                            <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                Data proyek ditampilkan dari acara yang dimiliki
                                akun ini.
                            </p>
                        </div>
                        {canManageProjects && (
                            <Link
                                href={urls.createProject}
                                className={`inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A3622] ${focusStyle}`}
                            >
                                Buat proyek klien
                            </Link>
                        )}
                    </div>
                    {!canManageProjects ? (
                        <p className="mt-4 rounded-lg bg-[#F5F2EC] p-4 text-sm leading-6 text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                            Langganan belum aktif, jadi daftar proyek
                            multi-klien belum dibuka. Anda tetap dapat mengelola
                            acara pribadi dari dasbor utama.
                        </p>
                    ) : projects.length === 0 ? (
                        <p className="mt-4 rounded-lg bg-[#F5F2EC] p-4 text-sm leading-6 text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                            Belum ada proyek acara klien. Gunakan tombol buat
                            proyek untuk memulai.
                        </p>
                    ) : (
                        <ul className="mt-2 divide-y divide-[#D5CFC4] dark:divide-border">
                            {projects.map((project) => (
                                <li key={project.id}>
                                    <Link
                                        href={project.href}
                                        className={`flex min-h-16 flex-wrap items-center justify-between gap-3 py-3 hover:bg-[#FAF8F5] dark:hover:bg-muted ${focusStyle}`}
                                    >
                                        <span className="font-semibold break-words text-[#0F5132] dark:text-[#D5E6DA]">
                                            {project.name ||
                                                'Data mempelai belum lengkap'}
                                        </span>
                                        <span className="text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                            {displayDate(project.event_date)}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </main>
        </>
    );
}
