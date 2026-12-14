import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

type Project = {
    id: number;
    name: string;
    event_date: string | null;
};

type Rundown = {
    id: number;
    sequence_order: number;
    time_range: string;
    title: string;
    description: string | null;
    person_in_charge: string | null;
    mc_script: string | null;
    update_url: string;
    move_url: string;
    delete_url: string;
};

type RundownFields = {
    title: string;
    time_range: string;
    description: string;
    person_in_charge: string;
    mc_script: string;
};

type Props = {
    project: Project;
    rundowns: Rundown[];
    urls: {
        summary: string;
        generate: string;
        store: string;
        pdf: string;
        budget: string;
        checkout: string;
    };
    canEdit: boolean;
    canUsePaidFeatures: boolean;
    canManageMembers: boolean;
    needsScriptGeneration: boolean;
    status: string | null;
};

const focusStyle =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:focus-visible:outline-[#C5A059]';

function fieldsFor(item?: Rundown): RundownFields {
    return {
        title: item?.title ?? '',
        time_range: item?.time_range ?? '',
        description: item?.description ?? '',
        person_in_charge: item?.person_in_charge ?? '',
        mc_script: item?.mc_script ?? '',
    };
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

export default function ProjectRundown({
    project,
    rundowns,
    urls,
    canEdit,
    canUsePaidFeatures,
    canManageMembers,
    needsScriptGeneration,
    status,
}: Props) {
    const [selectedId, setSelectedId] = useState<number | null>(
        rundowns[0]?.id ?? null,
    );
    const [copyStatus, setCopyStatus] = useState('');
    const selected = rundowns.find((item) => item.id === selectedId) ?? null;
    const editForm = useForm<RundownFields>(fieldsFor(selected ?? undefined));
    const addForm = useForm<RundownFields>({
        title: '',
        time_range: '',
        description: '',
        person_in_charge: '',
        mc_script: '',
    });
    const generateForm = useForm({});
    const moveForm = useForm<{ direction: 'up' | 'down' }>({ direction: 'up' });
    const deleteForm = useForm({});

    useEffect(() => {
        if (selected) {
            editForm.setData(fieldsFor(selected));
        } else if (selectedId === null && rundowns.length > 0) {
            setSelectedId(rundowns[0].id);
        }
    }, [editForm.setData, rundowns, selected, selectedId]);

    const shareText = rundowns
        .map((item) => {
            const pic = item.person_in_charge
                ? ` (PIC: ${item.person_in_charge})`
                : '';
            return `${item.time_range} | ${item.title}${pic}\n${item.mc_script ?? ''}`;
        })
        .join('\n\n');

    function selectItem(item: Rundown) {
        setSelectedId(item.id);
        editForm.setData(fieldsFor(item));
        setCopyStatus('');
    }

    function saveItem(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (selected) {
            editForm.patch(selected.update_url, {
                preserveScroll: true,
            });
        }
    }

    function addItem(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        addForm.post(urls.store, {
            preserveScroll: true,
            onSuccess: () => addForm.reset(),
        });
    }

    function moveItem(item: Rundown, direction: 'up' | 'down') {
        moveForm.transform(() => ({ direction }));
        moveForm.post(item.move_url, { preserveScroll: true });
    }

    function deleteItem(item: Rundown) {
        if (!window.confirm(`Hapus sesi "${item.title}" dari rundown?`)) {
            return;
        }

        const nextItem = rundowns.find((candidate) => candidate.id !== item.id);
        setSelectedId(nextItem?.id ?? null);
        deleteForm.delete(item.delete_url, { preserveScroll: true });
    }

    async function copyScript() {
        if (!editForm.data.mc_script) {
            setCopyStatus('Naskah sesi ini masih kosong.');

            return;
        }

        try {
            await navigator.clipboard.writeText(editForm.data.mc_script);
            setCopyStatus('Naskah disalin.');
        } catch {
            setCopyStatus(
                'Penyalinan tidak tersedia di browser ini. Pilih dan salin naskah secara manual.',
            );
        }
    }

    const labels: Record<string, string> = {
        title: 'Nama prosesi',
        time_range: 'Waktu',
        description: 'Keterangan',
        person_in_charge: 'Penanggung jawab',
        mc_script: 'Naskah MC',
    };
    const editableFields: (keyof RundownFields)[] = canUsePaidFeatures
        ? [
              'title',
              'time_range',
              'description',
              'person_in_charge',
              'mc_script',
          ]
        : ['title', 'time_range', 'description', 'person_in_charge'];
    const addableFields: (keyof RundownFields)[] = canUsePaidFeatures
        ? [
              'title',
              'time_range',
              'person_in_charge',
              'description',
              'mc_script',
          ]
        : ['title', 'time_range', 'person_in_charge', 'description'];

    return (
        <>
            <Head title={`Rundown acara ${project.name}`} />
            <main className="workspace-page min-w-0 flex-1 bg-[#FAF8F5] p-4 text-[#1B1C1A] sm:p-6 lg:p-8 dark:bg-background dark:text-foreground">
                <header className="flex flex-col gap-5 border-b border-[#D5CFC4] pb-6 lg:flex-row lg:items-end lg:justify-between dark:border-border">
                    <div className="min-w-0">
                        <Link
                            href={urls.summary}
                            className={`inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                        >
                            Kembali ke ringkasan
                        </Link>
                        <h1 className="mt-2 font-display text-3xl leading-tight font-semibold break-words text-[#0F5132] sm:text-4xl dark:text-[#E6F0EB]">
                            Rundown dan naskah MC
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                            {project.name} ·{' '}
                            {project.event_date ??
                                'Tanggal acara belum ditentukan'}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={urls.budget}
                            className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#775A19] bg-white px-4 py-2 text-sm font-semibold text-[#412D00] hover:bg-[#FFEFD7] active:bg-[#F5E2C2] dark:bg-card dark:text-[#F0D9A5] dark:hover:bg-[#3A3325] ${focusStyle}`}
                        >
                            Anggaran dan kas
                        </Link>
                        {canUsePaidFeatures && rundowns.length > 0 ? (
                            <a
                                href={urls.pdf}
                                className={`inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] ${focusStyle}`}
                            >
                                Unduh PDF
                            </a>
                        ) : canUsePaidFeatures ? (
                            <button
                                type="button"
                                disabled
                                className="inline-flex min-h-11 cursor-not-allowed items-center justify-center rounded-md bg-[#6F7470] px-4 py-2 text-sm font-semibold text-white"
                            >
                                PDF tersedia setelah ada sesi
                            </button>
                        ) : canManageMembers ? (
                            <Link
                                href={urls.checkout}
                                className={`inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] ${focusStyle}`}
                            >
                                Aktifkan Paket Komplit
                            </Link>
                        ) : null}
                        {shareText && canUsePaidFeatures && (
                            <a
                                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#0F5132] px-4 py-2 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] active:bg-[#D4E5DA] dark:border-[#759882] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                            >
                                Bagikan ke MC
                            </a>
                        )}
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
                        Pratinjau rundown tersedia. Naskah MC dan PDF dapat
                        diakses setelah Paket Komplit diverifikasi.
                    </p>
                )}

                <div className="mt-6 grid min-w-0 gap-5 xl:grid-cols-[0.8fr_1.2fr]">
                    <section
                        aria-labelledby="timeline-title"
                        className="min-w-0 rounded-xl border border-[#D5CFC4] bg-white p-5 sm:p-6 dark:border-border dark:bg-card"
                    >
                        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#D5CFC4] pb-4 dark:border-border">
                            <div>
                                <h2
                                    id="timeline-title"
                                    className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                                >
                                    Susunan jam acara
                                </h2>
                                <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                    {rundowns.length} sesi tersimpan
                                </p>
                            </div>
                            {canEdit &&
                                (rundowns.length === 0 ||
                                    needsScriptGeneration) && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            generateForm.post(urls.generate, {
                                                preserveScroll: true,
                                            })
                                        }
                                        disabled={generateForm.processing}
                                        className={`inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] disabled:cursor-not-allowed disabled:opacity-60 ${focusStyle}`}
                                    >
                                        {generateForm.processing
                                            ? 'Menyusun rundown…'
                                            : rundowns.length === 0
                                              ? 'Buat dari template'
                                              : 'Isi naskah MC dari template'}
                                    </button>
                                )}
                        </div>

                        {rundowns.length === 0 ? (
                            <div className="mt-5 rounded-lg bg-[#F5F2EC] p-4 dark:bg-muted">
                                <p className="font-semibold text-[#1B1C1A] dark:text-foreground">
                                    Belum ada susunan acara
                                </p>
                                <p className="mt-1 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                                    {canEdit
                                        ? 'Buat sesi awal dari template acara, atau tambahkan sesi sendiri di formulir.'
                                        : 'Pemilik acara belum membuat susunan rundown.'}
                                </p>
                            </div>
                        ) : (
                            <ol className="mt-4 space-y-3">
                                {rundowns.map((item, index) => (
                                    <li key={item.id}>
                                        <button
                                            type="button"
                                            aria-pressed={
                                                selectedId === item.id
                                            }
                                            onClick={() => selectItem(item)}
                                            className={`flex min-h-14 w-full flex-col items-start justify-center rounded-lg border p-4 text-left transition-colors hover:bg-[#F5F2EC] active:bg-[#E8E4DA] dark:hover:bg-muted dark:active:bg-[#343A34] ${selectedId === item.id ? 'border-[#0F5132] bg-[#E6F0EB] dark:border-[#759882] dark:bg-[#25372C]' : 'border-[#D5CFC4] bg-white dark:border-border dark:bg-card'} ${focusStyle}`}
                                        >
                                            <span className="font-mono text-sm font-semibold text-[#775A19] tabular-nums dark:text-[#F0D9A5]">
                                                {item.time_range}
                                            </span>
                                            <span className="mt-1 font-semibold text-[#1B1C1A] dark:text-foreground">
                                                {item.sequence_order}.{' '}
                                                {item.title}
                                            </span>
                                            {item.person_in_charge && (
                                                <span className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                                    PIC: {item.person_in_charge}
                                                </span>
                                            )}
                                        </button>
                                        {canEdit && (
                                            <div className="mt-1 flex justify-end gap-1">
                                                <button
                                                    type="button"
                                                    aria-label={`Pindahkan ${item.title} ke atas`}
                                                    onClick={() =>
                                                        moveItem(item, 'up')
                                                    }
                                                    disabled={
                                                        index === 0 ||
                                                        moveForm.processing
                                                    }
                                                    className={`inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-[#4A4E4B] hover:bg-[#F5F2EC] active:bg-[#E8E4DA] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#D1D5D1] dark:hover:bg-muted ${focusStyle}`}
                                                >
                                                    Naik
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-label={`Pindahkan ${item.title} ke bawah`}
                                                    onClick={() =>
                                                        moveItem(item, 'down')
                                                    }
                                                    disabled={
                                                        index ===
                                                            rundowns.length -
                                                                1 ||
                                                        moveForm.processing
                                                    }
                                                    className={`inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-[#4A4E4B] hover:bg-[#F5F2EC] active:bg-[#E8E4DA] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#D1D5D1] dark:hover:bg-muted ${focusStyle}`}
                                                >
                                                    Turun
                                                </button>
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>

                    <section
                        aria-labelledby="script-title"
                        className="min-w-0 rounded-xl border border-[#C5A059] bg-white p-5 sm:p-6 dark:bg-card"
                    >
                        {selected ? (
                            <>
                                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D5CFC4] pb-4 dark:border-border">
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-[#775A19] dark:text-[#F0D9A5]">
                                            SESI {selected.sequence_order}
                                        </p>
                                        <h2
                                            id="script-title"
                                            className="mt-1 font-display text-xl font-semibold break-words text-[#1B1C1A] dark:text-foreground"
                                        >
                                            Edit rundown dan naskah
                                        </h2>
                                    </div>
                                    {canUsePaidFeatures && (
                                        <button
                                            type="button"
                                            onClick={copyScript}
                                            className={`inline-flex min-h-11 items-center rounded-md border border-[#737874] px-3 text-sm font-semibold text-[#1B1C1A] hover:bg-[#F5F2EC] active:bg-[#E8E4DA] dark:border-[#A4AAA5] dark:text-foreground dark:hover:bg-muted ${focusStyle}`}
                                        >
                                            Salin naskah
                                        </button>
                                    )}
                                </div>

                                {!canUsePaidFeatures && (
                                    <p className="mt-4 rounded-lg bg-[#F5F2EC] p-4 text-sm leading-6 text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                                        Naskah MC menjadi bagian Paket Komplit.
                                        Jadwal dan keterangan sesi tetap dapat
                                        ditinjau.
                                    </p>
                                )}
                                <form
                                    onSubmit={saveItem}
                                    className="mt-5 space-y-4"
                                >
                                    {editableFields.map((field) => (
                                        <div key={field}>
                                            <label
                                                htmlFor={`edit-${field}`}
                                                className="mb-1.5 block text-sm font-semibold text-[#1B1C1A] dark:text-foreground"
                                            >
                                                {labels[field]}
                                                {field === 'title' ||
                                                field === 'time_range'
                                                    ? ' *'
                                                    : ''}
                                            </label>
                                            {field === 'description' ||
                                            field === 'mc_script' ? (
                                                <textarea
                                                    id={`edit-${field}`}
                                                    rows={
                                                        field === 'mc_script'
                                                            ? 8
                                                            : 3
                                                    }
                                                    readOnly={!canEdit}
                                                    value={editForm.data[field]}
                                                    onChange={(event) =>
                                                        editForm.setData(
                                                            field,
                                                            event.target.value,
                                                        )
                                                    }
                                                    aria-invalid={Boolean(
                                                        editForm.errors[field],
                                                    )}
                                                    className={`w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm leading-6 text-[#1B1C1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:border-[#737874] dark:bg-background dark:text-foreground dark:focus-visible:outline-[#C5A059] ${focusStyle}`}
                                                />
                                            ) : (
                                                <input
                                                    id={`edit-${field}`}
                                                    type="text"
                                                    required={
                                                        field === 'title' ||
                                                        field === 'time_range'
                                                    }
                                                    readOnly={!canEdit}
                                                    value={editForm.data[field]}
                                                    onChange={(event) =>
                                                        editForm.setData(
                                                            field,
                                                            event.target.value,
                                                        )
                                                    }
                                                    aria-invalid={Boolean(
                                                        editForm.errors[field],
                                                    )}
                                                    className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm text-[#1B1C1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:border-[#737874] dark:bg-background dark:text-foreground dark:focus-visible:outline-[#C5A059] ${focusStyle}`}
                                                />
                                            )}
                                            <FieldError
                                                message={editForm.errors[field]}
                                            />
                                        </div>
                                    ))}
                                    <p
                                        className="text-sm text-[#4A4E4B] dark:text-muted-foreground"
                                        aria-live="polite"
                                    >
                                        {copyStatus}
                                    </p>
                                    {canEdit && (
                                        <div className="flex flex-wrap justify-between gap-2 border-t border-[#D5CFC4] pt-4 dark:border-border">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    deleteItem(selected)
                                                }
                                                disabled={deleteForm.processing}
                                                className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#7A1C24] px-4 py-2 text-sm font-semibold text-[#7A1C24] hover:bg-[#FFEDEC] active:bg-[#F4DCDD] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#E8A6A9] dark:text-[#F2C6C8] dark:hover:bg-[#47292A] ${focusStyle}`}
                                            >
                                                Hapus sesi
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={editForm.processing}
                                                className={`inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] disabled:cursor-not-allowed disabled:opacity-60 ${focusStyle}`}
                                            >
                                                {editForm.processing
                                                    ? 'Menyimpan…'
                                                    : 'Simpan perubahan'}
                                            </button>
                                        </div>
                                    )}
                                </form>
                            </>
                        ) : (
                            <div>
                                <h2
                                    id="script-title"
                                    className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                                >
                                    Naskah MC
                                </h2>
                                <p className="mt-2 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                                    Pilih sesi untuk meninjau naskah, atau buat
                                    rundown dari template.
                                </p>
                            </div>
                        )}
                    </section>
                </div>

                {canEdit && (
                    <section
                        aria-labelledby="add-title"
                        className="mt-5 rounded-xl border border-[#D5CFC4] bg-[#F5F2EC] p-5 sm:p-6 dark:border-border dark:bg-muted"
                    >
                        <h2
                            id="add-title"
                            className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                        >
                            Tambah sesi sendiri
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                            Tambahkan prosesi atau catatan yang belum ada di
                            template.
                        </p>
                        <form
                            onSubmit={addItem}
                            className="mt-4 grid gap-4 md:grid-cols-2"
                        >
                            {addableFields.map((field) => (
                                <div
                                    key={field}
                                    className={
                                        field === 'mc_script'
                                            ? 'md:col-span-2'
                                            : ''
                                    }
                                >
                                    <label
                                        htmlFor={`add-${field}`}
                                        className="mb-1.5 block text-sm font-semibold text-[#1B1C1A] dark:text-foreground"
                                    >
                                        {labels[field]}
                                        {field === 'title' ||
                                        field === 'time_range'
                                            ? ' *'
                                            : ''}
                                    </label>
                                    {field === 'description' ||
                                    field === 'mc_script' ? (
                                        <textarea
                                            id={`add-${field}`}
                                            rows={field === 'mc_script' ? 5 : 2}
                                            value={addForm.data[field]}
                                            onChange={(event) =>
                                                addForm.setData(
                                                    field,
                                                    event.target.value,
                                                )
                                            }
                                            aria-invalid={Boolean(
                                                addForm.errors[field],
                                            )}
                                            className={`w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm leading-6 text-[#1B1C1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:bg-background dark:text-foreground dark:focus-visible:outline-[#C5A059] ${focusStyle}`}
                                        />
                                    ) : (
                                        <input
                                            id={`add-${field}`}
                                            type="text"
                                            required={
                                                field === 'title' ||
                                                field === 'time_range'
                                            }
                                            value={addForm.data[field]}
                                            onChange={(event) =>
                                                addForm.setData(
                                                    field,
                                                    event.target.value,
                                                )
                                            }
                                            aria-invalid={Boolean(
                                                addForm.errors[field],
                                            )}
                                            className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm text-[#1B1C1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:bg-background dark:text-foreground dark:focus-visible:outline-[#C5A059] ${focusStyle}`}
                                        />
                                    )}
                                    <FieldError
                                        message={addForm.errors[field]}
                                    />
                                </div>
                            ))}
                            <div className="md:col-span-2">
                                <button
                                    type="submit"
                                    disabled={addForm.processing}
                                    className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#0F5132] px-5 py-2 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] active:bg-[#D4E5DA] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#759882] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                                >
                                    {addForm.processing
                                        ? 'Menambahkan…'
                                        : 'Tambah ke rundown'}
                                </button>
                            </div>
                        </form>
                    </section>
                )}
            </main>
        </>
    );
}
