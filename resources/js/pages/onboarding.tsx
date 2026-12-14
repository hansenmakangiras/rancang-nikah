import { Head } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    Check,
    ChefHat,
    MapPin,
    Sparkles,
    Users,
    UtensilsCrossed,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type Concept = 'adat' | 'modern' | 'hybrid';
type CateringMode = 'self_cook' | 'catering';
type EventType = 'mappacci' | 'akad' | 'resepsi';

type Preset = {
    id: number;
    name: string;
    slug: string;
    guest_multiplier: number;
};

type EventSession = {
    event_type: EventType;
    event_date: string;
    start_time: string;
    end_time: string;
};

type FormData = {
    concept_type: Concept;
    cultural_preset_id: number;
    catering_mode: CateringMode;
    groom_title: string;
    groom_full_name: string;
    groom_nickname: string;
    groom_parents: string;
    bride_title: string;
    bride_full_name: string;
    bride_nickname: string;
    bride_parents: string;
    co_hosts: string;
    venue_name: string;
    venue_address: string;
    maps_url: string;
    events: EventSession[];
    invitation_count: number;
    guest_multiplier: number;
};

type ProjectData = Partial<FormData> & {
    id: number;
    updated_at: string | null;
};

type Props = {
    presets: Preset[];
    project: ProjectData | null;
    initialStep: number;
    userId: number;
    storeUrl: string;
    updateUrl: string | null;
    dashboardUrl: string;
};

type SaveResponse = {
    project_id: number;
    update_url: string;
    next_step: number;
    estimated_portions: number;
    completed: boolean;
};

const steps = [
    'Konsep Acara',
    'Data Mempelai',
    'Jadwal & Lokasi',
    'Estimasi Tamu',
];

const concepts: { id: Concept; name: string; description: string }[] = [
    {
        id: 'adat',
        name: 'Adat Penuh',
        description: 'Rangkaian tradisi Bugis-Makassar untuk acara keluarga.',
    },
    {
        id: 'modern',
        name: 'Modern / Nasional',
        description: 'Akad dan resepsi dengan susunan acara kontemporer.',
    },
    {
        id: 'hybrid',
        name: 'Hybrid',
        description: 'Prosesi adat berpadu dengan resepsi modern.',
    },
];

const eventLabels: Record<EventType, string> = {
    mappacci: 'Malam Mappacci',
    akad: 'Akad Nikah',
    resepsi: 'Resepsi',
};

const eventTypes: EventType[] = ['mappacci', 'akad', 'resepsi'];

function emptyEvent(event_type: EventType): EventSession {
    return { event_type, event_date: '', start_time: '', end_time: '' };
}

function createInitialForm(
    presets: Preset[],
    project: ProjectData | null,
): FormData {
    const defaultPreset =
        presets.find((preset) => preset.slug === 'bugis-makassar') ??
        presets[0];
    const projectEvents = project?.events ?? [];
    const events = eventTypes.map((eventType) => {
        const savedEvent = projectEvents.find(
            (event) => event.event_type === eventType,
        );

        return savedEvent ?? emptyEvent(eventType);
    });

    return {
        concept_type: project?.concept_type ?? 'adat',
        cultural_preset_id:
            project?.cultural_preset_id ?? defaultPreset?.id ?? 0,
        catering_mode: project?.catering_mode ?? 'self_cook',
        groom_title: project?.groom_title ?? '',
        groom_full_name: project?.groom_full_name ?? '',
        groom_nickname: project?.groom_nickname ?? '',
        groom_parents: project?.groom_parents ?? '',
        bride_title: project?.bride_title ?? '',
        bride_full_name: project?.bride_full_name ?? '',
        bride_nickname: project?.bride_nickname ?? '',
        bride_parents: project?.bride_parents ?? '',
        co_hosts: project?.co_hosts ?? '',
        venue_name: project?.venue_name ?? '',
        venue_address: project?.venue_address ?? '',
        maps_url: project?.maps_url ?? '',
        events,
        invitation_count: project?.invitation_count ?? 100,
        guest_multiplier:
            project?.guest_multiplier ?? defaultPreset?.guest_multiplier ?? 2.5,
    };
}

function inputClass(hasError = false): string {
    return `min-h-11 w-full rounded-md border bg-white px-3 py-2 text-sm text-[#1B1C1A] outline-none transition focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15 ${hasError ? 'border-red-600' : 'border-[#D5CFC4]'}`;
}

function Field({
    label,
    name,
    value,
    onChange,
    error,
    type = 'text',
    placeholder,
    required = false,
    min,
    max,
    step,
}: {
    label: string;
    name: string;
    value: string | number;
    onChange: (value: string) => void;
    error?: string;
    type?: string;
    placeholder?: string;
    required?: boolean;
    min?: number;
    max?: number;
    step?: number;
}) {
    return (
        <div className="grid gap-1.5">
            <label
                htmlFor={name}
                className="text-sm font-semibold text-[#1B1C1A]"
            >
                {label}
                {required && <span className="ml-1 text-[#7A1C24]">*</span>}
            </label>
            <input
                id={name}
                name={name}
                type={type}
                value={value}
                min={min}
                max={max}
                step={step}
                placeholder={placeholder}
                required={required}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${name}-error` : undefined}
                onChange={(event) => onChange(event.target.value)}
                className={inputClass(Boolean(error))}
            />
            {error && (
                <p
                    id={`${name}-error`}
                    className="text-sm text-red-700"
                    role="alert"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

export default function Onboarding({
    presets,
    project,
    initialStep,
    userId,
    storeUrl,
    updateUrl: initialUpdateUrl,
    dashboardUrl,
}: Props) {
    const [form, setForm] = useState<FormData>(() =>
        createInitialForm(presets, project),
    );
    const [currentStep, setCurrentStep] = useState(initialStep);
    const [projectId, setProjectId] = useState<number | null>(
        project?.id ?? null,
    );
    const [updateUrl, setUpdateUrl] = useState(initialUpdateUrl);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSaving, setIsSaving] = useState(false);
    const [statusMessage, setStatusMessage] = useState('');
    const [requestError, setRequestError] = useState('');
    const [hasHydrated, setHasHydrated] = useState(false);

    const activePreset = useMemo(
        () => presets.find((preset) => preset.id === form.cultural_preset_id),
        [form.cultural_preset_id, presets],
    );
    const targetPortions = Math.ceil(
        Number(form.invitation_count || 0) * Number(form.guest_multiplier || 0),
    );
    const conceptLabel =
        concepts.find((concept) => concept.id === form.concept_type)?.name ??
        'Konsep belum dipilih';

    const storageKey = `rancangnikah:onboarding:${userId}:${projectId ?? 'new'}`;

    useEffect(() => {
        const newKey = `rancangnikah:onboarding:${userId}:${project?.id ?? 'new'}`;
        const stored = window.localStorage.getItem(newKey);

        if (stored) {
            try {
                const draft = JSON.parse(stored) as {
                    saved_at: number;
                    form: FormData;
                };
                const serverSavedAt = project?.updated_at
                    ? Date.parse(project.updated_at)
                    : 0;

                if (draft.saved_at > serverSavedAt) {
                    setForm((current) => ({ ...current, ...draft.form }));
                    setStatusMessage(
                        'Draft lokal yang belum tersimpan dipulihkan.',
                    );
                }
            } catch {
                window.localStorage.removeItem(newKey);
            }
        }

        setHasHydrated(true);
    }, [project, userId]);

    useEffect(() => {
        if (!hasHydrated) {
            return;
        }

        const timeout = window.setTimeout(() => {
            try {
                window.localStorage.setItem(
                    storageKey,
                    JSON.stringify({ saved_at: Date.now(), form }),
                );
                setStatusMessage('Draft tersimpan di perangkat ini.');
            } catch {
                setStatusMessage(
                    'Penyimpanan lokal tidak tersedia di perangkat ini.',
                );
            }
        }, 200);

        return () => window.clearTimeout(timeout);
    }, [form, hasHydrated, storageKey]);

    function updateTextField(
        name: Exclude<
            keyof FormData,
            | 'events'
            | 'invitation_count'
            | 'guest_multiplier'
            | 'cultural_preset_id'
        >,
        value: string,
    ) {
        setForm((previous) => ({ ...previous, [name]: value }));
        setErrors((previous) => ({ ...previous, [name]: '' }));
    }

    function updateEvent(
        eventType: EventType,
        key: keyof Omit<EventSession, 'event_type'>,
        value: string,
    ) {
        setForm((previous) => ({
            ...previous,
            events: previous.events.map((event) =>
                event.event_type === eventType
                    ? { ...event, [key]: value }
                    : event,
            ),
        }));
        setErrors((previous) => ({
            ...previous,
            [`events.${eventType}.${key}`]: '',
        }));
    }

    function eventFieldError(
        eventType: EventType,
        field: keyof Omit<EventSession, 'event_type'>,
    ) {
        const submittedEvents = form.events.filter(
            (event) =>
                event.event_type !== 'mappacci' ||
                Boolean(event.event_date || event.start_time || event.end_time),
        );
        const eventIndex = submittedEvents.findIndex(
            (event) => event.event_type === eventType,
        );

        return (
            errors[`events.${eventIndex}.${field}`] ??
            errors[`events.${eventType}.${field}`]
        );
    }

    function dataForCurrentStep() {
        switch (currentStep) {
            case 1:
                return {
                    concept_type: form.concept_type,
                    cultural_preset_id: form.cultural_preset_id,
                    catering_mode: form.catering_mode,
                };
            case 2:
                return {
                    groom_title: form.groom_title,
                    groom_full_name: form.groom_full_name,
                    groom_nickname: form.groom_nickname,
                    groom_parents: form.groom_parents,
                    bride_title: form.bride_title,
                    bride_full_name: form.bride_full_name,
                    bride_nickname: form.bride_nickname,
                    bride_parents: form.bride_parents,
                    co_hosts: form.co_hosts,
                };
            case 3:
                return {
                    venue_name: form.venue_name,
                    venue_address: form.venue_address,
                    maps_url: form.maps_url || null,
                    events: form.events.filter(
                        (event) =>
                            event.event_type !== 'mappacci' ||
                            Boolean(
                                event.event_date ||
                                event.start_time ||
                                event.end_time,
                            ),
                    ),
                };
            default:
                return {
                    invitation_count: form.invitation_count,
                    guest_multiplier: form.guest_multiplier,
                };
        }
    }

    async function saveCurrentStep(nextStep: number, isComplete: boolean) {
        if (isSaving) {
            return;
        }

        setIsSaving(true);
        setErrors({});
        setRequestError('');
        setStatusMessage('Menyimpan perubahan…');

        const payload = {
            ...dataForCurrentStep(),
            step: currentStep,
            is_complete: isComplete,
        };

        try {
            window.localStorage.setItem(
                storageKey,
                JSON.stringify({ saved_at: Date.now(), form }),
            );
        } catch {
            setStatusMessage(
                'Draft tersimpan di server setelah koneksi pulih.',
            );
        }

        try {
            const csrfToken = document.querySelector<HTMLMetaElement>(
                'meta[name="csrf-token"]',
            )?.content;
            const response = await fetch(
                projectId && updateUrl ? updateUrl : storeUrl,
                {
                    method: projectId ? 'PATCH' : 'POST',
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                    },
                    body: JSON.stringify(payload),
                },
            );
            const result = (await response.json()) as
                | SaveResponse
                | { errors?: Record<string, string[]>; message?: string };

            if (!response.ok) {
                const responseErrors =
                    'errors' in result ? result.errors : undefined;
                if (responseErrors) {
                    setErrors(
                        Object.fromEntries(
                            Object.entries(responseErrors).map(
                                ([key, messages]) => [
                                    key,
                                    messages[0] ?? 'Periksa kembali isian ini.',
                                ],
                            ),
                        ),
                    );
                }
                setRequestError(
                    ('message' in result && result.message) ||
                        'Perubahan belum tersimpan. Periksa isian atau coba lagi.',
                );
                setStatusMessage('');
                return;
            }

            const saved = result as SaveResponse;
            if (!projectId) {
                const temporaryKey = `rancangnikah:onboarding:${userId}:new`;
                const projectKey = `rancangnikah:onboarding:${userId}:${saved.project_id}`;
                const draft = window.localStorage.getItem(temporaryKey);
                if (draft) {
                    window.localStorage.setItem(projectKey, draft);
                    window.localStorage.removeItem(temporaryKey);
                }
                setProjectId(saved.project_id);
            }
            setUpdateUrl(saved.update_url);
            setStatusMessage('Perubahan tersimpan.');

            if (nextStep > 4) {
                window.localStorage.removeItem(
                    `rancangnikah:onboarding:${userId}:${saved.project_id}`,
                );
                window.location.assign(dashboardUrl);
                return;
            }

            setCurrentStep(nextStep);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch {
            setRequestError(
                'Koneksi terputus. Draft tetap tersimpan di perangkat ini; coba simpan lagi.',
            );
            setStatusMessage('');
        } finally {
            setIsSaving(false);
        }
    }

    function continueToNextStep() {
        if (currentStep === 4) {
            void saveCurrentStep(5, true);
            return;
        }

        void saveCurrentStep(currentStep + 1, true);
    }

    function navigateToStep(step: number) {
        if (step >= currentStep) {
            return;
        }

        void saveCurrentStep(step, false);
    }

    function selectedPresetChanged(value: string) {
        const selected = presets.find((preset) => preset.id === Number(value));
        setForm((previous) => ({
            ...previous,
            cultural_preset_id: Number(value),
            guest_multiplier:
                selected?.guest_multiplier ?? previous.guest_multiplier,
        }));
    }

    function selectConcept(concept: Concept) {
        setForm((previous) => ({
            ...previous,
            concept_type: concept,
            catering_mode: concept === 'adat' ? 'self_cook' : 'catering',
        }));
    }

    const brideAndGroom = [form.groom_nickname, form.bride_nickname]
        .filter(Boolean)
        .join(' & ');
    const eventDate = form.events.find(
        (event) => event.event_type === 'resepsi',
    )?.event_date;

    return (
        <>
            <Head title="Pengaturan awal">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link
                    rel="preconnect"
                    href="https://fonts.gstatic.com"
                    crossOrigin="anonymous"
                />
                <link
                    href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
                    rel="stylesheet"
                />
            </Head>
            <div
                className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1B1C1A]"
                style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
            >
                <header className="border-b border-[#D5CFC4] bg-white">
                    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between gap-4">
                            <a
                                href="/"
                                className="flex items-center gap-2.5 no-underline"
                            >
                                <span className="flex size-9 items-center justify-center rounded-lg border border-[#C5A059] bg-[#0F5132] text-[#C5A059]">
                                    <Sparkles aria-hidden="true" size={18} />
                                </span>
                                <span
                                    className="text-xl font-semibold text-[#0F5132]"
                                    style={{
                                        fontFamily: '"Playfair Display", serif',
                                    }}
                                >
                                    RancangNikah
                                </span>
                            </a>
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-medium text-[#4A4E4B]">
                                    Langkah {currentStep} dari 4
                                </span>
                                <ThemeToggle />
                            </div>
                        </div>
                        <nav aria-label="Tahapan pengaturan awal">
                            <ol className="grid grid-cols-4 gap-2 sm:gap-4">
                                {steps.map((step, index) => {
                                    const stepNumber = index + 1;
                                    const isCurrent =
                                        currentStep === stepNumber;
                                    const isComplete = currentStep > stepNumber;

                                    return (
                                        <li key={step}>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    navigateToStep(stepNumber)
                                                }
                                                disabled={
                                                    stepNumber > currentStep ||
                                                    isSaving
                                                }
                                                aria-current={
                                                    isCurrent
                                                        ? 'step'
                                                        : undefined
                                                }
                                                className="group flex w-full flex-col gap-2 text-left disabled:cursor-default"
                                            >
                                                <span
                                                    className={`h-1.5 rounded-full transition-colors ${isCurrent || isComplete ? 'bg-[#0F5132]' : 'bg-[#E8E4DA]'}`}
                                                />
                                                <span className="flex items-center gap-1.5">
                                                    <span
                                                        className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${isCurrent || isComplete ? 'bg-[#0F5132] text-white' : 'bg-[#E8E4DA] text-[#4A4E4B]'}`}
                                                    >
                                                        {isComplete ? (
                                                            <Check size={12} />
                                                        ) : (
                                                            stepNumber
                                                        )}
                                                    </span>
                                                    <span
                                                        className={`hidden text-xs font-semibold sm:inline sm:text-sm ${isCurrent ? 'text-[#0F5132]' : 'text-[#4A4E4B]'}`}
                                                    >
                                                        {step}
                                                    </span>
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ol>
                        </nav>
                    </div>
                </header>

                <main className="flex flex-1 items-start justify-center px-4 py-8 pb-32 sm:px-6 sm:py-12 lg:px-8">
                    <section className="w-full max-w-3xl rounded-xl border border-[#C5A059] bg-white p-5 shadow-sm sm:p-8">
                        {currentStep === 1 && (
                            <div className="grid gap-7">
                                <div className="grid gap-2">
                                    <h1
                                        className="text-2xl font-semibold sm:text-3xl"
                                        style={{
                                            fontFamily:
                                                '"Playfair Display", serif',
                                        }}
                                    >
                                        Pilih Konsep Pernikahan Anda
                                    </h1>
                                    <p className="text-sm leading-6 text-[#4A4E4B] sm:text-base">
                                        Konsep dan preset budaya disimpan
                                        terpisah agar susunan acara serta
                                        perhitungan mengikuti pilihan Anda.
                                    </p>
                                </div>

                                <div
                                    className="grid grid-cols-1 gap-3 md:grid-cols-3"
                                    role="radiogroup"
                                    aria-label="Konsep pernikahan"
                                >
                                    {concepts.map((concept) => {
                                        const selected =
                                            form.concept_type === concept.id;

                                        return (
                                            <button
                                                key={concept.id}
                                                type="button"
                                                aria-pressed={selected}
                                                onClick={() =>
                                                    selectConcept(concept.id)
                                                }
                                                className={`flex min-h-44 flex-col justify-between gap-5 rounded-xl border-2 p-4 text-left transition focus-visible:ring-2 focus-visible:ring-[#C5A059] focus-visible:outline-none ${selected ? 'border-[#0F5132] bg-[#E6F0EB]/60' : 'border-[#D5CFC4] hover:border-[#C5A059]'}`}
                                            >
                                                <span className="flex size-10 items-center justify-center rounded-lg bg-[#F5F2EC] text-[#0F5132]">
                                                    {concept.id === 'adat' ? (
                                                        <Sparkles
                                                            size={20}
                                                            aria-hidden="true"
                                                        />
                                                    ) : concept.id ===
                                                      'modern' ? (
                                                        <CalendarDays
                                                            size={20}
                                                            aria-hidden="true"
                                                        />
                                                    ) : (
                                                        <Users
                                                            size={20}
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                </span>
                                                <span className="grid gap-1.5">
                                                    <span className="font-semibold text-[#1B1C1A]">
                                                        {concept.name}
                                                        {concept.id ===
                                                            'adat' &&
                                                            ' (Bugis-Makassar)'}
                                                        {concept.id ===
                                                            'hybrid' &&
                                                            ' (Adat + Modern)'}
                                                    </span>
                                                    <span className="text-sm leading-5 text-[#4A4E4B]">
                                                        {concept.description}
                                                    </span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="grid gap-4 border-t border-[#D5CFC4] pt-5">
                                    <div className="grid gap-1">
                                        <label
                                            htmlFor="cultural-preset"
                                            className="text-sm font-semibold"
                                        >
                                            Preset budaya
                                        </label>
                                        <p className="text-sm text-[#4A4E4B]">
                                            Pilih istilah dan data budaya untuk
                                            acara ini.
                                        </p>
                                    </div>
                                    {presets.length > 0 ? (
                                        <Select
                                            value={
                                                form.cultural_preset_id
                                                    ? String(
                                                          form.cultural_preset_id,
                                                      )
                                                    : ''
                                            }
                                            onValueChange={
                                                selectedPresetChanged
                                            }
                                        >
                                            <SelectTrigger
                                                id="cultural-preset"
                                                size="lg"
                                                className="w-full"
                                                aria-invalid={Boolean(
                                                    errors.cultural_preset_id,
                                                )}
                                            >
                                                <SelectValue placeholder="Pilih preset budaya" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {presets.map((preset) => (
                                                    <SelectItem
                                                        key={preset.id}
                                                        value={String(
                                                            preset.id,
                                                        )}
                                                    >
                                                        {preset.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    ) : (
                                        <p className="rounded-md bg-[#FFF1F0] p-3 text-sm text-[#7A1C24]">
                                            Preset budaya belum tersedia.
                                            Silakan coba lagi nanti.
                                        </p>
                                    )}
                                    {errors.cultural_preset_id && (
                                        <p
                                            className="text-sm text-red-700"
                                            role="alert"
                                        >
                                            {errors.cultural_preset_id}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-3 border-t border-[#D5CFC4] pt-5">
                                    <div className="grid gap-1">
                                        <h2 className="font-semibold">
                                            Mode konsumsi acara
                                        </h2>
                                        <p className="text-sm text-[#4A4E4B]">
                                            Pilih perhitungan bahan Saro atau
                                            pembagian porsi katering.
                                        </p>
                                    </div>
                                    <div
                                        className="grid grid-cols-1 gap-2 rounded-lg border border-[#D5CFC4] bg-[#F5F2EC] p-1.5 sm:grid-cols-2"
                                        role="group"
                                        aria-label="Mode konsumsi"
                                    >
                                        {(
                                            [
                                                [
                                                    'self_cook',
                                                    'Masak Sendiri / Saro',
                                                    ChefHat,
                                                ],
                                                [
                                                    'catering',
                                                    'Katering / Gedung',
                                                    UtensilsCrossed,
                                                ],
                                            ] as const
                                        ).map(([mode, label, Icon]) => {
                                            const selected =
                                                form.catering_mode === mode;

                                            return (
                                                <button
                                                    key={mode}
                                                    type="button"
                                                    aria-pressed={selected}
                                                    onClick={() =>
                                                        setForm((previous) => ({
                                                            ...previous,
                                                            catering_mode: mode,
                                                        }))
                                                    }
                                                    className={`flex min-h-12 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition focus-visible:ring-2 focus-visible:ring-[#C5A059] focus-visible:outline-none ${selected ? 'border border-[#C5A059] bg-white text-[#0F5132] shadow-sm' : 'text-[#4A4E4B] hover:text-[#1B1C1A]'}`}
                                                >
                                                    <Icon
                                                        size={18}
                                                        aria-hidden="true"
                                                    />
                                                    {label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}

                        {currentStep === 2 && (
                            <div className="grid gap-7">
                                <div className="grid gap-2">
                                    <h1
                                        className="text-2xl font-semibold sm:text-3xl"
                                        style={{
                                            fontFamily:
                                                '"Playfair Display", serif',
                                        }}
                                    >
                                        Lengkapi Data Mempelai & Orang Tua
                                    </h1>
                                    <p className="text-sm leading-6 text-[#4A4E4B] sm:text-base">
                                        Data ini menjadi sumber untuk undangan
                                        dan naskah acara.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div className="grid content-start gap-4 rounded-xl border border-[#D5CFC4] bg-[#F5F2EC] p-4 sm:p-5">
                                        <h2 className="font-semibold text-[#0F5132]">
                                            Mempelai pria
                                        </h2>
                                        <Field
                                            name="groom_title"
                                            label="Gelar atau sapaan"
                                            value={form.groom_title}
                                            placeholder="Contoh: Andi, Haji"
                                            error={errors.groom_title}
                                            onChange={(value) =>
                                                updateTextField(
                                                    'groom_title',
                                                    value,
                                                )
                                            }
                                        />
                                        <Field
                                            name="groom_full_name"
                                            label="Nama lengkap"
                                            value={form.groom_full_name}
                                            required
                                            error={errors.groom_full_name}
                                            onChange={(value) =>
                                                updateTextField(
                                                    'groom_full_name',
                                                    value,
                                                )
                                            }
                                        />
                                        <Field
                                            name="groom_nickname"
                                            label="Nama panggilan"
                                            value={form.groom_nickname}
                                            required
                                            error={errors.groom_nickname}
                                            onChange={(value) =>
                                                updateTextField(
                                                    'groom_nickname',
                                                    value,
                                                )
                                            }
                                        />
                                        <Field
                                            name="groom_parents"
                                            label="Nama kedua orang tua"
                                            value={form.groom_parents}
                                            required
                                            error={errors.groom_parents}
                                            onChange={(value) =>
                                                updateTextField(
                                                    'groom_parents',
                                                    value,
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="grid content-start gap-4 rounded-xl border border-[#D5CFC4] bg-[#F5F2EC] p-4 sm:p-5">
                                        <h2 className="font-semibold text-[#7A1C24]">
                                            Mempelai wanita
                                        </h2>
                                        <Field
                                            name="bride_title"
                                            label="Gelar atau sapaan"
                                            value={form.bride_title}
                                            placeholder="Contoh: Petta, Hajjah"
                                            error={errors.bride_title}
                                            onChange={(value) =>
                                                updateTextField(
                                                    'bride_title',
                                                    value,
                                                )
                                            }
                                        />
                                        <Field
                                            name="bride_full_name"
                                            label="Nama lengkap"
                                            value={form.bride_full_name}
                                            required
                                            error={errors.bride_full_name}
                                            onChange={(value) =>
                                                updateTextField(
                                                    'bride_full_name',
                                                    value,
                                                )
                                            }
                                        />
                                        <Field
                                            name="bride_nickname"
                                            label="Nama panggilan"
                                            value={form.bride_nickname}
                                            required
                                            error={errors.bride_nickname}
                                            onChange={(value) =>
                                                updateTextField(
                                                    'bride_nickname',
                                                    value,
                                                )
                                            }
                                        />
                                        <Field
                                            name="bride_parents"
                                            label="Nama kedua orang tua"
                                            value={form.bride_parents}
                                            required
                                            error={errors.bride_parents}
                                            onChange={(value) =>
                                                updateTextField(
                                                    'bride_parents',
                                                    value,
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                                <div className="grid gap-1.5">
                                    <label
                                        htmlFor="co_hosts"
                                        className="text-sm font-semibold"
                                    >
                                        Turut mengundang
                                    </label>
                                    <textarea
                                        id="co_hosts"
                                        value={form.co_hosts}
                                        onChange={(event) =>
                                            updateTextField(
                                                'co_hosts',
                                                event.target.value,
                                            )
                                        }
                                        rows={3}
                                        placeholder="Satu nama atau keluarga pada setiap baris"
                                        className={`${inputClass(Boolean(errors.co_hosts))} resize-y`}
                                    />
                                    {errors.co_hosts && (
                                        <p
                                            className="text-sm text-red-700"
                                            role="alert"
                                        >
                                            {errors.co_hosts}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {currentStep === 3 && (
                            <div className="grid gap-7">
                                <div className="grid gap-2">
                                    <h1
                                        className="text-2xl font-semibold sm:text-3xl"
                                        style={{
                                            fontFamily:
                                                '"Playfair Display", serif',
                                        }}
                                    >
                                        Tentukan Jadwal & Lokasi Acara
                                    </h1>
                                    <p className="text-sm leading-6 text-[#4A4E4B] sm:text-base">
                                        Atur tanggal setiap sesi. Mappacci
                                        bersifat opsional.
                                    </p>
                                </div>

                                {errors.events && (
                                    <p
                                        className="rounded-md bg-[#FFF1F0] p-3 text-sm text-red-700"
                                        role="alert"
                                    >
                                        {errors.events}
                                    </p>
                                )}

                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    {form.events.map((event) => (
                                        <fieldset
                                            key={event.event_type}
                                            className="grid content-start gap-3 rounded-lg border border-[#D5CFC4] bg-[#F5F2EC] p-4"
                                        >
                                            <legend className="px-1 text-sm font-semibold text-[#0F5132]">
                                                {eventLabels[event.event_type]}
                                                {event.event_type ===
                                                    'mappacci' && ' (opsional)'}
                                            </legend>
                                            <Field
                                                name={`events.${event.event_type}.event_date`}
                                                label="Tanggal"
                                                type="date"
                                                value={event.event_date}
                                                required={
                                                    event.event_type !==
                                                    'mappacci'
                                                }
                                                error={eventFieldError(
                                                    event.event_type,
                                                    'event_date',
                                                )}
                                                onChange={(value) =>
                                                    updateEvent(
                                                        event.event_type,
                                                        'event_date',
                                                        value,
                                                    )
                                                }
                                            />
                                            <div className="grid grid-cols-2 gap-3">
                                                <Field
                                                    name={`events.${event.event_type}.start_time`}
                                                    label="Mulai"
                                                    type="time"
                                                    value={event.start_time}
                                                    required={
                                                        event.event_type !==
                                                        'mappacci'
                                                    }
                                                    error={eventFieldError(
                                                        event.event_type,
                                                        'start_time',
                                                    )}
                                                    onChange={(value) =>
                                                        updateEvent(
                                                            event.event_type,
                                                            'start_time',
                                                            value,
                                                        )
                                                    }
                                                />
                                                <Field
                                                    name={`events.${event.event_type}.end_time`}
                                                    label="Selesai"
                                                    type="time"
                                                    value={event.end_time}
                                                    error={eventFieldError(
                                                        event.event_type,
                                                        'end_time',
                                                    )}
                                                    onChange={(value) =>
                                                        updateEvent(
                                                            event.event_type,
                                                            'end_time',
                                                            value,
                                                        )
                                                    }
                                                />
                                            </div>
                                        </fieldset>
                                    ))}
                                </div>

                                <div className="grid gap-4 border-t border-[#D5CFC4] pt-5">
                                    <div className="flex items-center gap-2 text-[#0F5132]">
                                        <MapPin size={18} aria-hidden="true" />
                                        <h2 className="font-semibold text-[#1B1C1A]">
                                            Lokasi resepsi
                                        </h2>
                                    </div>
                                    <Field
                                        name="venue_name"
                                        label="Nama gedung atau kediaman"
                                        value={form.venue_name}
                                        required
                                        error={errors.venue_name}
                                        onChange={(value) =>
                                            updateTextField('venue_name', value)
                                        }
                                    />
                                    <div className="grid gap-1.5">
                                        <label
                                            htmlFor="venue_address"
                                            className="text-sm font-semibold"
                                        >
                                            Alamat lengkap{' '}
                                            <span className="text-[#7A1C24]">
                                                *
                                            </span>
                                        </label>
                                        <textarea
                                            id="venue_address"
                                            value={form.venue_address}
                                            onChange={(event) =>
                                                updateTextField(
                                                    'venue_address',
                                                    event.target.value,
                                                )
                                            }
                                            rows={2}
                                            required
                                            aria-invalid={Boolean(
                                                errors.venue_address,
                                            )}
                                            className={`${inputClass(Boolean(errors.venue_address))} resize-y`}
                                        />
                                        {errors.venue_address && (
                                            <p
                                                className="text-sm text-red-700"
                                                role="alert"
                                            >
                                                {errors.venue_address}
                                            </p>
                                        )}
                                    </div>
                                    <Field
                                        name="maps_url"
                                        label="Tautan Google Maps (opsional)"
                                        type="url"
                                        value={form.maps_url}
                                        placeholder="https://maps.google.com/..."
                                        error={errors.maps_url}
                                        onChange={(value) =>
                                            updateTextField('maps_url', value)
                                        }
                                    />
                                </div>
                            </div>
                        )}

                        {currentStep === 4 && (
                            <div className="grid gap-7">
                                <div className="grid gap-2">
                                    <h1
                                        className="text-2xl font-semibold sm:text-3xl"
                                        style={{
                                            fontFamily:
                                                '"Playfair Display", serif',
                                        }}
                                    >
                                        Estimasi Tamu & Porsi
                                    </h1>
                                    <p className="text-sm leading-6 text-[#4A4E4B] sm:text-base">
                                        Masukkan jumlah undangan dan rasio tamu
                                        untuk menghitung target porsi.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <Field
                                        name="invitation_count"
                                        label="Jumlah undangan"
                                        type="number"
                                        min={1}
                                        max={5000}
                                        value={form.invitation_count}
                                        required
                                        error={errors.invitation_count}
                                        onChange={(value) =>
                                            setForm((previous) => ({
                                                ...previous,
                                                invitation_count: Number(value),
                                            }))
                                        }
                                    />
                                    <Field
                                        name="guest_multiplier"
                                        label="Rasio tamu per undangan"
                                        type="number"
                                        min={0.1}
                                        max={10}
                                        step={0.1}
                                        value={form.guest_multiplier}
                                        required
                                        error={errors.guest_multiplier}
                                        onChange={(value) =>
                                            setForm((previous) => ({
                                                ...previous,
                                                guest_multiplier: Number(value),
                                            }))
                                        }
                                    />
                                </div>

                                <div className="grid gap-4 rounded-xl border border-[#C5A059] bg-[#E6F0EB]/60 p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <span className="text-sm font-semibold text-[#0F5132]">
                                            Ringkasan acara
                                        </span>
                                        <span className="rounded-full bg-[#0F5132] px-3 py-1 text-sm font-semibold text-white tabular-nums">
                                            Target{' '}
                                            {targetPortions.toLocaleString(
                                                'id-ID',
                                            )}{' '}
                                            porsi
                                        </span>
                                    </div>
                                    <div className="grid gap-3 text-sm sm:grid-cols-2">
                                        <p>
                                            <span className="text-[#4A4E4B]">
                                                Konsep:
                                            </span>{' '}
                                            <strong>{conceptLabel}</strong>
                                        </p>
                                        <p>
                                            <span className="text-[#4A4E4B]">
                                                Konsumsi:
                                            </span>{' '}
                                            <strong>
                                                {form.catering_mode ===
                                                'self_cook'
                                                    ? 'Masak sendiri (Saro)'
                                                    : 'Katering'}
                                            </strong>
                                        </p>
                                        <p>
                                            <span className="text-[#4A4E4B]">
                                                Mempelai:
                                            </span>{' '}
                                            <strong>
                                                {brideAndGroom || 'Belum diisi'}
                                            </strong>
                                        </p>
                                        <p>
                                            <span className="text-[#4A4E4B]">
                                                Tanggal resepsi:
                                            </span>{' '}
                                            <strong>
                                                {eventDate ||
                                                    'Belum ditentukan'}
                                            </strong>
                                        </p>
                                        <p className="sm:col-span-2">
                                            <span className="text-[#4A4E4B]">
                                                Lokasi:
                                            </span>{' '}
                                            <strong>
                                                {form.venue_name ||
                                                    'Belum ditentukan'}
                                            </strong>
                                        </p>
                                    </div>
                                </div>
                                {activePreset && (
                                    <p className="text-sm text-[#4A4E4B]">
                                        Faktor awal {activePreset.name}:{' '}
                                        {activePreset.guest_multiplier.toLocaleString(
                                            'id-ID',
                                        )}{' '}
                                        tamu per undangan. Anda dapat
                                        mengubahnya di atas.
                                    </p>
                                )}
                            </div>
                        )}

                        {requestError && (
                            <p
                                className="mt-6 rounded-md bg-[#FFF1F0] p-3 text-sm text-[#7A1C24]"
                                role="alert"
                            >
                                {requestError}
                            </p>
                        )}
                        {statusMessage && (
                            <p
                                className="mt-5 text-sm text-[#4A4E4B]"
                                role="status"
                            >
                                {statusMessage}
                            </p>
                        )}
                    </section>
                </main>

                <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-[#D5CFC4] bg-white/95 shadow-sm backdrop-blur">
                    <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
                        <button
                            type="button"
                            onClick={() => navigateToStep(currentStep - 1)}
                            disabled={currentStep === 1 || isSaving}
                            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[#C5A059] px-4 text-sm font-semibold text-[#1B1C1A] transition hover:bg-[#F5F2EC] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <ArrowLeft size={17} aria-hidden="true" />
                            Kembali
                        </button>
                        <div className="flex items-center gap-3">
                            {isSaving && (
                                <span className="hidden text-sm text-[#4A4E4B] sm:inline">
                                    Menyimpan…
                                </span>
                            )}
                            <button
                                type="button"
                                onClick={continueToNextStep}
                                disabled={
                                    isSaving ||
                                    (currentStep === 1 && presets.length === 0)
                                }
                                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#0F5132] px-4 text-sm font-semibold text-white transition hover:bg-[#0A3622] focus-visible:ring-2 focus-visible:ring-[#C5A059] focus-visible:outline-none disabled:cursor-wait disabled:opacity-60 sm:px-5"
                            >
                                {currentStep === 4
                                    ? 'Simpan & buka dasbor'
                                    : 'Simpan & lanjut'}
                                {currentStep === 4 ? (
                                    <Check size={17} aria-hidden="true" />
                                ) : (
                                    <ArrowRight size={17} aria-hidden="true" />
                                )}
                            </button>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
