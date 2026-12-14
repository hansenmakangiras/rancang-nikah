import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';

type Project = {
    id: number;
    name: string;
};

type Gift = {
    description: string | null;
    received_on: string | null;
};

type Guest = {
    id: number;
    name: string;
    phone: string | null;
    rsvp_status: 'pending' | 'attending' | 'declined';
    pax_count: number;
    cash_total: number;
    cash_gift_count: number;
    item_gifts: Gift[];
    invite_url: string | null;
    print_url: string;
    delete_url: string;
};

type Metrics = {
    guest_count: number;
    rsvp_responses: number;
    confirmed_pax: number;
    cash_total: number;
    cash_count: number;
    item_count: number;
};

type Props = {
    project: Project;
    guests: Guest[];
    metrics: Metrics;
    search: string;
    canEdit: boolean;
    canUsePaidFeatures: boolean;
    canManageMembers: boolean;
    urls: {
        summary: string;
        invitations?: string;
        budget: string;
        index: string;
        store: string;
        export: string;
        checkout: string;
    };
    status: string | null;
};

const focusStyle =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:focus-visible:outline-[#C5A059]';

const currency = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

function statusLabel(status: Guest['rsvp_status']): string {
    const labels = {
        pending: 'Menunggu konfirmasi',
        attending: 'Hadir',
        declined: 'Berhalangan',
    };

    return labels[status];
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

function GuestActions({
    guest,
    canEdit,
    canUsePaidFeatures,
    deleting,
    onDelete,
}: {
    guest: Guest;
    canEdit: boolean;
    canUsePaidFeatures: boolean;
    deleting: boolean;
    onDelete: (guest: Guest) => void;
}) {
    const printFormats = [
        { format: 'A5', label: 'Satu undangan, A5' },
        { format: 'A6', label: 'Satu undangan, A6' },
        { format: 'A4', label: 'Dua undangan, A4' },
        { format: 'F4', label: 'Dua undangan, F4' },
    ];
    const shareUrl = guest.invite_url
        ? `https://wa.me/?text=${encodeURIComponent(`Undangan untuk Anda: ${guest.invite_url}`)}`
        : null;

    return (
        <div className="flex flex-wrap items-center gap-2">
            {shareUrl && (
                <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] active:bg-[#D4E5DA] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                >
                    Bagikan RSVP
                </a>
            )}
            {canUsePaidFeatures && (
                <details className="relative">
                    <summary
                        className={`inline-flex min-h-11 cursor-pointer items-center rounded-md px-3 text-sm font-semibold text-[#775A19] hover:bg-[#FFEFD7] active:bg-[#F5E2C2] dark:text-[#F0D9A5] dark:hover:bg-[#3A3325] ${focusStyle}`}
                    >
                        Cetak
                    </summary>
                    <ul className="absolute right-0 z-10 mt-1 min-w-52 rounded-lg border border-[#D5CFC4] bg-white p-2 shadow-sm dark:border-border dark:bg-card">
                        {printFormats.map(({ format, label }) => (
                            <li key={format}>
                                <a
                                    href={`${guest.print_url}?format=${format}`}
                                    className={`flex min-h-11 items-center rounded-md px-3 text-sm text-[#1B1C1A] hover:bg-[#F5F2EC] dark:text-foreground dark:hover:bg-muted ${focusStyle}`}
                                >
                                    {label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </details>
            )}
            {canEdit && (
                <button
                    type="button"
                    onClick={() => onDelete(guest)}
                    disabled={deleting}
                    className={`inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-[#7A1C24] hover:bg-[#FFEDEC] active:bg-[#F4DCDD] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#F2C6C8] dark:hover:bg-[#47292A] ${focusStyle}`}
                >
                    Hapus
                </button>
            )}
        </div>
    );
}

export default function ProjectGuests({
    project,
    guests,
    metrics,
    search,
    canEdit,
    canUsePaidFeatures,
    canManageMembers,
    urls,
    status,
}: Props) {
    const [deletingGuestId, setDeletingGuestId] = useState<number | null>(null);
    const form = useForm({ name: '', phone: '', pax_count: 2 });

    function addGuest(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(urls.store, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    }

    function deleteGuest(guest: Guest) {
        if (
            !window.confirm(
                `Hapus ${guest.name} dari daftar tamu? Catatan Passolo akan tetap ada.`,
            )
        ) {
            return;
        }

        setDeletingGuestId(guest.id);
        router.delete(guest.delete_url, {
            preserveScroll: true,
            onFinish: () => setDeletingGuestId(null),
        });
    }

    return (
        <>
            <Head title={`Buku tamu ${project.name}`} />
            <main className="workspace-page min-w-0 flex-1 bg-[#FAF8F5] p-4 text-[#1B1C1A] sm:p-6 lg:p-8 dark:bg-background dark:text-foreground">
                <header className="flex flex-col gap-5 border-b border-[#D5CFC4] pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-border">
                    <div className="min-w-0">
                        <Link
                            href={urls.summary}
                            className={`inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                        >
                            Kembali ke ringkasan
                        </Link>
                        <h1 className="mt-2 font-display text-3xl leading-tight font-semibold break-words text-[#0F5132] sm:text-4xl dark:text-[#E6F0EB]">
                            Buku tamu dan Passolo
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                            Pantau respons undangan dan catatan tanda kasih
                            untuk {project.name}.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {urls.invitations && (
                            <Link
                                href={urls.invitations}
                                className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#0F5132] bg-white px-4 py-2 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] active:bg-[#D4E5DA] dark:border-[#759882] dark:bg-card dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                            >
                                Generator Undangan
                            </Link>
                        )}
                        <a
                            href={urls.export}
                            className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#775A19] bg-white px-4 py-2 text-sm font-semibold text-[#412D00] hover:bg-[#FFEFD7] active:bg-[#F5E2C2] dark:bg-card dark:text-[#F0D9A5] dark:hover:bg-[#3A3325] ${focusStyle}`}
                        >
                            Ekspor CSV
                        </a>
                        <Link
                            href={urls.budget}
                            className={`inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] ${focusStyle}`}
                        >
                            Catat Passolo
                        </Link>
                    </div>
                </header>

                {status && (
                    <p
                        className="mt-5 rounded-lg border border-[#0F5132] bg-[#E6F0EB] p-4 text-sm font-medium text-[#0F5132] dark:border-[#759882] dark:bg-[#25372C] dark:text-[#D5E6DA]"
                        role="status"
                    >
                        {status}
                    </p>
                )}
                {!canUsePaidFeatures && (
                    <p className="mt-5 rounded-lg border border-[#C5A059] bg-[#FFEFD7] p-4 text-sm leading-6 text-[#412D00] dark:bg-[#3A3325] dark:text-[#F0D9A5]">
                        Tautan RSVP publik dan PDF undangan cetak termasuk Paket
                        Komplit.{' '}
                        {canManageMembers ? (
                            <Link
                                href={urls.checkout}
                                className={`font-semibold underline underline-offset-2 ${focusStyle}`}
                            >
                                Lihat paket
                            </Link>
                        ) : (
                            'Hubungi pemilik acara untuk informasi paket.'
                        )}
                    </p>
                )}

                <section
                    aria-label="Ringkasan RSVP dan Passolo"
                    className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
                >
                    <article className="rounded-xl border border-[#D5CFC4] bg-white p-5 dark:border-border dark:bg-card">
                        <h2 className="text-sm font-semibold text-[#4A4E4B] dark:text-muted-foreground">
                            Konfirmasi RSVP
                        </h2>
                        <p className="mt-3 font-display text-2xl font-semibold text-[#0F5132] tabular-nums dark:text-[#D5E6DA]">
                            {metrics.rsvp_responses.toLocaleString('id-ID')}{' '}
                            respons
                        </p>
                        <p className="mt-2 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                            {metrics.confirmed_pax.toLocaleString('id-ID')} tamu
                            menyatakan hadir
                        </p>
                    </article>
                    <article className="rounded-xl border border-[#D5CFC4] bg-white p-5 dark:border-border dark:bg-card">
                        <h2 className="text-sm font-semibold text-[#4A4E4B] dark:text-muted-foreground">
                            Passolo tunai
                        </h2>
                        <p className="mt-3 font-display text-2xl font-semibold break-words text-[#0F5132] tabular-nums dark:text-[#D5E6DA]">
                            {currency.format(metrics.cash_total)}
                        </p>
                        <p className="mt-2 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                            {metrics.cash_count.toLocaleString('id-ID')} catatan
                            tunai
                        </p>
                    </article>
                    <article className="rounded-xl border border-[#D5CFC4] bg-white p-5 dark:border-border dark:bg-card">
                        <h2 className="text-sm font-semibold text-[#4A4E4B] dark:text-muted-foreground">
                            Kado dan barang
                        </h2>
                        <p className="mt-3 font-display text-2xl font-semibold text-[#7A1C24] tabular-nums dark:text-[#E8A6A9]">
                            {metrics.item_count.toLocaleString('id-ID')} catatan
                        </p>
                        <p className="mt-2 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                            Barang tidak menambah saldo kas
                        </p>
                    </article>
                    <article className="rounded-xl border border-[#C5A059] bg-white p-5 dark:bg-card">
                        <h2 className="text-sm font-semibold text-[#4A4E4B] dark:text-muted-foreground">
                            Daftar undangan
                        </h2>
                        <p className="mt-3 font-display text-2xl font-semibold text-[#775A19] tabular-nums dark:text-[#F0D9A5]">
                            {metrics.guest_count.toLocaleString('id-ID')} tamu
                        </p>
                        <p className="mt-2 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                            Tautan RSVP dibuat per tamu
                        </p>
                    </article>
                </section>

                <section
                    aria-labelledby="guest-list-title"
                    className="mt-6 rounded-xl border border-[#D5CFC4] bg-white p-5 sm:p-6 dark:border-border dark:bg-card"
                >
                    <div className="flex flex-col gap-4 border-b border-[#D5CFC4] pb-4 md:flex-row md:items-end md:justify-between dark:border-border">
                        <div>
                            <h2
                                id="guest-list-title"
                                className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                            >
                                Daftar tamu
                            </h2>
                            <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                Tautan khusus menjaga RSVP terhubung ke tamu
                                yang tepat.
                            </p>
                        </div>
                        <form
                            method="get"
                            action={urls.index}
                            className="flex w-full flex-col gap-2 sm:flex-row md:w-auto"
                        >
                            <div className="min-w-0 flex-1">
                                <label
                                    htmlFor="guest-search"
                                    className="block text-sm font-semibold text-[#1B1C1A] dark:text-foreground"
                                >
                                    Cari daftar tamu
                                </label>
                                <input
                                    id="guest-search"
                                    name="search"
                                    type="search"
                                    value={search}
                                    placeholder="Nama atau nomor telepon"
                                    className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm text-[#1B1C1A] dark:bg-background dark:text-foreground ${focusStyle}`}
                                />
                            </div>
                            <button
                                type="submit"
                                className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#737874] px-4 py-2 text-sm font-semibold text-[#1B1C1A] hover:bg-[#F5F2EC] active:bg-[#E8E4DA] dark:border-[#A4AAA5] dark:text-foreground dark:hover:bg-muted ${focusStyle}`}
                            >
                                Cari
                            </button>
                        </form>
                    </div>

                    {guests.length === 0 ? (
                        <div className="mt-5 rounded-lg bg-[#F5F2EC] p-5 dark:bg-muted">
                            <p className="font-semibold text-[#1B1C1A] dark:text-foreground">
                                {search
                                    ? 'Tidak ada tamu yang cocok'
                                    : 'Belum ada tamu di daftar'}
                            </p>
                            <p className="mt-1 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                                {search
                                    ? 'Periksa kembali nama atau nomor telepon yang dicari.'
                                    : 'Tambahkan tamu untuk membuat tautan RSVP pribadi dan mulai mencatat respons.'}
                            </p>
                        </div>
                    ) : (
                        <>
                            <ul className="mt-4 grid gap-3 md:hidden">
                                {guests.map((guest) => (
                                    <li
                                        key={guest.id}
                                        className="rounded-lg border border-[#D5CFC4] bg-[#FAF8F5] p-4 dark:border-border dark:bg-muted"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h3 className="font-semibold break-words text-[#1B1C1A] dark:text-foreground">
                                                    {guest.name}
                                                </h3>
                                                <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                                    {guest.phone ||
                                                        'Nomor telepon belum dicatat'}
                                                </p>
                                            </div>
                                            <span className="rounded-md border border-[#737874] px-2.5 py-1 text-xs font-semibold text-[#1B1C1A] dark:border-[#A4AAA5] dark:text-foreground">
                                                {statusLabel(guest.rsvp_status)}
                                            </span>
                                        </div>
                                        <p className="mt-3 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                            {guest.pax_count.toLocaleString(
                                                'id-ID',
                                            )}{' '}
                                            tamu terdaftar
                                        </p>
                                        <div className="mt-3 border-t border-[#D5CFC4] pt-3 text-sm dark:border-border">
                                            {guest.cash_total > 0 && (
                                                <p>
                                                    {currency.format(
                                                        guest.cash_total,
                                                    )}{' '}
                                                    tunai
                                                </p>
                                            )}
                                            {guest.item_gifts.length > 0 && (
                                                <ul className="mt-1 list-inside list-disc text-[#4A4E4B] dark:text-muted-foreground">
                                                    {guest.item_gifts.map(
                                                        (gift, index) => (
                                                            <li
                                                                key={`${gift.description}-${index}`}
                                                            >
                                                                {gift.description ||
                                                                    'Barang tercatat'}
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            )}
                                            {guest.cash_total === 0 &&
                                                guest.item_gifts.length ===
                                                    0 && (
                                                    <p className="text-[#4A4E4B] dark:text-muted-foreground">
                                                        Belum ada Passolo
                                                        tercatat
                                                    </p>
                                                )}
                                        </div>
                                        <div className="mt-3">
                                            <GuestActions
                                                guest={guest}
                                                canEdit={canEdit}
                                                canUsePaidFeatures={
                                                    canUsePaidFeatures
                                                }
                                                deleting={
                                                    deletingGuestId === guest.id
                                                }
                                                onDelete={deleteGuest}
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-4 hidden overflow-x-auto md:block">
                                <table className="w-full border-collapse text-left">
                                    <thead>
                                        <tr className="border-b border-[#D5CFC4] bg-[#F5F2EC] dark:border-border dark:bg-muted">
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-sm font-semibold"
                                            >
                                                Nama dan kontak
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-sm font-semibold"
                                            >
                                                RSVP
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-sm font-semibold"
                                            >
                                                Jumlah
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-sm font-semibold"
                                            >
                                                Passolo
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-sm font-semibold"
                                            >
                                                Tindakan
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#D5CFC4] dark:divide-border">
                                        {guests.map((guest) => (
                                            <tr
                                                key={guest.id}
                                                className="hover:bg-[#FAF8F5] dark:hover:bg-muted/60"
                                            >
                                                <td className="px-3 py-4">
                                                    <p className="font-semibold">
                                                        {guest.name}
                                                    </p>
                                                    <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                                        {guest.phone ||
                                                            'Nomor belum dicatat'}
                                                    </p>
                                                </td>
                                                <td className="px-3 py-4 text-sm">
                                                    {statusLabel(
                                                        guest.rsvp_status,
                                                    )}
                                                </td>
                                                <td className="px-3 py-4 text-sm tabular-nums">
                                                    {guest.pax_count.toLocaleString(
                                                        'id-ID',
                                                    )}{' '}
                                                    tamu
                                                </td>
                                                <td className="px-3 py-4 text-sm">
                                                    {guest.cash_total > 0 && (
                                                        <p>
                                                            {currency.format(
                                                                guest.cash_total,
                                                            )}{' '}
                                                            tunai
                                                        </p>
                                                    )}
                                                    {guest.item_gifts.map(
                                                        (gift, index) => (
                                                            <p
                                                                key={`${gift.description}-${index}`}
                                                                className="mt-1 text-[#4A4E4B] dark:text-muted-foreground"
                                                            >
                                                                {gift.description ||
                                                                    'Barang tercatat'}
                                                            </p>
                                                        ),
                                                    )}
                                                    {guest.cash_total === 0 &&
                                                        guest.item_gifts
                                                            .length === 0 &&
                                                        'Belum ada catatan'}
                                                </td>
                                                <td className="px-3 py-4">
                                                    <GuestActions
                                                        guest={guest}
                                                        canEdit={canEdit}
                                                        canUsePaidFeatures={
                                                            canUsePaidFeatures
                                                        }
                                                        deleting={
                                                            deletingGuestId ===
                                                            guest.id
                                                        }
                                                        onDelete={deleteGuest}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </section>

                {canEdit ? (
                    <section
                        aria-labelledby="add-guest-title"
                        className="mt-6 rounded-xl border border-[#C5A059] bg-[#F5F2EC] p-5 sm:p-6 dark:bg-muted"
                    >
                        <h2
                            id="add-guest-title"
                            className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                        >
                            Catat tamu baru
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                            Setiap tamu mendapat tautan undangan tersendiri
                            untuk memperbarui RSVP.
                        </p>
                        <form
                            onSubmit={addGuest}
                            className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                        >
                            <div>
                                <label
                                    htmlFor="guest-name"
                                    className="mb-1.5 block text-sm font-semibold"
                                >
                                    Nama tamu atau rombongan{' '}
                                    <span aria-hidden="true">*</span>
                                </label>
                                <input
                                    id="guest-name"
                                    required
                                    maxLength={255}
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                    aria-invalid={Boolean(form.errors.name)}
                                    className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm dark:bg-background ${focusStyle}`}
                                />
                                <FieldError message={form.errors.name} />
                            </div>
                            <div>
                                <label
                                    htmlFor="guest-phone"
                                    className="mb-1.5 block text-sm font-semibold"
                                >
                                    Nomor telepon (opsional)
                                </label>
                                <input
                                    id="guest-phone"
                                    type="tel"
                                    maxLength={30}
                                    autoComplete="tel"
                                    value={form.data.phone}
                                    onChange={(event) =>
                                        form.setData(
                                            'phone',
                                            event.target.value,
                                        )
                                    }
                                    aria-invalid={Boolean(form.errors.phone)}
                                    className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm dark:bg-background ${focusStyle}`}
                                />
                                <FieldError message={form.errors.phone} />
                            </div>
                            <div>
                                <label
                                    htmlFor="guest-pax"
                                    className="mb-1.5 block text-sm font-semibold"
                                >
                                    Perkiraan jumlah tamu{' '}
                                    <span aria-hidden="true">*</span>
                                </label>
                                <input
                                    id="guest-pax"
                                    type="number"
                                    min={1}
                                    max={5000}
                                    required
                                    value={form.data.pax_count}
                                    onChange={(event) =>
                                        form.setData(
                                            'pax_count',
                                            Number(event.target.value),
                                        )
                                    }
                                    aria-invalid={Boolean(
                                        form.errors.pax_count,
                                    )}
                                    className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm dark:bg-background ${focusStyle}`}
                                />
                                <FieldError message={form.errors.pax_count} />
                            </div>
                            <div className="sm:col-span-2 lg:col-span-3">
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className={`inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] disabled:cursor-not-allowed disabled:opacity-60 ${focusStyle}`}
                                >
                                    {form.processing
                                        ? 'Menyimpan…'
                                        : 'Tambahkan ke daftar'}
                                </button>
                            </div>
                        </form>
                    </section>
                ) : (
                    <p className="mt-6 rounded-lg border border-[#C5A059] bg-[#FFEFD7] p-4 text-sm text-[#412D00] dark:bg-[#3A3325] dark:text-[#F0D9A5]">
                        Akses lihat saja. Hubungi pemilik atau editor acara
                        untuk menambah atau menghapus tamu.
                    </p>
                )}
            </main>
        </>
    );
}
