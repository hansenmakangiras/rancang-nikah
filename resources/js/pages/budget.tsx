import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import PassoloLedgerSection, {
    type PassoloGiftEntry,
} from '@/components/passolo-ledger-section';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type Project = {
    id: number;
    name: string;
    concept: 'adat' | 'modern' | 'hybrid';
    event_date: string | null;
};

type Summary = {
    income: number;
    expenses: number;
    balance: number;
    planned: number;
};

type BudgetCategory = {
    value: string;
    label: string;
};

type BudgetItem = {
    id: number;
    category: string;
    item_name: string;
    estimated_amount: number;
    actual_amount: number;
    is_paid: boolean;
};

type CashEntry = {
    id: number;
    type: 'income' | 'expense';
    source: string | null;
    description: string | null;
    amount: number;
    occurred_on: string;
    budget_item_name: string | null;
};

type PaginationLink = {
    url: string | null;
    active: boolean;
};

type PaginatedEntries = {
    data: CashEntry[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
};

type Props = {
    project: Project;
    summary: Summary;
    budgetItems: BudgetItem[];
    cashEntries: PaginatedEntries;
    guestGifts: PassoloGiftEntry[];
    budgetCategories: BudgetCategory[];
    incomeSources: BudgetCategory[];
    budgetItemUrl: string;
    cashEntryUrl: string;
    passoloUrl: string;
    reportUrl: string;
    dashboardUrl: string;
    canEdit: boolean;
    csrfToken: string;
    today: string;
};

const amountFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const conceptLabels: Record<Project['concept'], string> = {
    adat: 'Adat',
    modern: 'Modern / Nasional',
    hybrid: 'Hybrid',
};

const inputClassName =
    'min-h-12 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-base text-[#1B1C1A] hover:border-[#0F5132] active:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#8A8A83] dark:bg-input/30 dark:text-foreground dark:hover:border-[#C5A059] dark:focus-visible:ring-offset-background';

const cardClassName =
    'min-w-0 rounded-xl border border-[#D5CFC4] bg-white p-5 dark:border-border dark:bg-card';

function formatDate(value: string): string {
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(`${value}T00:00:00`));
}

function FieldError({ id, message }: { id: string; message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <p
            id={id}
            className="text-sm font-medium text-[#BA1A1A] dark:text-[#FFB4AB]"
        >
            {message}
        </p>
    );
}

function ErrorSummary({
    id,
    title,
    errors,
    fields,
}: {
    id: string;
    title: string;
    errors: Record<string, string>;
    fields: Record<string, { id: string; label: string }>;
}) {
    const entries = Object.entries(errors).filter(
        ([field, message]) => message && fields[field],
    );

    if (entries.length === 0) {
        return null;
    }

    return (
        <div
            id={id}
            role="alert"
            tabIndex={-1}
            aria-labelledby={`${id}-title`}
            className="grid gap-2 rounded-md border border-[#BA1A1A] bg-[#FFDAD6] p-4 text-sm text-[#93000A] focus:ring-2 focus:ring-[#0F5132] focus:ring-offset-2 dark:border-[#FFB4AB] dark:bg-[#551E22] dark:text-[#FFEDEC] dark:focus:ring-offset-background"
        >
            <h3 id={`${id}-title`} className="font-semibold">
                {title}
            </h3>
            <ul className="grid gap-1">
                {entries.map(([field, message]) => (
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
    );
}

function SummaryCard({
    label,
    amount,
    detail,
    highlight = false,
}: {
    label: string;
    amount: number;
    detail: string;
    highlight?: boolean;
}) {
    return (
        <article
            className={`${cardClassName} flex flex-col gap-2 ${highlight ? 'border-[#C5A059] dark:border-[#C5A059]' : ''}`}
        >
            <h2 className="text-sm font-semibold text-[#4A4E4B] dark:text-muted-foreground">
                {label}
            </h2>
            <p className="text-2xl leading-tight font-semibold break-words text-[#0F5132] tabular-nums sm:text-3xl dark:text-[#E6F0EB]">
                {amountFormatter.format(amount)}
            </p>
            <p className="text-sm leading-5 text-[#4A4E4B] dark:text-muted-foreground">
                {detail}
            </p>
        </article>
    );
}

export default function BudgetPage({
    project,
    summary,
    budgetItems,
    cashEntries,
    budgetCategories,
    incomeSources,
    budgetItemUrl,
    cashEntryUrl,
    passoloUrl,
    reportUrl,
    dashboardUrl,
    canEdit,
    csrfToken,
    today,
    guestGifts,
}: Props) {
    const [notice, setNotice] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const budgetForm = useForm({
        category: budgetCategories[0]?.value ?? 'gedung_dekorasi',
        item_name: '',
        estimated_amount: '',
    });
    const incomeForm = useForm({
        type: 'income' as const,
        source: incomeSources[0]?.value ?? 'dui_menre',
        description: '',
        amount: '',
        occurred_on: today,
    });
    const expenseForm = useForm({
        type: 'expense' as const,
        budget_item_id: '',
        description: '',
        amount: '',
        occurred_on: today,
    });

    useEffect(() => {
        if (budgetForm.hasErrors) {
            document.getElementById('budget-form-errors')?.focus();
        }
    }, [budgetForm.hasErrors]);

    useEffect(() => {
        if (incomeForm.hasErrors) {
            document.getElementById('income-form-errors')?.focus();
        }
    }, [incomeForm.hasErrors]);

    useEffect(() => {
        if (expenseForm.hasErrors) {
            document.getElementById('expense-form-errors')?.focus();
        }
    }, [expenseForm.hasErrors]);

    const previousLink = cashEntries.links[0];
    const nextLink = cashEntries.links[cashEntries.links.length - 1];
    const visibleBudgetItems = budgetItems.filter(
        (item) => categoryFilter === 'all' || item.category === categoryFilter,
    );
    const whatsappText = [
        `Ringkasan kas ${project.name || 'acara'}`,
        `Dana masuk: ${amountFormatter.format(summary.income)}`,
        `Pengeluaran: ${amountFormatter.format(summary.expenses)}`,
        `Saldo kas: ${amountFormatter.format(summary.balance)}`,
        `Rencana anggaran: ${amountFormatter.format(summary.planned)}`,
    ].join('\n');
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

    return (
        <>
            <Head title="Anggaran & Kas" />
            <div
                className="workspace-page flex min-w-0 flex-1 flex-col gap-7 bg-[#FAF8F5] p-4 text-[#1B1C1A] sm:p-6 lg:p-8 dark:bg-background dark:text-foreground"
                style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
            >
                <header className="flex min-w-0 flex-col gap-4 border-b border-[#D5CFC4] pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-border">
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#775A19] dark:text-[#C5A059]">
                            {project.name || 'Rencana acara'}
                        </p>
                        <h1
                            className="mt-1 text-3xl leading-tight font-semibold break-words text-[#0F5132] sm:text-4xl dark:text-[#E6F0EB]"
                            style={{
                                fontFamily:
                                    '"Playfair Display", Georgia, serif',
                            }}
                        >
                            Anggaran & Kas
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                            Catat dana masuk dan pembayaran agar rencana biaya
                            serta saldo acara selalu terlihat.
                        </p>
                        <p className="mt-2 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                            {conceptLabels[project.concept]}
                            {project.event_date
                                ? ` · ${formatDate(project.event_date)}`
                                : ''}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <a
                            href={reportUrl}
                            download
                            className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#737874] bg-white px-4 py-2 text-sm font-semibold text-[#1B1C1A] transition-colors hover:bg-[#F5F2EC] focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2 active:bg-[#E8E4DA] motion-reduce:transition-none dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-accent dark:focus-visible:ring-offset-background dark:active:bg-muted"
                        >
                            Unduh laporan kas PDF
                        </a>
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#15803D] bg-[#DCFCE7] px-4 py-2 text-sm font-semibold text-[#14532D] transition-colors hover:bg-[#BBF7D0] focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2 active:bg-[#86EFAC] motion-reduce:transition-none dark:border-[#15803D] dark:bg-[#14532D] dark:text-[#DCFCE7] dark:hover:bg-[#166534] dark:focus-visible:ring-offset-background dark:active:bg-[#15803D]"
                        >
                            Bagikan ringkasan WhatsApp
                        </a>
                        <Link
                            href={dashboardUrl}
                            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-[#737874] bg-white px-4 py-2 text-sm font-semibold text-[#1B1C1A] transition-colors hover:bg-[#F5F2EC] focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2 active:bg-[#E8E4DA] motion-reduce:transition-none dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-accent dark:focus-visible:ring-offset-background dark:active:bg-muted"
                        >
                            Kembali ke daftar acara
                        </Link>
                    </div>
                </header>

                {notice ? (
                    <p
                        role="status"
                        aria-live="polite"
                        className="rounded-md border border-[#15803D] bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#14532D] dark:border-[#15803D] dark:bg-[#14532D] dark:text-[#DCFCE7]"
                    >
                        {notice}
                    </p>
                ) : null}

                {!canEdit && (
                    <p className="rounded-md border border-[#C5A059] bg-[#FFEFD7] px-4 py-3 text-sm text-[#412D00] dark:bg-[#3A3325] dark:text-[#F0D9A5]">
                        Anda memiliki akses lihat saja. Perubahan anggaran dan
                        kas hanya dapat dilakukan pemilik atau editor acara.
                    </p>
                )}

                <section
                    aria-label="Ringkasan keuangan"
                    className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3"
                >
                    <SummaryCard
                        label="Dana masuk"
                        amount={summary.income}
                        detail="Pemasukan yang sudah dicatat untuk acara ini."
                    />
                    <SummaryCard
                        label="Pengeluaran tercatat"
                        amount={summary.expenses}
                        detail="Pembayaran yang sudah masuk ke buku kas."
                    />
                    <SummaryCard
                        label={
                            summary.balance < 0
                                ? 'Kekurangan kas'
                                : 'Saldo kas tersedia'
                        }
                        amount={Math.abs(summary.balance)}
                        detail="Dana masuk dikurangi seluruh pengeluaran tercatat."
                        highlight
                    />
                </section>

                <p className="-mt-4 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                    Total rencana anggaran:{' '}
                    <strong className="font-semibold text-[#1B1C1A] tabular-nums dark:text-foreground">
                        {amountFormatter.format(summary.planned)}
                    </strong>
                </p>

                <section
                    aria-labelledby="budget-title"
                    className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]"
                >
                    <div
                        className={`${cardClassName} grid content-start gap-4`}
                    >
                        <div>
                            <h2
                                id="budget-title"
                                className="text-2xl font-semibold text-[#0F5132] dark:text-[#E6F0EB]"
                                style={{
                                    fontFamily:
                                        '"Playfair Display", Georgia, serif',
                                }}
                            >
                                Pos anggaran
                            </h2>
                            <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                Realisasi tiap pos diperbarui saat pengeluaran
                                dicatat.
                            </p>
                            <search
                                aria-label="Filter pos anggaran"
                                className="mt-4 grid max-w-sm gap-1.5"
                            >
                                <label
                                    htmlFor="budget-category-filter"
                                    className="text-sm font-semibold"
                                >
                                    Filter kategori
                                </label>
                                <Select
                                    value={categoryFilter}
                                    onValueChange={setCategoryFilter}
                                >
                                    <SelectTrigger
                                        id="budget-category-filter"
                                        size="lg"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="Semua kategori" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Semua kategori
                                        </SelectItem>
                                        {budgetCategories.map((category) => (
                                            <SelectItem
                                                key={category.value}
                                                value={category.value}
                                            >
                                                {category.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </search>
                        </div>

                        {budgetItems.length === 0 ? (
                            <p className="rounded-md bg-[#F5F2EC] p-4 text-sm leading-6 text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                                Belum ada pos anggaran. Tambahkan rencana biaya
                                di samping sebelum mencatat pembayaran.
                            </p>
                        ) : visibleBudgetItems.length === 0 ? (
                            <p className="rounded-md bg-[#F5F2EC] p-4 text-sm leading-6 text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                                Tidak ada pos dalam kategori ini. Pilih kategori
                                lain atau tampilkan semua kategori.
                            </p>
                        ) : (
                            <ul className="grid min-w-0 gap-3">
                                {visibleBudgetItems.map((item) => {
                                    const progress =
                                        item.estimated_amount > 0
                                            ? Math.min(
                                                  100,
                                                  Math.round(
                                                      (item.actual_amount /
                                                          item.estimated_amount) *
                                                          100,
                                                  ),
                                              )
                                            : item.actual_amount > 0
                                              ? 100
                                              : 0;
                                    const status =
                                        item.actual_amount >
                                        item.estimated_amount
                                            ? 'Melebihi rencana'
                                            : item.is_paid
                                              ? 'Lunas'
                                              : item.actual_amount > 0
                                                ? 'Dibayar sebagian'
                                                : 'Belum dibayar';

                                    return (
                                        <li
                                            key={item.id}
                                            className="min-w-0 rounded-lg border border-[#D5CFC4] p-4 dark:border-border"
                                        >
                                            <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                                <div className="min-w-0">
                                                    <h3 className="font-semibold break-words text-[#1B1C1A] dark:text-foreground">
                                                        {item.item_name}
                                                    </h3>
                                                    <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                                        {budgetCategories.find(
                                                            (category) =>
                                                                category.value ===
                                                                item.category,
                                                        )?.label ??
                                                            item.category}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${item.actual_amount > item.estimated_amount ? 'bg-[#FFEDEC] text-[#551E22] dark:bg-[#551E22] dark:text-[#FFEDEC]' : item.is_paid ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-[#14532D] dark:text-[#DCFCE7]' : 'bg-[#FFEFD7] text-[#412D00] dark:bg-[#412D00] dark:text-[#FFEFD7]'}`}
                                                >
                                                    {status}
                                                </span>
                                            </div>
                                            <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                                                <p className="text-[#4A4E4B] dark:text-muted-foreground">
                                                    Rencana:{' '}
                                                    <strong className="text-[#1B1C1A] tabular-nums dark:text-foreground">
                                                        {amountFormatter.format(
                                                            item.estimated_amount,
                                                        )}
                                                    </strong>
                                                </p>
                                                <p className="text-[#4A4E4B] sm:text-right dark:text-muted-foreground">
                                                    Terpakai:{' '}
                                                    <strong className="text-[#0F5132] tabular-nums dark:text-[#E6F0EB]">
                                                        {amountFormatter.format(
                                                            item.actual_amount,
                                                        )}
                                                    </strong>
                                                </p>
                                            </div>
                                            <div
                                                role="progressbar"
                                                aria-label={`Realisasi ${item.item_name}`}
                                                aria-valuemin={0}
                                                aria-valuemax={100}
                                                aria-valuenow={progress}
                                                className="mt-3 h-2 overflow-hidden rounded-full bg-[#E8E4DA] dark:bg-muted"
                                            >
                                                <div
                                                    className="h-full rounded-full bg-[#0F5132] dark:bg-[#C5A059]"
                                                    style={{
                                                        width: `${progress}%`,
                                                    }}
                                                />
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>

                    {canEdit && (
                        <section
                            aria-labelledby="new-budget-title"
                            className={`${cardClassName} grid content-start gap-4`}
                        >
                            <div>
                                <h2
                                    id="new-budget-title"
                                    className="text-xl font-semibold text-[#0F5132] dark:text-[#E6F0EB]"
                                    style={{
                                        fontFamily:
                                            '"Playfair Display", Georgia, serif',
                                    }}
                                >
                                    Tambah pos anggaran
                                </h2>
                                <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                    Masukkan rencana biaya sebelum pembayaran
                                    dilakukan.
                                </p>
                            </div>
                            <form
                                action={budgetItemUrl}
                                method="post"
                                aria-labelledby="new-budget-title"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    budgetForm.post(budgetItemUrl, {
                                        preserveScroll: true,
                                        onSuccess: () => {
                                            budgetForm.reset();
                                            setNotice(
                                                'Pos anggaran berhasil disimpan.',
                                            );
                                        },
                                    });
                                }}
                                className="grid gap-4"
                            >
                                <input
                                    type="hidden"
                                    name="_token"
                                    value={csrfToken}
                                />
                                <ErrorSummary
                                    id="budget-form-errors"
                                    title="Periksa pos anggaran"
                                    errors={budgetForm.errors}
                                    fields={{
                                        category: {
                                            id: `budget-category-${budgetCategories[0]?.value ?? 'choice'}`,
                                            label: 'Kategori',
                                        },
                                        item_name: {
                                            id: 'budget-item-name',
                                            label: 'Nama kebutuhan',
                                        },
                                        estimated_amount: {
                                            id: 'budget-estimate',
                                            label: 'Estimasi biaya',
                                        },
                                    }}
                                />
                                <fieldset
                                    id="budget-category"
                                    aria-describedby={
                                        budgetForm.errors.category
                                            ? 'budget-category-error'
                                            : undefined
                                    }
                                    className="grid gap-2"
                                >
                                    <legend className="mb-1 text-sm font-semibold">
                                        Kategori{' '}
                                        <span aria-hidden="true">*</span>
                                    </legend>
                                    <div className="grid gap-2 sm:grid-cols-2">
                                        {budgetCategories.map(
                                            (category, index) => {
                                                const id = `budget-category-${category.value}`;

                                                return (
                                                    <label
                                                        key={category.value}
                                                        htmlFor={id}
                                                        className="flex min-h-11 min-w-0 items-center gap-3 rounded-md border border-[#737874] bg-white px-3 py-2 text-sm text-[#1B1C1A] transition-colors focus-within:ring-2 focus-within:ring-[#0F5132] hover:bg-[#F5F2EC] active:bg-[#E8E4DA] motion-reduce:transition-none dark:border-[#8A8A83] dark:bg-input/30 dark:text-foreground dark:focus-within:ring-[#C5A059] dark:hover:bg-accent dark:active:bg-muted"
                                                    >
                                                        <input
                                                            id={id}
                                                            name="category"
                                                            type="radio"
                                                            value={
                                                                category.value
                                                            }
                                                            required={
                                                                index === 0
                                                            }
                                                            checked={
                                                                budgetForm.data
                                                                    .category ===
                                                                category.value
                                                            }
                                                            onChange={() => {
                                                                budgetForm.setData(
                                                                    'category',
                                                                    category.value,
                                                                );
                                                                budgetForm.clearErrors(
                                                                    'category',
                                                                );
                                                            }}
                                                            aria-invalid={Boolean(
                                                                budgetForm
                                                                    .errors
                                                                    .category,
                                                            )}
                                                            aria-describedby={
                                                                budgetForm
                                                                    .errors
                                                                    .category
                                                                    ? 'budget-category-error'
                                                                    : undefined
                                                            }
                                                            className="size-4 shrink-0 accent-[#0F5132] dark:accent-[#C5A059]"
                                                        />
                                                        <span className="min-w-0 break-words">
                                                            {category.label}
                                                        </span>
                                                    </label>
                                                );
                                            },
                                        )}
                                    </div>
                                    <FieldError
                                        id="budget-category-error"
                                        message={budgetForm.errors.category}
                                    />
                                </fieldset>
                                <div className="grid gap-1.5">
                                    <label
                                        htmlFor="budget-item-name"
                                        className="text-sm font-semibold"
                                    >
                                        Nama kebutuhan{' '}
                                        <span aria-hidden="true">*</span>
                                    </label>
                                    <input
                                        id="budget-item-name"
                                        name="item_name"
                                        type="text"
                                        autoComplete="off"
                                        maxLength={255}
                                        required
                                        value={budgetForm.data.item_name}
                                        onChange={(event) => {
                                            budgetForm.setData(
                                                'item_name',
                                                event.target.value,
                                            );
                                            budgetForm.clearErrors('item_name');
                                        }}
                                        aria-invalid={Boolean(
                                            budgetForm.errors.item_name,
                                        )}
                                        aria-describedby={
                                            budgetForm.errors.item_name
                                                ? 'budget-item-name-error'
                                                : undefined
                                        }
                                        className={inputClassName}
                                    />
                                    <FieldError
                                        id="budget-item-name-error"
                                        message={budgetForm.errors.item_name}
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <label
                                        htmlFor="budget-estimate"
                                        className="text-sm font-semibold"
                                    >
                                        Estimasi biaya (rupiah){' '}
                                        <span aria-hidden="true">*</span>
                                    </label>
                                    <input
                                        id="budget-estimate"
                                        name="estimated_amount"
                                        type="number"
                                        inputMode="numeric"
                                        min={1}
                                        max={999999999999}
                                        step={1}
                                        required
                                        value={budgetForm.data.estimated_amount}
                                        onChange={(event) => {
                                            budgetForm.setData(
                                                'estimated_amount',
                                                event.target.value,
                                            );
                                            budgetForm.clearErrors(
                                                'estimated_amount',
                                            );
                                        }}
                                        aria-invalid={Boolean(
                                            budgetForm.errors.estimated_amount,
                                        )}
                                        aria-describedby={
                                            budgetForm.errors.estimated_amount
                                                ? 'budget-estimate-error'
                                                : undefined
                                        }
                                        className={inputClassName}
                                    />
                                    <FieldError
                                        id="budget-estimate-error"
                                        message={
                                            budgetForm.errors.estimated_amount
                                        }
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={budgetForm.processing}
                                    className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0A3622] focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2 active:bg-[#0A3622] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none dark:focus-visible:ring-offset-background"
                                >
                                    {budgetForm.processing
                                        ? 'Menyimpan pos…'
                                        : 'Simpan pos anggaran'}
                                </button>
                            </form>
                        </section>
                    )}
                </section>

                {canEdit ? (
                    <div className="grid min-w-0 gap-4 lg:grid-cols-2">
                        <section
                            className={`${cardClassName} grid content-start gap-4`}
                        >
                            <div>
                                <h2
                                    id="cash-entry-title"
                                    className="text-xl font-semibold text-[#0F5132] dark:text-[#E6F0EB]"
                                    style={{
                                        fontFamily:
                                            '"Playfair Display", Georgia, serif',
                                    }}
                                >
                                    Catat dana masuk
                                </h2>
                                <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                    Catat Dui Menre, tabungan, Passolo, atau
                                    sumber lainnya.
                                </p>
                            </div>
                            <form
                                action={cashEntryUrl}
                                method="post"
                                aria-labelledby="cash-entry-title"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    incomeForm.post(cashEntryUrl, {
                                        preserveScroll: true,
                                        onSuccess: () => {
                                            incomeForm.reset();
                                            setNotice(
                                                'Dana masuk berhasil dicatat.',
                                            );
                                        },
                                    });
                                }}
                                className="grid gap-4"
                            >
                                <input
                                    type="hidden"
                                    name="type"
                                    value="income"
                                />
                                <input
                                    type="hidden"
                                    name="_token"
                                    value={csrfToken}
                                />
                                <ErrorSummary
                                    id="income-form-errors"
                                    title="Periksa dana masuk"
                                    errors={incomeForm.errors}
                                    fields={{
                                        source: {
                                            id: `income-source-${incomeSources[0]?.value ?? 'choice'}`,
                                            label: 'Sumber dana',
                                        },
                                        amount: {
                                            id: 'income-amount',
                                            label: 'Jumlah',
                                        },
                                        occurred_on: {
                                            id: 'income-date',
                                            label: 'Tanggal diterima',
                                        },
                                        description: {
                                            id: 'income-description',
                                            label: 'Keterangan',
                                        },
                                    }}
                                />
                                <fieldset
                                    id="income-source-group"
                                    aria-describedby={
                                        incomeForm.errors.source
                                            ? 'income-source-error'
                                            : undefined
                                    }
                                    className="grid gap-2"
                                >
                                    <legend className="mb-1 text-sm font-semibold">
                                        Sumber dana{' '}
                                        <span aria-hidden="true">*</span>
                                    </legend>
                                    <div className="grid gap-2 sm:grid-cols-2">
                                        {incomeSources.map((source, index) => {
                                            const id = `income-source-${source.value}`;

                                            return (
                                                <label
                                                    key={source.value}
                                                    htmlFor={id}
                                                    className="flex min-h-11 min-w-0 items-center gap-3 rounded-md border border-[#737874] bg-white px-3 py-2 text-sm text-[#1B1C1A] transition-colors focus-within:ring-2 focus-within:ring-[#0F5132] hover:bg-[#F5F2EC] active:bg-[#E8E4DA] motion-reduce:transition-none dark:border-[#8A8A83] dark:bg-input/30 dark:text-foreground dark:focus-within:ring-[#C5A059] dark:hover:bg-accent dark:active:bg-muted"
                                                >
                                                    <input
                                                        id={id}
                                                        name="source"
                                                        type="radio"
                                                        value={source.value}
                                                        required={index === 0}
                                                        checked={
                                                            incomeForm.data
                                                                .source ===
                                                            source.value
                                                        }
                                                        onChange={() => {
                                                            incomeForm.setData(
                                                                'source',
                                                                source.value,
                                                            );
                                                            incomeForm.clearErrors(
                                                                'source',
                                                            );
                                                        }}
                                                        aria-invalid={Boolean(
                                                            incomeForm.errors
                                                                .source,
                                                        )}
                                                        aria-describedby={
                                                            incomeForm.errors
                                                                .source
                                                                ? 'income-source-error'
                                                                : undefined
                                                        }
                                                        className="size-4 shrink-0 accent-[#0F5132] dark:accent-[#C5A059]"
                                                    />
                                                    <span className="min-w-0 break-words">
                                                        {source.label}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                    <FieldError
                                        id="income-source-error"
                                        message={incomeForm.errors.source}
                                    />
                                </fieldset>
                                <div className="grid gap-1.5">
                                    <label
                                        htmlFor="income-amount"
                                        className="text-sm font-semibold"
                                    >
                                        Jumlah (rupiah){' '}
                                        <span aria-hidden="true">*</span>
                                    </label>
                                    <input
                                        id="income-amount"
                                        name="amount"
                                        type="number"
                                        inputMode="numeric"
                                        min={1}
                                        max={999999999999}
                                        step={1}
                                        required
                                        value={incomeForm.data.amount}
                                        onChange={(event) => {
                                            incomeForm.setData(
                                                'amount',
                                                event.target.value,
                                            );
                                            incomeForm.clearErrors('amount');
                                        }}
                                        aria-invalid={Boolean(
                                            incomeForm.errors.amount,
                                        )}
                                        aria-describedby={
                                            incomeForm.errors.amount
                                                ? 'income-amount-error'
                                                : undefined
                                        }
                                        className={inputClassName}
                                    />
                                    <FieldError
                                        id="income-amount-error"
                                        message={incomeForm.errors.amount}
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <label
                                        htmlFor="income-date"
                                        className="text-sm font-semibold"
                                    >
                                        Tanggal diterima{' '}
                                        <span aria-hidden="true">*</span>
                                    </label>
                                    <input
                                        id="income-date"
                                        name="occurred_on"
                                        type="date"
                                        required
                                        value={incomeForm.data.occurred_on}
                                        onChange={(event) => {
                                            incomeForm.setData(
                                                'occurred_on',
                                                event.target.value,
                                            );
                                            incomeForm.clearErrors(
                                                'occurred_on',
                                            );
                                        }}
                                        aria-invalid={Boolean(
                                            incomeForm.errors.occurred_on,
                                        )}
                                        aria-describedby={
                                            incomeForm.errors.occurred_on
                                                ? 'income-date-error'
                                                : undefined
                                        }
                                        className={inputClassName}
                                    />
                                    <FieldError
                                        id="income-date-error"
                                        message={incomeForm.errors.occurred_on}
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <label
                                        htmlFor="income-description"
                                        className="text-sm font-semibold"
                                    >
                                        Keterangan (opsional)
                                    </label>
                                    <input
                                        id="income-description"
                                        name="description"
                                        type="text"
                                        maxLength={255}
                                        value={incomeForm.data.description}
                                        onChange={(event) => {
                                            incomeForm.setData(
                                                'description',
                                                event.target.value,
                                            );
                                            incomeForm.clearErrors(
                                                'description',
                                            );
                                        }}
                                        aria-invalid={Boolean(
                                            incomeForm.errors.description,
                                        )}
                                        aria-describedby={
                                            incomeForm.errors.description
                                                ? 'income-description-error'
                                                : undefined
                                        }
                                        className={inputClassName}
                                    />
                                    <FieldError
                                        id="income-description-error"
                                        message={incomeForm.errors.description}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={incomeForm.processing}
                                    className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0A3622] focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2 active:bg-[#0A3622] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none dark:focus-visible:ring-offset-background"
                                >
                                    {incomeForm.processing
                                        ? 'Menyimpan dana…'
                                        : 'Simpan dana masuk'}
                                </button>
                            </form>
                        </section>

                        <section
                            aria-labelledby="expense-title"
                            className={`${cardClassName} grid content-start gap-4`}
                        >
                            <div>
                                <h2
                                    id="expense-title"
                                    className="text-xl font-semibold text-[#0F5132] dark:text-[#E6F0EB]"
                                    style={{
                                        fontFamily:
                                            '"Playfair Display", Georgia, serif',
                                    }}
                                >
                                    Catat pengeluaran
                                </h2>
                                <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                    Setiap pembayaran harus terkait dengan pos
                                    anggaran.
                                </p>
                            </div>
                            {budgetItems.length === 0 ? (
                                <p className="rounded-md bg-[#F5F2EC] p-4 text-sm leading-6 text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                                    Tambahkan pos anggaran terlebih dahulu agar
                                    pengeluaran dapat dicatat pada kebutuhan
                                    yang tepat.
                                </p>
                            ) : null}
                            <form
                                action={cashEntryUrl}
                                method="post"
                                aria-labelledby="expense-title"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    expenseForm.post(cashEntryUrl, {
                                        preserveScroll: true,
                                        onSuccess: () => {
                                            expenseForm.reset();
                                            setNotice(
                                                'Pengeluaran berhasil dicatat.',
                                            );
                                        },
                                    });
                                }}
                                className="grid gap-4"
                            >
                                <input
                                    type="hidden"
                                    name="type"
                                    value="expense"
                                />
                                <input
                                    type="hidden"
                                    name="_token"
                                    value={csrfToken}
                                />
                                <ErrorSummary
                                    id="expense-form-errors"
                                    title="Periksa pengeluaran"
                                    errors={expenseForm.errors}
                                    fields={{
                                        budget_item_id: {
                                            id: 'expense-budget-item',
                                            label: 'Pos anggaran',
                                        },
                                        amount: {
                                            id: 'expense-amount',
                                            label: 'Jumlah dibayar',
                                        },
                                        occurred_on: {
                                            id: 'expense-date',
                                            label: 'Tanggal dibayar',
                                        },
                                        description: {
                                            id: 'expense-description',
                                            label: 'Keterangan pembayaran',
                                        },
                                    }}
                                />
                                <div className="grid gap-1.5">
                                    <label
                                        htmlFor="expense-budget-item"
                                        className="text-sm font-semibold"
                                    >
                                        Pos anggaran{' '}
                                        <span aria-hidden="true">*</span>
                                    </label>
                                    <Select
                                        name="budget_item_id"
                                        required
                                        disabled={budgetItems.length === 0}
                                        value={
                                            expenseForm.data.budget_item_id
                                                ? String(
                                                      expenseForm.data
                                                          .budget_item_id,
                                                  )
                                                : ''
                                        }
                                        onValueChange={(value) => {
                                            expenseForm.setData(
                                                'budget_item_id',
                                                value,
                                            );
                                            expenseForm.clearErrors(
                                                'budget_item_id',
                                            );
                                        }}
                                    >
                                        <SelectTrigger
                                            id="expense-budget-item"
                                            size="lg"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                expenseForm.errors
                                                    .budget_item_id,
                                            )}
                                            aria-describedby={
                                                expenseForm.errors
                                                    .budget_item_id
                                                    ? 'expense-budget-item-error'
                                                    : undefined
                                            }
                                        >
                                            <SelectValue placeholder="Pilih pos anggaran" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {budgetItems.map((item) => (
                                                <SelectItem
                                                    key={item.id}
                                                    value={String(item.id)}
                                                >
                                                    {item.item_name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FieldError
                                        id="expense-budget-item-error"
                                        message={
                                            expenseForm.errors.budget_item_id
                                        }
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <label
                                        htmlFor="expense-amount"
                                        className="text-sm font-semibold"
                                    >
                                        Jumlah dibayar (rupiah){' '}
                                        <span aria-hidden="true">*</span>
                                    </label>
                                    <input
                                        id="expense-amount"
                                        name="amount"
                                        type="number"
                                        inputMode="numeric"
                                        min={1}
                                        max={999999999999}
                                        step={1}
                                        required
                                        value={expenseForm.data.amount}
                                        onChange={(event) => {
                                            expenseForm.setData(
                                                'amount',
                                                event.target.value,
                                            );
                                            expenseForm.clearErrors('amount');
                                        }}
                                        aria-invalid={Boolean(
                                            expenseForm.errors.amount,
                                        )}
                                        aria-describedby={
                                            expenseForm.errors.amount
                                                ? 'expense-amount-error'
                                                : undefined
                                        }
                                        className={inputClassName}
                                    />
                                    <FieldError
                                        id="expense-amount-error"
                                        message={expenseForm.errors.amount}
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <label
                                        htmlFor="expense-date"
                                        className="text-sm font-semibold"
                                    >
                                        Tanggal dibayar{' '}
                                        <span aria-hidden="true">*</span>
                                    </label>
                                    <input
                                        id="expense-date"
                                        name="occurred_on"
                                        type="date"
                                        required
                                        value={expenseForm.data.occurred_on}
                                        onChange={(event) => {
                                            expenseForm.setData(
                                                'occurred_on',
                                                event.target.value,
                                            );
                                            expenseForm.clearErrors(
                                                'occurred_on',
                                            );
                                        }}
                                        aria-invalid={Boolean(
                                            expenseForm.errors.occurred_on,
                                        )}
                                        aria-describedby={
                                            expenseForm.errors.occurred_on
                                                ? 'expense-date-error'
                                                : undefined
                                        }
                                        className={inputClassName}
                                    />
                                    <FieldError
                                        id="expense-date-error"
                                        message={expenseForm.errors.occurred_on}
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <label
                                        htmlFor="expense-description"
                                        className="text-sm font-semibold"
                                    >
                                        Keterangan pembayaran (opsional)
                                    </label>
                                    <input
                                        id="expense-description"
                                        name="description"
                                        type="text"
                                        maxLength={255}
                                        value={expenseForm.data.description}
                                        onChange={(event) => {
                                            expenseForm.setData(
                                                'description',
                                                event.target.value,
                                            );
                                            expenseForm.clearErrors(
                                                'description',
                                            );
                                        }}
                                        aria-invalid={Boolean(
                                            expenseForm.errors.description,
                                        )}
                                        aria-describedby={
                                            expenseForm.errors.description
                                                ? 'expense-description-error'
                                                : undefined
                                        }
                                        className={inputClassName}
                                    />
                                    <FieldError
                                        id="expense-description-error"
                                        message={expenseForm.errors.description}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={
                                        expenseForm.processing ||
                                        budgetItems.length === 0
                                    }
                                    className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0A3622] focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2 active:bg-[#0A3622] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none dark:focus-visible:ring-offset-background"
                                >
                                    {expenseForm.processing
                                        ? 'Menyimpan pengeluaran…'
                                        : 'Simpan pengeluaran'}
                                </button>
                            </form>
                        </section>
                    </div>
                ) : null}

                <PassoloLedgerSection
                    entries={guestGifts}
                    storeUrl={passoloUrl}
                    csrfToken={csrfToken}
                    today={today}
                    canEdit={canEdit}
                    onSaved={() =>
                        setNotice('Sumbangan Passolo berhasil dicatat.')
                    }
                />

                <section
                    aria-labelledby="ledger-title"
                    className={`${cardClassName} grid gap-4`}
                >
                    <div>
                        <h2
                            id="ledger-title"
                            className="text-2xl font-semibold text-[#0F5132] dark:text-[#E6F0EB]"
                            style={{
                                fontFamily:
                                    '"Playfair Display", Georgia, serif',
                            }}
                        >
                            Riwayat kas
                        </h2>
                        <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                            {cashEntries.total === 0
                                ? 'Transaksi yang dicatat akan muncul di sini.'
                                : `${cashEntries.total} transaksi tercatat.`}
                        </p>
                    </div>

                    {cashEntries.data.length === 0 ? (
                        <p className="rounded-md bg-[#F5F2EC] p-4 text-sm leading-6 text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                            Belum ada transaksi kas. Catat dana masuk atau
                            pembayaran pertama untuk mulai mengisi riwayat.
                        </p>
                    ) : (
                        <ol className="grid min-w-0 gap-3">
                            {cashEntries.data.map((entry) => {
                                const isIncome = entry.type === 'income';
                                const title = isIncome
                                    ? (incomeSources.find(
                                          (source) =>
                                              source.value === entry.source,
                                      )?.label ??
                                      (entry.source === 'passolo'
                                          ? 'Passolo'
                                          : 'Pemasukan'))
                                    : (entry.budget_item_name ?? 'Pengeluaran');

                                return (
                                    <li
                                        key={entry.id}
                                        className="flex min-w-0 flex-col gap-2 rounded-lg border border-[#D5CFC4] p-4 sm:flex-row sm:items-start sm:justify-between dark:border-border"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-semibold break-words text-[#1B1C1A] dark:text-foreground">
                                                {title}
                                            </p>
                                            <p className="mt-1 text-sm break-words text-[#4A4E4B] dark:text-muted-foreground">
                                                {entry.description ||
                                                    (isIncome
                                                        ? 'Dana masuk'
                                                        : 'Pembayaran')}
                                                {' · '}
                                                {formatDate(entry.occurred_on)}
                                            </p>
                                            <span
                                                className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${isIncome ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-[#14532D] dark:text-[#DCFCE7]' : 'bg-[#FFEFD7] text-[#412D00] dark:bg-[#412D00] dark:text-[#FFEFD7]'}`}
                                            >
                                                {isIncome
                                                    ? 'Pemasukan'
                                                    : 'Pengeluaran'}
                                            </span>
                                        </div>
                                        <p
                                            className={`text-lg font-semibold break-words tabular-nums sm:text-right ${isIncome ? 'text-[#0F5132] dark:text-[#E6F0EB]' : 'text-[#7A1C24] dark:text-[#FFB4AB]'}`}
                                        >
                                            {isIncome ? '+' : '−'}{' '}
                                            {amountFormatter.format(
                                                entry.amount,
                                            )}
                                        </p>
                                    </li>
                                );
                            })}
                        </ol>
                    )}

                    {cashEntries.last_page > 1 ? (
                        <nav
                            aria-label="Halaman riwayat kas"
                            className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D5CFC4] pt-4 dark:border-border"
                        >
                            <span className="text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                Halaman {cashEntries.current_page} dari{' '}
                                {cashEntries.last_page}
                            </span>
                            <div className="flex gap-2">
                                {previousLink?.url ? (
                                    <Link
                                        href={previousLink.url}
                                        aria-label="Transaksi sebelumnya"
                                        className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#737874] px-4 text-sm font-semibold text-[#1B1C1A] transition-colors hover:bg-[#F5F2EC] focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2 active:bg-[#E8E4DA] motion-reduce:transition-none dark:border-border dark:text-foreground dark:hover:bg-accent dark:focus-visible:ring-offset-background dark:active:bg-muted"
                                    >
                                        Sebelumnya
                                    </Link>
                                ) : null}
                                {nextLink?.url ? (
                                    <Link
                                        href={nextLink.url}
                                        aria-label="Transaksi berikutnya"
                                        className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#737874] px-4 text-sm font-semibold text-[#1B1C1A] transition-colors hover:bg-[#F5F2EC] focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2 active:bg-[#E8E4DA] motion-reduce:transition-none dark:border-border dark:text-foreground dark:hover:bg-accent dark:focus-visible:ring-offset-background dark:active:bg-muted"
                                    >
                                        Berikutnya
                                    </Link>
                                ) : null}
                            </div>
                        </nav>
                    ) : null}
                </section>
            </div>
        </>
    );
}

BudgetPage.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
    ],
};
