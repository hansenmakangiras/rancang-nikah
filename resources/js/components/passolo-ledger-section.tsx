import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';

export type PassoloGiftEntry = {
    id: number;
    guest_name: string;
    gift_type: 'cash' | 'item';
    amount: number | null;
    description: string | null;
    received_on: string;
};

type Props = {
    entries: PassoloGiftEntry[];
    storeUrl: string;
    csrfToken: string;
    today: string;
    canEdit: boolean;
    onSaved: () => void;
};

const amountFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const inputClassName =
    'min-h-12 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-base text-[#1B1C1A] hover:border-[#0F5132] active:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2 dark:border-[#8A8A83] dark:bg-input/30 dark:text-foreground dark:hover:border-[#C5A059] dark:focus-visible:ring-offset-background';

function formatDate(value: string): string {
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(`${value}T00:00:00`));
}

export default function PassoloLedgerSection({
    entries,
    storeUrl,
    csrfToken,
    today,
    canEdit,
    onSaved,
}: Props) {
    const form = useForm({
        guest_name: '',
        gift_type: 'cash' as 'cash' | 'item',
        amount: '',
        description: '',
        received_on: today,
    });
    const fields: Record<string, { id: string; label: string }> = {
        guest_name: { id: 'passolo-guest-name', label: 'Nama pemberi' },
        gift_type: { id: 'passolo-gift-type-cash', label: 'Jenis sumbangan' },
        amount: { id: 'passolo-amount', label: 'Jumlah uang' },
        description: {
            id:
                form.data.gift_type === 'cash'
                    ? 'passolo-cash-description'
                    : 'passolo-description',
            label:
                form.data.gift_type === 'cash'
                    ? 'Catatan'
                    : 'Barang atau keterangan',
        },
        received_on: { id: 'passolo-date', label: 'Tanggal diterima' },
    };
    const errors = Object.entries(form.errors).filter(
        ([field, message]) => message && fields[field],
    );

    useEffect(() => {
        if (form.hasErrors) {
            document.getElementById('passolo-form-errors')?.focus();
        }
    }, [form.hasErrors]);

    return (
        <section
            aria-labelledby="passolo-title"
            className="grid min-w-0 gap-4 rounded-xl border border-[#D5CFC4] bg-white p-5 dark:border-border dark:bg-card"
        >
            <header>
                <h2
                    id="passolo-title"
                    className="text-2xl font-semibold text-[#0F5132] dark:text-[#E6F0EB]"
                    style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                >
                    Buku tamu & Passolo
                </h2>
                <p className="mt-1 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                    Catat pemberi dan bentuk sumbangan. Passolo uang otomatis
                    masuk ke saldo kas, sedangkan barang dicatat tanpa nilai
                    rupiah.
                </p>
            </header>

            <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]">
                <div className="grid content-start gap-3">
                    <h3 className="text-base font-semibold text-[#1B1C1A] dark:text-foreground">
                        Catatan sumbangan
                    </h3>
                    {entries.length === 0 ? (
                        <p className="rounded-md bg-[#F5F2EC] p-4 text-sm leading-6 text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                            Belum ada catatan Passolo. Tambahkan nama pemberi
                            dan sumbangan pertama di samping.
                        </p>
                    ) : (
                        <ul className="grid min-w-0 gap-3">
                            {entries.map((entry) => (
                                <li
                                    key={entry.id}
                                    className="flex min-w-0 flex-col gap-2 rounded-lg border border-[#D5CFC4] p-4 sm:flex-row sm:items-start sm:justify-between dark:border-border"
                                >
                                    <div className="min-w-0">
                                        <p className="font-semibold break-words text-[#1B1C1A] dark:text-foreground">
                                            {entry.guest_name}
                                        </p>
                                        <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                            {entry.gift_type === 'cash'
                                                ? 'Uang / amplop'
                                                : entry.description || 'Barang'}
                                            {' · '}
                                            {formatDate(entry.received_on)}
                                        </p>
                                    </div>
                                    {entry.gift_type === 'cash' &&
                                    entry.amount !== null ? (
                                        <p className="font-semibold break-words text-[#0F5132] tabular-nums sm:text-right dark:text-[#E6F0EB]">
                                            {amountFormatter.format(
                                                entry.amount,
                                            )}
                                        </p>
                                    ) : (
                                        <span className="w-fit rounded-md bg-[#FFEFD7] px-3 py-1 text-sm font-semibold text-[#412D00] dark:bg-[#412D00] dark:text-[#FFEFD7]">
                                            Barang
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {canEdit ? (
                    <form
                        action={storeUrl}
                        method="post"
                        aria-labelledby="passolo-form-title"
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post(storeUrl, {
                                preserveScroll: true,
                                onSuccess: () => {
                                    form.reset();
                                    onSaved();
                                },
                            });
                        }}
                        className="grid content-start gap-4 rounded-lg border border-[#D5CFC4] p-4 dark:border-border"
                    >
                        <h3
                            id="passolo-form-title"
                            className="text-base font-semibold text-[#1B1C1A] dark:text-foreground"
                        >
                            Tambah sumbangan
                        </h3>
                        <input type="hidden" name="_token" value={csrfToken} />

                        {errors.length > 0 ? (
                            <div
                                id="passolo-form-errors"
                                role="alert"
                                tabIndex={-1}
                                aria-labelledby="passolo-error-title"
                                className="grid gap-2 rounded-md border border-[#BA1A1A] bg-[#FFDAD6] p-4 text-sm text-[#93000A] focus:ring-2 focus:ring-[#0F5132] focus:ring-offset-2 dark:border-[#FFB4AB] dark:bg-[#551E22] dark:text-[#FFEDEC] dark:focus:ring-offset-background"
                            >
                                <p
                                    id="passolo-error-title"
                                    className="font-semibold"
                                >
                                    Periksa catatan sumbangan
                                </p>
                                <ul className="grid gap-1">
                                    {errors.map(([field, message]) => (
                                        <li key={field}>
                                            <a
                                                href={`#${fields[field].id}`}
                                                className="inline-flex min-h-11 items-center underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132]"
                                            >
                                                {fields[field].label}: {message}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : null}

                        <div className="grid gap-1.5">
                            <label
                                htmlFor="passolo-guest-name"
                                className="text-sm font-semibold"
                            >
                                Nama pemberi <span aria-hidden="true">*</span>
                            </label>
                            <input
                                id="passolo-guest-name"
                                name="guest_name"
                                type="text"
                                autoComplete="name"
                                maxLength={255}
                                required
                                value={form.data.guest_name}
                                onChange={(event) => {
                                    form.setData(
                                        'guest_name',
                                        event.target.value,
                                    );
                                    form.clearErrors('guest_name');
                                }}
                                aria-invalid={Boolean(form.errors.guest_name)}
                                aria-describedby={
                                    form.errors.guest_name
                                        ? 'passolo-guest-name-error'
                                        : undefined
                                }
                                className={inputClassName}
                            />
                            {form.errors.guest_name ? (
                                <p
                                    id="passolo-guest-name-error"
                                    className="text-sm font-medium text-[#BA1A1A] dark:text-[#FFB4AB]"
                                >
                                    {form.errors.guest_name}
                                </p>
                            ) : null}
                        </div>

                        <fieldset
                            aria-invalid={Boolean(form.errors.gift_type)}
                            aria-describedby={
                                form.errors.gift_type
                                    ? 'passolo-gift-type-error'
                                    : undefined
                            }
                            className="grid gap-2"
                        >
                            <legend className="mb-1 text-sm font-semibold">
                                Jenis sumbangan{' '}
                                <span aria-hidden="true">*</span>
                            </legend>
                            <div className="grid gap-2 sm:grid-cols-2">
                                {[
                                    { value: 'cash', label: 'Uang / amplop' },
                                    { value: 'item', label: 'Barang' },
                                ].map((choice, index) => {
                                    const id = `passolo-gift-type-${choice.value}`;

                                    return (
                                        <label
                                            key={choice.value}
                                            htmlFor={id}
                                            className="flex min-h-11 min-w-0 items-center gap-3 rounded-md border border-[#737874] bg-white px-3 py-2 text-sm text-[#1B1C1A] transition-colors focus-within:ring-2 focus-within:ring-[#0F5132] hover:bg-[#F5F2EC] active:bg-[#E8E4DA] motion-reduce:transition-none dark:border-[#8A8A83] dark:bg-input/30 dark:text-foreground dark:focus-within:ring-[#C5A059] dark:hover:bg-accent dark:active:bg-muted"
                                        >
                                            <input
                                                id={id}
                                                name="gift_type"
                                                type="radio"
                                                value={choice.value}
                                                required={index === 0}
                                                checked={
                                                    form.data.gift_type ===
                                                    choice.value
                                                }
                                                onChange={() => {
                                                    form.setData(
                                                        'gift_type',
                                                        choice.value as
                                                            | 'cash'
                                                            | 'item',
                                                    );
                                                    form.clearErrors(
                                                        'gift_type',
                                                        'amount',
                                                        'description',
                                                    );
                                                }}
                                                aria-invalid={Boolean(
                                                    form.errors.gift_type,
                                                )}
                                                aria-describedby={
                                                    form.errors.gift_type
                                                        ? 'passolo-gift-type-error'
                                                        : undefined
                                                }
                                                className="size-4 shrink-0 accent-[#0F5132] dark:accent-[#C5A059]"
                                            />
                                            <span className="min-w-0 break-words">
                                                {choice.label}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                            {form.errors.gift_type ? (
                                <p
                                    id="passolo-gift-type-error"
                                    className="text-sm font-medium text-[#BA1A1A] dark:text-[#FFB4AB]"
                                >
                                    {form.errors.gift_type}
                                </p>
                            ) : null}
                        </fieldset>

                        {form.data.gift_type === 'cash' ? (
                            <div className="grid gap-1.5">
                                <label
                                    htmlFor="passolo-amount"
                                    className="text-sm font-semibold"
                                >
                                    Jumlah uang (rupiah){' '}
                                    <span aria-hidden="true">*</span>
                                </label>
                                <input
                                    id="passolo-amount"
                                    name="amount"
                                    type="number"
                                    inputMode="numeric"
                                    min={1}
                                    max={999999999999}
                                    step={1}
                                    required
                                    value={form.data.amount}
                                    onChange={(event) => {
                                        form.setData(
                                            'amount',
                                            event.target.value,
                                        );
                                        form.clearErrors('amount');
                                    }}
                                    aria-invalid={Boolean(form.errors.amount)}
                                    aria-describedby={
                                        form.errors.amount
                                            ? 'passolo-amount-error'
                                            : undefined
                                    }
                                    className={inputClassName}
                                />
                                {form.errors.amount ? (
                                    <p
                                        id="passolo-amount-error"
                                        className="text-sm font-medium text-[#BA1A1A] dark:text-[#FFB4AB]"
                                    >
                                        {form.errors.amount}
                                    </p>
                                ) : null}
                            </div>
                        ) : (
                            <div className="grid gap-1.5">
                                <label
                                    htmlFor="passolo-description"
                                    className="text-sm font-semibold"
                                >
                                    Nama barang / keterangan{' '}
                                    <span aria-hidden="true">*</span>
                                </label>
                                <input
                                    id="passolo-description"
                                    name="description"
                                    type="text"
                                    maxLength={1000}
                                    required
                                    value={form.data.description}
                                    onChange={(event) => {
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        );
                                        form.clearErrors('description');
                                    }}
                                    aria-invalid={Boolean(
                                        form.errors.description,
                                    )}
                                    aria-describedby={
                                        form.errors.description
                                            ? 'passolo-description-error'
                                            : undefined
                                    }
                                    className={inputClassName}
                                />
                                {form.errors.description ? (
                                    <p
                                        id="passolo-description-error"
                                        className="text-sm font-medium text-[#BA1A1A] dark:text-[#FFB4AB]"
                                    >
                                        {form.errors.description}
                                    </p>
                                ) : null}
                            </div>
                        )}

                        {form.data.gift_type === 'cash' ? (
                            <div className="grid gap-1.5">
                                <label
                                    htmlFor="passolo-cash-description"
                                    className="text-sm font-semibold"
                                >
                                    Catatan (opsional)
                                </label>
                                <input
                                    id="passolo-cash-description"
                                    name="description"
                                    type="text"
                                    maxLength={1000}
                                    value={form.data.description}
                                    onChange={(event) => {
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        );
                                        form.clearErrors('description');
                                    }}
                                    aria-invalid={Boolean(
                                        form.errors.description,
                                    )}
                                    aria-describedby={
                                        form.errors.description
                                            ? 'passolo-cash-description-error'
                                            : undefined
                                    }
                                    className={inputClassName}
                                />
                                {form.errors.description ? (
                                    <p
                                        id="passolo-cash-description-error"
                                        className="text-sm font-medium text-[#BA1A1A] dark:text-[#FFB4AB]"
                                    >
                                        {form.errors.description}
                                    </p>
                                ) : null}
                            </div>
                        ) : null}

                        <div className="grid gap-1.5">
                            <label
                                htmlFor="passolo-date"
                                className="text-sm font-semibold"
                            >
                                Tanggal diterima{' '}
                                <span aria-hidden="true">*</span>
                            </label>
                            <input
                                id="passolo-date"
                                name="received_on"
                                type="date"
                                required
                                value={form.data.received_on}
                                onChange={(event) => {
                                    form.setData(
                                        'received_on',
                                        event.target.value,
                                    );
                                    form.clearErrors('received_on');
                                }}
                                aria-invalid={Boolean(form.errors.received_on)}
                                aria-describedby={
                                    form.errors.received_on
                                        ? 'passolo-date-error'
                                        : undefined
                                }
                                className={inputClassName}
                            />
                            {form.errors.received_on ? (
                                <p
                                    id="passolo-date-error"
                                    className="text-sm font-medium text-[#BA1A1A] dark:text-[#FFB4AB]"
                                >
                                    {form.errors.received_on}
                                </p>
                            ) : null}
                        </div>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0A3622] focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2 active:bg-[#0A3622] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none dark:focus-visible:ring-offset-background"
                        >
                            {form.processing
                                ? 'Menyimpan sumbangan…'
                                : 'Simpan Passolo'}
                        </button>
                    </form>
                ) : (
                    <p className="rounded-lg bg-[#F5F2EC] p-4 text-sm leading-6 text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                        Akses lihat saja. Pemilik atau editor acara dapat
                        menambah catatan Passolo.
                    </p>
                )}
            </div>
        </section>
    );
}
