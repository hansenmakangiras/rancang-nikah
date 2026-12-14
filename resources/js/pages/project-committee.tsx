import { Head, Link, router, useForm } from '@inertiajs/react';
import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent, KeyboardEvent } from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type Tab = 'shopping' | 'passolo';

type Project = {
    name: string;
    event_date: string | null;
    estimated_portions: number;
    role: string;
};

type Metrics = {
    guest_count: number;
    rsvp_responses: number;
    confirmed_pax: number;
    cash_total: number;
    days_until_event: number | null;
};

type Event = {
    id: number;
    name: string;
    date: string | null;
    start_time: string | null;
    end_time: string | null;
};

type ChecklistItem = {
    id: number;
    item_name: string;
    quantity: string | null;
    estimated_cost: number | null;
    is_checked: boolean;
    toggle_url: string;
    delete_url: string;
};

type Props = {
    project: Project;
    metrics: Metrics;
    events: Event[];
    checklist: ChecklistItem[];
    canEdit: boolean;
    urls: {
        summary: string;
        budget: string;
        rundown: string;
        guests: string;
        checklistStore: string;
        passolo: string;
        dashboard: string;
    };
    today: string;
    status: string | null;
};

type TaskForm = {
    item_name: string;
    quantity: string;
    estimated_cost: string;
};

type PassoloForm = {
    guest_name: string;
    gift_type: 'cash' | 'item';
    amount: string;
    description: string;
    received_on: string;
};

const focusStyle =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:focus-visible:outline-[#C5A059]';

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
    return value
        ? dateFormat.format(new Date(`${value}T00:00:00`))
        : 'Tanggal belum ditentukan';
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

function ChecklistRow({
    item,
    canEdit,
}: {
    item: ChecklistItem;
    canEdit: boolean;
}) {
    const [checked, setChecked] = useState(item.is_checked);
    const [deleting, setDeleting] = useState(false);
    const form = useForm({ is_checked: item.is_checked });

    function toggle(event: ChangeEvent<HTMLInputElement>) {
        const nextValue = event.target.checked;
        setChecked(nextValue);
        form.transform(() => ({ is_checked: nextValue }));
        form.patch(item.toggle_url, {
            preserveScroll: true,
            onError: () => setChecked(item.is_checked),
        });
    }

    function remove() {
        if (!window.confirm(`Hapus ${item.item_name} dari checklist?`)) {
            return;
        }

        setDeleting(true);
        router.delete(item.delete_url, {
            preserveScroll: true,
            onFinish: () => setDeleting(false),
        });
    }

    return (
        <li className="flex min-w-0 items-start gap-3 border-b border-[#D5CFC4] py-3 last:border-0 dark:border-border">
            <input
                id={`checklist-${item.id}`}
                type="checkbox"
                checked={checked}
                disabled={!canEdit || form.processing}
                onChange={toggle}
                className={`mt-1 size-5 shrink-0 accent-[#0F5132] disabled:cursor-not-allowed dark:accent-[#C5A059] ${focusStyle}`}
            />
            <label
                htmlFor={`checklist-${item.id}`}
                className={`min-w-0 flex-1 ${canEdit ? 'cursor-pointer' : 'cursor-not-allowed'} ${checked ? 'text-[#4A4E4B] line-through dark:text-muted-foreground' : 'text-[#1B1C1A] dark:text-foreground'}`}
            >
                <span className="font-medium break-words">
                    {item.item_name}
                </span>
                {item.quantity && (
                    <span className="ml-2 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                        {item.quantity}
                    </span>
                )}
                {item.estimated_cost !== null && (
                    <span className="mt-1 block text-xs text-[#4A4E4B] dark:text-muted-foreground">
                        Estimasi {currency.format(item.estimated_cost)}
                    </span>
                )}
            </label>
            {canEdit && (
                <button
                    type="button"
                    onClick={remove}
                    disabled={deleting}
                    className={`inline-flex min-h-11 shrink-0 items-center rounded-md px-2 text-sm font-semibold text-[#7A1C24] hover:bg-[#FFEDEC] active:bg-[#F4DCDD] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#F2C6C8] dark:hover:bg-[#47292A] ${focusStyle}`}
                >
                    Hapus
                </button>
            )}
        </li>
    );
}

export default function ProjectCommittee({
    project,
    metrics,
    events,
    checklist,
    canEdit,
    urls,
    today,
    status,
}: Props) {
    const [activeTab, setActiveTab] = useState<Tab>('shopping');
    const shoppingTab = useRef<HTMLButtonElement>(null);
    const passoloTab = useRef<HTMLButtonElement>(null);
    const taskForm = useForm<TaskForm>({
        item_name: '',
        quantity: '',
        estimated_cost: '',
    });
    const passoloForm = useForm<PassoloForm>({
        guest_name: '',
        gift_type: 'cash',
        amount: '',
        description: '',
        received_on: today,
    });

    const completedItems = checklist.filter((item) => item.is_checked).length;
    const totalEstimatedCost = checklist.reduce(
        (total, item) => total + (item.estimated_cost ?? 0),
        0,
    );
    const hasEstimatedCosts = checklist.some(
        (item) => item.estimated_cost !== null,
    );
    const shareText = [
        `Dasbor panitia: ${project.name}`,
        `Tanggal acara: ${displayDate(project.event_date)}`,
        `Konfirmasi RSVP: ${metrics.rsvp_responses} respons, ${metrics.confirmed_pax} tamu hadir`,
        `Checklist belanja: ${completedItems} dari ${checklist.length} selesai`,
        `Passolo tunai tercatat: ${currency.format(metrics.cash_total)}`,
    ].join('\n');
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

    function selectTab(tab: Tab) {
        setActiveTab(tab);
        requestAnimationFrame(() => {
            (tab === 'shopping' ? shoppingTab : passoloTab).current?.focus();
        });
    }

    function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            selectTab(activeTab === 'shopping' ? 'passolo' : 'shopping');
        } else if (event.key === 'Home') {
            event.preventDefault();
            selectTab('shopping');
        } else if (event.key === 'End') {
            event.preventDefault();
            selectTab('passolo');
        }
    }

    function addChecklistItem(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        taskForm.post(urls.checklistStore, {
            preserveScroll: true,
            onSuccess: () => taskForm.reset(),
        });
    }

    function addPassolo(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        passoloForm.post(urls.passolo, {
            preserveScroll: true,
            onSuccess: () =>
                passoloForm.reset('guest_name', 'amount', 'description'),
        });
    }

    function updatePassoloType(value: 'cash' | 'item') {
        passoloForm.setData((current) => ({
            ...current,
            gift_type: value,
            amount: value === 'item' ? '' : current.amount,
        }));
    }

    return (
        <>
            <Head title={`Dasbor panitia ${project.name}`} />
            <main className="workspace-page min-w-0 flex-1 bg-[#FAF8F5] px-4 pt-4 pb-32 text-[#1B1C1A] sm:px-6 sm:pt-6 lg:px-8 dark:bg-background dark:text-foreground">
                <header className="mx-auto max-w-3xl">
                    <Link
                        href={urls.summary}
                        className={`inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                    >
                        Ringkasan lengkap
                    </Link>
                    <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                            <h1 className="font-display text-3xl leading-tight font-semibold break-words text-[#0F5132] dark:text-[#E6F0EB]">
                                Dasbor panitia
                            </h1>
                            <p className="mt-1 text-base font-semibold break-words text-[#1B1C1A] dark:text-foreground">
                                {project.name}
                            </p>
                            <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                {displayDate(project.event_date)} ·{' '}
                                {project.role}
                            </p>
                        </div>
                        {metrics.days_until_event !== null &&
                            metrics.days_until_event >= 0 && (
                                <p className="rounded-md bg-[#FFEFD7] px-3 py-2 text-sm font-semibold text-[#412D00] dark:bg-[#3A3325] dark:text-[#F0D9A5]">
                                    {metrics.days_until_event === 0
                                        ? 'Hari ini'
                                        : `${metrics.days_until_event} hari lagi`}
                                </p>
                            )}
                    </div>
                </header>

                {status && (
                    <p
                        className="mx-auto mt-4 max-w-3xl rounded-lg border border-[#0F5132] bg-[#E6F0EB] p-4 text-sm font-medium text-[#0F5132] dark:border-[#759882] dark:bg-[#25372C] dark:text-[#D5E6DA]"
                        role="status"
                    >
                        {status}
                    </p>
                )}
                {!canEdit && (
                    <p className="mx-auto mt-4 max-w-3xl rounded-lg border border-[#C5A059] bg-[#FFEFD7] p-4 text-sm text-[#412D00] dark:bg-[#3A3325] dark:text-[#F0D9A5]">
                        Akses lihat saja. Hubungi pemilik acara jika ada catatan
                        yang perlu diperbarui.
                    </p>
                )}

                <div className="mx-auto mt-5 grid max-w-3xl grid-cols-2 gap-3">
                    <article className="rounded-xl border border-[#D5CFC4] bg-white p-4 dark:border-border dark:bg-card">
                        <h2 className="text-xs font-semibold text-[#4A4E4B] dark:text-muted-foreground">
                            Tamu hadir
                        </h2>
                        <p className="mt-2 font-display text-xl font-semibold text-[#0F5132] tabular-nums dark:text-[#D5E6DA]">
                            {metrics.confirmed_pax.toLocaleString('id-ID')}
                        </p>
                        <p className="mt-1 text-xs text-[#4A4E4B] dark:text-muted-foreground">
                            dari {metrics.rsvp_responses} respons RSVP
                        </p>
                    </article>
                    <article className="rounded-xl border border-[#C5A059] bg-white p-4 dark:bg-card">
                        <h2 className="text-xs font-semibold text-[#4A4E4B] dark:text-muted-foreground">
                            Target konsumsi
                        </h2>
                        <p className="mt-2 font-display text-xl font-semibold text-[#775A19] tabular-nums dark:text-[#F0D9A5]">
                            {project.estimated_portions.toLocaleString('id-ID')}{' '}
                            porsi
                        </p>
                        <p className="mt-1 text-xs text-[#4A4E4B] dark:text-muted-foreground">
                            berdasarkan pengaturan acara
                        </p>
                    </article>
                    <article className="rounded-xl border border-[#D5CFC4] bg-white p-4 dark:border-border dark:bg-card">
                        <h2 className="text-xs font-semibold text-[#4A4E4B] dark:text-muted-foreground">
                            Daftar undangan
                        </h2>
                        <p className="mt-2 font-display text-xl font-semibold text-[#7A1C24] tabular-nums dark:text-[#E8A6A9]">
                            {metrics.guest_count.toLocaleString('id-ID')} tamu
                        </p>
                        <p className="mt-1 text-xs text-[#4A4E4B] dark:text-muted-foreground">
                            tercatat untuk acara
                        </p>
                    </article>
                    <article className="rounded-xl border border-[#D5CFC4] bg-white p-4 dark:border-border dark:bg-card">
                        <h2 className="text-xs font-semibold text-[#4A4E4B] dark:text-muted-foreground">
                            Passolo tunai
                        </h2>
                        <p className="mt-2 font-display text-xl font-semibold break-words text-[#0F5132] tabular-nums dark:text-[#D5E6DA]">
                            {currency.format(metrics.cash_total)}
                        </p>
                        <p className="mt-1 text-xs text-[#4A4E4B] dark:text-muted-foreground">
                            jumlah yang sudah dicatat
                        </p>
                    </article>
                </div>

                <section
                    aria-labelledby="schedule-title"
                    className="mx-auto mt-5 max-w-3xl rounded-xl border border-[#D5CFC4] bg-white p-5 dark:border-border dark:bg-card"
                >
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2
                                id="schedule-title"
                                className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                            >
                                Jadwal hari acara
                            </h2>
                            <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                Waktu sesi dari detail acara.
                            </p>
                        </div>
                        <Link
                            href={urls.rundown}
                            className={`inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                        >
                            Buka rundown
                        </Link>
                    </div>
                    {events.length === 0 ? (
                        <p className="mt-4 rounded-lg bg-[#F5F2EC] p-4 text-sm text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                            Jadwal sesi belum dicatat.
                        </p>
                    ) : (
                        <ol className="mt-3 divide-y divide-[#D5CFC4] dark:divide-border">
                            {events.map((event) => (
                                <li
                                    key={event.id}
                                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                                >
                                    <div className="min-w-0">
                                        <p className="font-semibold break-words text-[#0F5132] dark:text-[#D5E6DA]">
                                            {event.name}
                                        </p>
                                        <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                            {displayDate(event.date)}
                                        </p>
                                    </div>
                                    <p className="font-mono text-sm text-[#775A19] tabular-nums dark:text-[#F0D9A5]">
                                        {event.start_time ?? ''}
                                        {event.end_time
                                            ? `–${event.end_time}`
                                            : ''}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    )}
                </section>

                <section className="mx-auto mt-5 max-w-3xl overflow-hidden rounded-xl border border-[#C5A059] bg-white dark:bg-card">
                    <div
                        role="tablist"
                        aria-label="Daftar kerja panitia"
                        className="grid grid-cols-2 border-b border-[#D5CFC4] bg-[#F5F2EC] p-1 dark:border-border dark:bg-muted"
                    >
                        {(
                            [
                                {
                                    key: 'shopping',
                                    label: 'Checklist belanja',
                                    ref: shoppingTab,
                                    panel: 'shopping-panel',
                                },
                                {
                                    key: 'passolo',
                                    label: 'Passolo cepat',
                                    ref: passoloTab,
                                    panel: 'passolo-panel',
                                },
                            ] as const
                        ).map(({ key, label, ref, panel }) => (
                            <button
                                key={key}
                                ref={ref}
                                type="button"
                                role="tab"
                                id={`${key}-tab`}
                                aria-controls={panel}
                                aria-selected={activeTab === key}
                                tabIndex={activeTab === key ? 0 : -1}
                                onClick={() => setActiveTab(key)}
                                onKeyDown={handleTabKeyDown}
                                className={`inline-flex min-h-11 items-center justify-center rounded-md px-3 text-sm font-semibold ${activeTab === key ? 'bg-white text-[#0F5132] shadow-sm dark:bg-card dark:text-[#D5E6DA]' : 'text-[#4A4E4B] hover:bg-white/70 dark:text-muted-foreground dark:hover:bg-card'} ${focusStyle}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <section
                        id="shopping-panel"
                        role="tabpanel"
                        aria-labelledby="shopping-tab"
                        hidden={activeTab !== 'shopping'}
                        tabIndex={0}
                        className="p-5 outline-none focus-visible:ring-2 focus-visible:ring-[#775A19] sm:p-6 dark:focus-visible:ring-[#C5A059]"
                    >
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D5CFC4] pb-4 dark:border-border">
                            <div>
                                <h2 className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground">
                                    Belanja sesuai checklist
                                </h2>
                                <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                    {completedItems} dari {checklist.length}{' '}
                                    item sudah ditandai selesai.
                                </p>
                            </div>
                            {hasEstimatedCosts && (
                                <p className="text-sm font-semibold text-[#775A19] dark:text-[#F0D9A5]">
                                    Estimasi{' '}
                                    {currency.format(totalEstimatedCost)}
                                </p>
                            )}
                        </div>

                        {checklist.length === 0 ? (
                            <p className="mt-4 rounded-lg bg-[#F5F2EC] p-4 text-sm leading-6 text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                                Belum ada item belanja. Tambahkan kebutuhan dari
                                daftar keluarga, tanpa item contoh yang dibuat
                                otomatis.
                            </p>
                        ) : (
                            <ul className="mt-2">
                                {checklist.map((item) => (
                                    <ChecklistRow
                                        key={item.id}
                                        item={item}
                                        canEdit={canEdit}
                                    />
                                ))}
                            </ul>
                        )}

                        {canEdit && (
                            <form
                                onSubmit={addChecklistItem}
                                className="mt-4 grid gap-3 border-t border-[#D5CFC4] pt-4 dark:border-border"
                            >
                                <h3 className="text-sm font-semibold text-[#1B1C1A] dark:text-foreground">
                                    Tambah item belanja
                                </h3>
                                <div>
                                    <label
                                        htmlFor="shopping-item"
                                        className="mb-1.5 block text-sm font-semibold"
                                    >
                                        Nama kebutuhan{' '}
                                        <span aria-hidden="true">*</span>
                                    </label>
                                    <input
                                        id="shopping-item"
                                        required
                                        maxLength={255}
                                        value={taskForm.data.item_name}
                                        onChange={(event) =>
                                            taskForm.setData(
                                                'item_name',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            taskForm.errors.item_name,
                                        )}
                                        className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm dark:bg-background ${focusStyle}`}
                                    />
                                    <FieldError
                                        message={taskForm.errors.item_name}
                                    />
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="shopping-quantity"
                                            className="mb-1.5 block text-sm font-semibold"
                                        >
                                            Jumlah atau satuan
                                        </label>
                                        <input
                                            id="shopping-quantity"
                                            maxLength={80}
                                            value={taskForm.data.quantity}
                                            onChange={(event) =>
                                                taskForm.setData(
                                                    'quantity',
                                                    event.target.value,
                                                )
                                            }
                                            aria-invalid={Boolean(
                                                taskForm.errors.quantity,
                                            )}
                                            className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm dark:bg-background ${focusStyle}`}
                                        />
                                        <FieldError
                                            message={taskForm.errors.quantity}
                                        />
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="shopping-cost"
                                            className="mb-1.5 block text-sm font-semibold"
                                        >
                                            Estimasi biaya (opsional)
                                        </label>
                                        <input
                                            id="shopping-cost"
                                            type="number"
                                            min={0}
                                            max={999999999999}
                                            value={taskForm.data.estimated_cost}
                                            onChange={(event) =>
                                                taskForm.setData(
                                                    'estimated_cost',
                                                    event.target.value,
                                                )
                                            }
                                            aria-invalid={Boolean(
                                                taskForm.errors.estimated_cost,
                                            )}
                                            className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm dark:bg-background ${focusStyle}`}
                                        />
                                        <FieldError
                                            message={
                                                taskForm.errors.estimated_cost
                                            }
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={taskForm.processing}
                                    className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#0F5132] px-4 py-2 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] active:bg-[#D4E5DA] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#759882] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                                >
                                    {taskForm.processing
                                        ? 'Menyimpan…'
                                        : 'Tambah ke checklist'}
                                </button>
                            </form>
                        )}
                    </section>

                    <section
                        id="passolo-panel"
                        role="tabpanel"
                        aria-labelledby="passolo-tab"
                        hidden={activeTab !== 'passolo'}
                        tabIndex={0}
                        className="p-5 outline-none focus-visible:ring-2 focus-visible:ring-[#775A19] sm:p-6 dark:focus-visible:ring-[#C5A059]"
                    >
                        <div className="border-b border-[#D5CFC4] pb-4 dark:border-border">
                            <h2 className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground">
                                Catatan Passolo
                            </h2>
                            <p className="mt-1 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                                Tunai masuk ke rekap kas. Barang tercatat tanpa
                                menambah saldo.
                            </p>
                        </div>
                        {canEdit ? (
                            <form
                                onSubmit={addPassolo}
                                className="mt-4 grid gap-3"
                            >
                                <div>
                                    <label
                                        htmlFor="passolo-guest"
                                        className="mb-1.5 block text-sm font-semibold"
                                    >
                                        Nama pemberi{' '}
                                        <span aria-hidden="true">*</span>
                                    </label>
                                    <input
                                        id="passolo-guest"
                                        required
                                        maxLength={255}
                                        value={passoloForm.data.guest_name}
                                        onChange={(event) =>
                                            passoloForm.setData(
                                                'guest_name',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            passoloForm.errors.guest_name,
                                        )}
                                        className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm dark:bg-background ${focusStyle}`}
                                    />
                                    <FieldError
                                        message={passoloForm.errors.guest_name}
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="passolo-type"
                                        className="mb-1.5 block text-sm font-semibold"
                                    >
                                        Jenis tanda kasih{' '}
                                        <span aria-hidden="true">*</span>
                                    </label>
                                    <Select
                                        value={passoloForm.data.gift_type}
                                        onValueChange={(value) =>
                                            updatePassoloType(
                                                value as 'cash' | 'item',
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="passolo-type"
                                            size="lg"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                passoloForm.errors.gift_type,
                                            )}
                                        >
                                            <SelectValue placeholder="Pilih jenis tanda kasih" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="cash">
                                                Uang
                                            </SelectItem>
                                            <SelectItem value="item">
                                                Barang
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FieldError
                                        message={passoloForm.errors.gift_type}
                                    />
                                </div>
                                {passoloForm.data.gift_type === 'cash' ? (
                                    <div>
                                        <label
                                            htmlFor="passolo-amount"
                                            className="mb-1.5 block text-sm font-semibold"
                                        >
                                            Jumlah uang{' '}
                                            <span aria-hidden="true">*</span>
                                        </label>
                                        <input
                                            id="passolo-amount"
                                            type="number"
                                            min={1}
                                            max={999999999999}
                                            required
                                            value={passoloForm.data.amount}
                                            onChange={(event) =>
                                                passoloForm.setData(
                                                    'amount',
                                                    event.target.value,
                                                )
                                            }
                                            aria-invalid={Boolean(
                                                passoloForm.errors.amount,
                                            )}
                                            className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm dark:bg-background ${focusStyle}`}
                                        />
                                        <FieldError
                                            message={passoloForm.errors.amount}
                                        />
                                    </div>
                                ) : (
                                    <div>
                                        <label
                                            htmlFor="passolo-item"
                                            className="mb-1.5 block text-sm font-semibold"
                                        >
                                            Barang yang diterima{' '}
                                            <span aria-hidden="true">*</span>
                                        </label>
                                        <input
                                            id="passolo-item"
                                            required
                                            maxLength={255}
                                            value={passoloForm.data.description}
                                            onChange={(event) =>
                                                passoloForm.setData(
                                                    'description',
                                                    event.target.value,
                                                )
                                            }
                                            aria-invalid={Boolean(
                                                passoloForm.errors.description,
                                            )}
                                            className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm dark:bg-background ${focusStyle}`}
                                        />
                                        <FieldError
                                            message={
                                                passoloForm.errors.description
                                            }
                                        />
                                    </div>
                                )}
                                <div>
                                    <label
                                        htmlFor="passolo-date"
                                        className="mb-1.5 block text-sm font-semibold"
                                    >
                                        Tanggal diterima{' '}
                                        <span aria-hidden="true">*</span>
                                    </label>
                                    <input
                                        id="passolo-date"
                                        type="date"
                                        required
                                        value={passoloForm.data.received_on}
                                        onChange={(event) =>
                                            passoloForm.setData(
                                                'received_on',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            passoloForm.errors.received_on,
                                        )}
                                        className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm dark:bg-background ${focusStyle}`}
                                    />
                                    <FieldError
                                        message={passoloForm.errors.received_on}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={passoloForm.processing}
                                    className={`inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] disabled:cursor-not-allowed disabled:opacity-60 ${focusStyle}`}
                                >
                                    {passoloForm.processing
                                        ? 'Menyimpan…'
                                        : 'Simpan Passolo'}
                                </button>
                            </form>
                        ) : (
                            <p className="mt-4 rounded-lg bg-[#F5F2EC] p-4 text-sm leading-6 text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                                Akses lihat saja tidak dapat mencatat tanda
                                kasih. Hubungi pemilik acara atau editor.
                            </p>
                        )}
                    </section>
                </section>

                <nav
                    aria-label="Akses cepat panitia"
                    className="mx-auto mt-5 grid max-w-3xl grid-cols-2 gap-2 sm:grid-cols-4"
                >
                    <Link
                        href={urls.summary}
                        className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#D5CFC4] bg-white px-2 text-center text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:border-border dark:bg-card dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                    >
                        Ringkasan
                    </Link>
                    <Link
                        href={urls.rundown}
                        className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#D5CFC4] bg-white px-2 text-center text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:border-border dark:bg-card dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                    >
                        Rundown
                    </Link>
                    <Link
                        href={urls.guests}
                        className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#D5CFC4] bg-white px-2 text-center text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:border-border dark:bg-card dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                    >
                        Buku tamu
                    </Link>
                    <Link
                        href={urls.budget}
                        className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#D5CFC4] bg-white px-2 text-center text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:border-border dark:bg-card dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                    >
                        Anggaran
                    </Link>
                </nav>
            </main>

            <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-[#D5CFC4] bg-[#FAF8F5]/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-sm dark:border-border dark:bg-background/95">
                <div className="mx-auto flex max-w-3xl gap-3">
                    <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] ${focusStyle}`}
                    >
                        Bagikan update panitia
                    </a>
                    <Link
                        href={urls.dashboard}
                        className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#737874] bg-white px-4 py-2 text-sm font-semibold text-[#1B1C1A] hover:bg-[#F5F2EC] active:bg-[#E8E4DA] dark:border-[#A4AAA5] dark:bg-card dark:text-foreground dark:hover:bg-muted ${focusStyle}`}
                    >
                        Keluar
                    </Link>
                </div>
            </footer>
        </>
    );
}
