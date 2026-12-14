import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CircleDollarSign,
    Clock3,
    CookingPot,
    ShoppingBasket,
    Users,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import PublicLayout from '@/layouts/public-layout';
import { dashboard, register } from '@/routes';

type Recipe = {
    id: number;
    name: string;
    category: string;
    base_portions: number;
};

type Preset = {
    id: number;
    name: string;
    guest_multiplier: number | string;
    recipes: Recipe[];
};

type ShoppingItem = {
    name: string;
    quantity: number;
    unit: string;
    unit_price: number;
    subtotal: number;
};

type ShoppingPhase = {
    label: string;
    items: ShoppingItem[];
    subtotal: number;
};

type Calculation = {
    mode: 'self_cook' | 'catering';
    preset_name?: string;
    target_portions: number;
    shopping_phases?: Record<
        'dry_h_minus_2' | 'fresh_h_minus_1',
        ShoppingPhase
    >;
    allocation?: {
        buffet_portions: number;
        stall_portions: number;
        recommended_stall_menus: number;
        portions_per_stall: number;
    };
    total_estimated_cost: number | null;
    cost_per_portion?: number | null;
    whatsapp_text?: string;
};

type Props = {
    presets: Preset[];
    initialCalculation: Calculation | null;
    calculateUrl: string;
};

type ValidationResponse = {
    errors?: Record<string, string[]>;
    message?: string;
};

const currency = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const quantityFormat = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 1,
});

export default function Calculator({
    presets,
    initialCalculation,
    calculateUrl,
}: Props) {
    const { auth } = usePage().props;
    const defaultPreset = presets[0];
    const [presetId, setPresetId] = useState(String(defaultPreset?.id ?? ''));
    const [invitationCount, setInvitationCount] = useState('100');
    const [mode, setMode] = useState<'self_cook' | 'catering'>('self_cook');
    const [selectedRecipeIds, setSelectedRecipeIds] = useState<number[]>(
        defaultPreset?.recipes.map((recipe) => recipe.id) ?? [],
    );
    const [cateringPrice, setCateringPrice] = useState('');
    const [calculation, setCalculation] = useState<Calculation | null>(
        initialCalculation,
    );
    const [validationErrors, setValidationErrors] = useState<
        Record<string, string[]>
    >({});
    const [errorMessage, setErrorMessage] = useState('');
    const [isCalculating, setIsCalculating] = useState(false);
    const [activePhase, setActivePhase] = useState<
        'dry_h_minus_2' | 'fresh_h_minus_1'
    >('dry_h_minus_2');

    const selectedPreset = presets.find(
        (preset) => String(preset.id) === presetId,
    );
    const multiplier = Number(selectedPreset?.guest_multiplier ?? 0);
    const liveTargetPortions = Math.ceil(
        (Number(invitationCount) || 0) * multiplier,
    );
    const activeShoppingPhase = calculation?.shopping_phases?.[activePhase];

    function clearCalculation(): void {
        setCalculation(null);
        setValidationErrors({});
        setErrorMessage('');
    }

    function handlePresetChange(value: string): void {
        setPresetId(value);
        const preset = presets.find((item) => String(item.id) === value);
        setSelectedRecipeIds(preset?.recipes.map((recipe) => recipe.id) ?? []);
        clearCalculation();
    }

    function toggleRecipe(recipeId: number): void {
        setSelectedRecipeIds((current) =>
            current.includes(recipeId)
                ? current.filter((id) => id !== recipeId)
                : [...current, recipeId],
        );
        clearCalculation();
    }

    async function submitCalculation(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setIsCalculating(true);
        setValidationErrors({});
        setErrorMessage('');

        const csrfToken = document.querySelector<HTMLMetaElement>(
            'meta[name="csrf-token"]',
        )?.content;

        try {
            const response = await fetch(calculateUrl, {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
                body: JSON.stringify({
                    cultural_preset_id: Number(presetId),
                    invitation_count: Number(invitationCount),
                    catering_mode: mode,
                    selected_recipe_ids: selectedRecipeIds,
                    catering_price_per_pax: cateringPrice
                        ? Number(cateringPrice)
                        : null,
                }),
            });
            const payload = (await response.json()) as
                | Calculation
                | ValidationResponse;

            if (!response.ok) {
                const validation = payload as ValidationResponse;
                setValidationErrors(validation.errors ?? {});
                setErrorMessage(
                    validation.message ??
                        'Periksa kembali data yang Anda masukkan.',
                );
                return;
            }

            setCalculation(payload as Calculation);
            setActivePhase('dry_h_minus_2');
        } catch {
            setErrorMessage(
                'Kalkulasi belum dapat dimuat. Periksa koneksi lalu coba lagi.',
            );
        } finally {
            setIsCalculating(false);
        }
    }

    function getEstimatedCostLabel(): string {
        if (calculation?.total_estimated_cost != null) {
            return currency.format(calculation.total_estimated_cost);
        }

        if (calculation && mode === 'catering') {
            return 'Isi harga per porsi';
        }

        return 'Belum dihitung';
    }

    const invitationError = validationErrors.invitation_count?.[0];
    const presetError = validationErrors.cultural_preset_id?.[0];
    const priceError = validationErrors.catering_price_per_pax?.[0];

    return (
        <PublicLayout>
            <Head title="Kalkulator Dapur dan Katering">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link
                    rel="preconnect"
                    href="https://fonts.gstatic.com"
                    crossOrigin="anonymous"
                />
                <link
                    href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Playfair+Display:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
                    rel="stylesheet"
                />
            </Head>

            <div className="mx-auto max-w-7xl px-6 py-8 sm:py-10">
                <div className="mb-7 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="mb-2 text-sm font-semibold tracking-wide text-[#775A19] dark:text-[#C5A059]">
                            PERENCANAAN KONSUMSI
                        </p>
                        <h1
                            className="text-3xl font-semibold tracking-tight text-[#1B1C1A] sm:text-4xl dark:text-[#F5F2EC]"
                            style={{
                                fontFamily:
                                    '"Playfair Display", Georgia, serif',
                            }}
                        >
                            Kalkulator Dapur (Saro) &amp; Katering
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#4A4E4B] sm:text-base dark:text-[#D1D5D1]">
                            Hitung kebutuhan bahan atau pembagian porsi dari
                            jumlah undangan. Sesuaikan estimasi biaya dengan
                            harga yang Anda miliki.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-[#D5CFC4] bg-white px-4 py-3 text-sm text-[#4A4E4B] dark:border-[#484B47] dark:bg-[#222622] dark:text-[#D1D5D1]">
                        <Users
                            aria-hidden="true"
                            className="size-4 text-[#0F5132] dark:text-[#B9D2C3]"
                        />
                        <span>Faktor tamu:</span>
                        <strong className="font-mono text-[#0F5132] dark:text-[#B9D2C3]">
                            {multiplier.toLocaleString('id-ID')}×
                        </strong>
                    </div>
                </div>

                {presets.length === 0 ? (
                    <section className="rounded-2xl border border-[#D5CFC4] bg-white p-8 text-center dark:border-[#484B47] dark:bg-[#222622]">
                        <h2 className="text-xl font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                            Kalkulator belum tersedia
                        </h2>
                        <p className="mt-2 text-sm text-[#4A4E4B] dark:text-[#D1D5D1]">
                            Preset menu belum tersedia. Silakan coba kembali
                            setelah data kalkulator disiapkan.
                        </p>
                    </section>
                ) : (
                    <div className="grid items-start gap-6 lg:grid-cols-[minmax(300px,0.82fr)_minmax(0,1.18fr)]">
                        <form
                            onSubmit={submitCalculation}
                            className="rounded-2xl border border-[#D5CFC4] bg-white p-5 shadow-sm sm:p-6 dark:border-[#484B47] dark:bg-[#222622]"
                        >
                            <div className="mb-6 flex items-center gap-3">
                                <span className="flex size-10 items-center justify-center rounded-xl bg-[#E6F0EB] text-[#0F5132] dark:bg-[#25372C] dark:text-[#B9D2C3]">
                                    <CookingPot
                                        aria-hidden="true"
                                        className="size-5"
                                    />
                                </span>
                                <div>
                                    <h2 className="font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                        Atur kebutuhan
                                    </h2>
                                    <p className="text-sm text-[#646A65] dark:text-[#B8BEB8]">
                                        Ubah pilihan lalu hitung ulang.
                                    </p>
                                </div>
                            </div>

                            <fieldset className="mb-6">
                                <legend className="mb-2 text-sm font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                    Mode konsumsi
                                </legend>
                                <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F5F2EC] p-1 dark:bg-[#292D29]">
                                    <button
                                        type="button"
                                        aria-pressed={mode === 'self_cook'}
                                        onClick={() => {
                                            setMode('self_cook');
                                            clearCalculation();
                                        }}
                                        className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132] ${mode === 'self_cook' ? 'bg-[#0F5132] text-white shadow-sm' : 'text-[#4A4E4B] hover:bg-white dark:text-[#D1D5D1] dark:hover:bg-[#222622]'}`}
                                    >
                                        Masak sendiri (Saro)
                                    </button>
                                    <button
                                        type="button"
                                        aria-pressed={mode === 'catering'}
                                        onClick={() => {
                                            setMode('catering');
                                            clearCalculation();
                                        }}
                                        className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132] ${mode === 'catering' ? 'bg-[#0F5132] text-white shadow-sm' : 'text-[#4A4E4B] hover:bg-white dark:text-[#D1D5D1] dark:hover:bg-[#222622]'}`}
                                    >
                                        Katering
                                    </button>
                                </div>
                            </fieldset>

                            <div className="mb-5 grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <label
                                        htmlFor="preset"
                                        className="text-sm font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]"
                                    >
                                        Konsep / preset
                                    </label>
                                    <Select
                                        value={presetId}
                                        onValueChange={handlePresetChange}
                                    >
                                        <SelectTrigger
                                            id="preset"
                                            size="lg"
                                            className="w-full"
                                        >
                                            <SelectValue placeholder="Pilih konsep / preset" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {presets.map((preset) => (
                                                <SelectItem
                                                    key={preset.id}
                                                    value={String(preset.id)}
                                                >
                                                    {preset.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {presetError && (
                                        <p className="text-sm text-[#BA1A1A] dark:text-[#FFB4AB]">
                                            {presetError}
                                        </p>
                                    )}
                                </div>
                                <div className="grid gap-2">
                                    <label
                                        htmlFor="invitation-count"
                                        className="text-sm font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]"
                                    >
                                        Undangan disebar
                                    </label>
                                    <input
                                        id="invitation-count"
                                        type="number"
                                        min="20"
                                        max="5000"
                                        required
                                        value={invitationCount}
                                        onChange={(event) => {
                                            setInvitationCount(
                                                event.target.value,
                                            );
                                            clearCalculation();
                                        }}
                                        className="h-11 rounded-lg border border-[#D5CFC4] bg-white px-3 font-mono text-sm text-[#1B1C1A] outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/20 dark:border-[#6A706A] dark:bg-[#1B1E1B] dark:text-[#F5F2EC]"
                                    />
                                    {invitationError && (
                                        <p className="text-sm text-[#BA1A1A] dark:text-[#FFB4AB]">
                                            {invitationError}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="mb-6 flex items-center justify-between rounded-xl bg-[#E6F0EB] px-4 py-3 dark:bg-[#25372C]">
                                <span className="text-sm text-[#0A3622] dark:text-[#D5E6DA]">
                                    Perkiraan porsi
                                </span>
                                <strong className="font-mono text-lg text-[#0F5132] dark:text-[#B9D2C3]">
                                    {liveTargetPortions.toLocaleString('id-ID')}
                                </strong>
                            </div>

                            {mode === 'self_cook' ? (
                                <fieldset className="mb-6">
                                    <legend className="mb-3 text-sm font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                        Pilih menu
                                    </legend>
                                    <div className="grid gap-2">
                                        {selectedPreset?.recipes.map(
                                            (recipe) => {
                                                const checked =
                                                    selectedRecipeIds.includes(
                                                        recipe.id,
                                                    );

                                                return (
                                                    <label
                                                        key={recipe.id}
                                                        className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 transition ${checked ? 'border-[#0F5132]/40 bg-[#E6F0EB]/60 dark:border-[#C5A059]/60 dark:bg-[#25372C]' : 'border-[#D5CFC4] hover:bg-[#F5F2EC] dark:border-[#484B47] dark:hover:bg-[#292D29]'}`}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={() =>
                                                                toggleRecipe(
                                                                    recipe.id,
                                                                )
                                                            }
                                                            className="mt-0.5 size-4 rounded border-[#737874] accent-[#0F5132] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132]"
                                                        />
                                                        <span className="min-w-0">
                                                            <span className="block text-sm font-medium text-[#1B1C1A] dark:text-[#F5F2EC]">
                                                                {recipe.name}
                                                            </span>
                                                            <span className="mt-0.5 block text-xs text-[#646A65] dark:text-[#B8BEB8]">
                                                                Takaran dasar{' '}
                                                                {recipe.base_portions.toLocaleString(
                                                                    'id-ID',
                                                                )}{' '}
                                                                porsi
                                                            </span>
                                                        </span>
                                                    </label>
                                                );
                                            },
                                        )}
                                    </div>
                                    {validationErrors[
                                        'selected_recipe_ids.0'
                                    ]?.[0] && (
                                        <p className="mt-2 text-sm text-[#BA1A1A] dark:text-[#FFB4AB]">
                                            {
                                                validationErrors[
                                                    'selected_recipe_ids.0'
                                                ][0]
                                            }
                                        </p>
                                    )}
                                </fieldset>
                            ) : (
                                <div className="mb-6 grid gap-2">
                                    <label
                                        htmlFor="catering-price"
                                        className="text-sm font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]"
                                    >
                                        Estimasi biaya katering per porsi{' '}
                                        <span className="font-normal text-[#646A65] dark:text-[#B8BEB8]">
                                            (opsional)
                                        </span>
                                    </label>
                                    <div className="flex h-11 items-center rounded-lg border border-[#D5CFC4] bg-white focus-within:border-[#0F5132] focus-within:ring-2 focus-within:ring-[#0F5132]/20 dark:border-[#6A706A] dark:bg-[#1B1E1B]">
                                        <span className="pl-3 text-sm text-[#646A65] dark:text-[#B8BEB8]">
                                            Rp
                                        </span>
                                        <input
                                            id="catering-price"
                                            type="number"
                                            min="1"
                                            value={cateringPrice}
                                            onChange={(event) => {
                                                setCateringPrice(
                                                    event.target.value,
                                                );
                                                clearCalculation();
                                            }}
                                            placeholder="Isi dari penawaran vendor"
                                            className="h-full min-w-0 flex-1 border-0 bg-transparent px-2 text-sm text-[#1B1C1A] outline-none focus:ring-0 dark:text-[#F5F2EC]"
                                        />
                                    </div>
                                    <p className="text-xs leading-5 text-[#646A65] dark:text-[#B8BEB8]">
                                        Total biaya hanya dihitung jika Anda
                                        memasukkan nominal dari vendor.
                                    </p>
                                    {priceError && (
                                        <p className="text-sm text-[#BA1A1A] dark:text-[#FFB4AB]">
                                            {priceError}
                                        </p>
                                    )}
                                </div>
                            )}

                            {errorMessage && (
                                <p
                                    role="alert"
                                    className="mb-4 rounded-lg bg-[#FFDAD6] px-3 py-2 text-sm text-[#93000A] dark:bg-[#551E22] dark:text-[#FFEDEC]"
                                >
                                    {errorMessage}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={isCalculating || !presetId}
                                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0F5132] px-5 py-3 font-semibold text-white transition hover:bg-[#0A3622] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isCalculating
                                    ? 'Menghitung…'
                                    : 'Hitung kebutuhan'}
                                {!isCalculating && (
                                    <ArrowRight
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                )}
                            </button>
                        </form>

                        <section aria-live="polite" className="grid gap-5">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <article className="rounded-2xl bg-[#0F5132] p-5 text-white shadow-sm sm:p-6">
                                    <div className="flex items-center gap-2 text-sm text-white/80">
                                        <Users
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Target porsi
                                    </div>
                                    <p className="mt-3 font-mono text-3xl font-semibold">
                                        {(
                                            calculation?.target_portions ??
                                            liveTargetPortions
                                        ).toLocaleString('id-ID')}
                                    </p>
                                    <p className="mt-1 text-sm text-white/75">
                                        {selectedPreset?.name ?? 'Pilih preset'}
                                    </p>
                                </article>
                                <article className="rounded-2xl border border-[#D5CFC4] bg-white p-5 shadow-sm sm:p-6 dark:border-[#484B47] dark:bg-[#222622]">
                                    <div className="flex items-center gap-2 text-sm text-[#4A4E4B] dark:text-[#D1D5D1]">
                                        <CircleDollarSign
                                            aria-hidden="true"
                                            className="size-4 text-[#775A19] dark:text-[#C5A059]"
                                        />
                                        Estimasi biaya
                                    </div>
                                    <p className="mt-3 text-2xl font-semibold text-[#0F5132] dark:text-[#B9D2C3]">
                                        {getEstimatedCostLabel()}
                                    </p>
                                    <p className="mt-1 text-xs leading-5 text-[#646A65] dark:text-[#B8BEB8]">
                                        {mode === 'self_cook'
                                            ? 'Mengikuti estimasi contoh bahan, bukan harga pasar terkini.'
                                            : 'Masukkan biaya per porsi dari penawaran vendor.'}
                                    </p>
                                </article>
                            </div>

                            {mode === 'catering' ? (
                                <div className="rounded-2xl border border-[#D5CFC4] bg-white p-5 shadow-sm sm:p-6 dark:border-[#484B47] dark:bg-[#222622]">
                                    <div className="mb-5 flex items-center justify-between gap-3">
                                        <div>
                                            <h2 className="font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                                Pembagian porsi katering
                                            </h2>
                                            <p className="mt-1 text-sm text-[#646A65] dark:text-[#B8BEB8]">
                                                Rasio awal sesuai PRD: 60%
                                                buffet dan 40% gubukan.
                                            </p>
                                        </div>
                                        <ShoppingBasket
                                            aria-hidden="true"
                                            className="size-5 shrink-0 text-[#0F5132] dark:text-[#B9D2C3]"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div className="rounded-xl bg-[#E6F0EB] p-4 dark:bg-[#25372C]">
                                            <p className="text-sm text-[#4A4E4B] dark:text-[#D5E6DA]">
                                                Buffet utama · 60%
                                            </p>
                                            <p className="mt-2 font-mono text-2xl font-semibold text-[#0F5132] dark:text-[#B9D2C3]">
                                                {(
                                                    calculation?.allocation
                                                        ?.buffet_portions ??
                                                    Math.ceil(
                                                        liveTargetPortions *
                                                            0.6,
                                                    )
                                                ).toLocaleString('id-ID')}
                                            </p>
                                            <p className="mt-1 text-xs text-[#4A4E4B] dark:text-[#D1D5D1]">
                                                porsi
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-[#FFEFD7] p-4 dark:bg-[#3A3325]">
                                            <p className="text-sm text-[#4A4E4B] dark:text-[#F0D9A5]">
                                                Gubukan / stall · 40%
                                            </p>
                                            <p className="mt-2 font-mono text-2xl font-semibold text-[#775A19] dark:text-[#F0D9A5]">
                                                {(
                                                    calculation?.allocation
                                                        ?.stall_portions ??
                                                    liveTargetPortions -
                                                        Math.ceil(
                                                            liveTargetPortions *
                                                                0.6,
                                                        )
                                                ).toLocaleString('id-ID')}
                                            </p>
                                            <p className="mt-1 text-xs text-[#4A4E4B] dark:text-[#D1D5D1]">
                                                porsi keseluruhan
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-[#D5CFC4] bg-white p-5 shadow-sm sm:p-6 dark:border-[#484B47] dark:bg-[#222622]">
                                    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <h2 className="font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]">
                                                Daftar belanja
                                            </h2>
                                            <p className="mt-1 text-sm text-[#646A65] dark:text-[#B8BEB8]">
                                                Estimasi harga contoh. Sesuaikan
                                                dengan harga pasar setempat.
                                            </p>
                                        </div>
                                        {calculation?.whatsapp_text && (
                                            <a
                                                href={`https://wa.me/?text=${encodeURIComponent(calculation.whatsapp_text)}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="rounded-lg border border-[#0F5132]/30 px-3 py-2 text-sm font-semibold text-[#0F5132] transition hover:bg-[#E6F0EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132] dark:border-[#B9D2C3]/40 dark:text-[#B9D2C3] dark:hover:bg-[#25372C]"
                                            >
                                                Bagikan ringkasan
                                            </a>
                                        )}
                                        {calculation?.mode === 'self_cook' && (
                                            <Link
                                                href={
                                                    auth.user
                                                        ? dashboard()
                                                        : register()
                                                }
                                                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#0F5132] px-3 py-2 text-sm font-semibold text-[#0F5132] transition hover:bg-[#E6F0EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132] dark:border-[#C5A059] dark:text-[#D5E6DA] dark:hover:bg-[#25372C]"
                                            >
                                                Simpan acara untuk akses PDF
                                                Paket Komplit
                                            </Link>
                                        )}
                                    </div>

                                    <div
                                        role="tablist"
                                        aria-label="Jadwal belanja"
                                        className="mb-4 flex flex-wrap gap-2"
                                    >
                                        {(
                                            [
                                                [
                                                    'dry_h_minus_2',
                                                    'Bahan kering · H-2',
                                                ],
                                                [
                                                    'fresh_h_minus_1',
                                                    'Bahan segar · H-1',
                                                ],
                                            ] as const
                                        ).map(([phase, label]) => (
                                            <button
                                                key={phase}
                                                type="button"
                                                role="tab"
                                                aria-selected={
                                                    activePhase === phase
                                                }
                                                onClick={() =>
                                                    setActivePhase(phase)
                                                }
                                                className={`rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132] ${activePhase === phase ? 'bg-[#E6F0EB] text-[#0F5132] dark:bg-[#0F5132] dark:text-white' : 'bg-[#F5F2EC] text-[#4A4E4B] hover:bg-[#EFECE4] dark:bg-[#292D29] dark:text-[#D1D5D1] dark:hover:bg-[#323732]'}`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>

                                    <div
                                        role="tabpanel"
                                        className="overflow-x-auto rounded-xl border border-[#D5CFC4] dark:border-[#484B47]"
                                    >
                                        {activeShoppingPhase?.items.length ? (
                                            <table className="w-full min-w-[500px] text-left text-sm">
                                                <thead className="bg-[#F5F2EC] text-xs tracking-wide text-[#4A4E4B] uppercase dark:bg-[#292D29] dark:text-[#D1D5D1]">
                                                    <tr>
                                                        <th
                                                            scope="col"
                                                            className="px-4 py-3 font-semibold"
                                                        >
                                                            Bahan
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="px-4 py-3 font-semibold"
                                                        >
                                                            Jumlah
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="px-4 py-3 text-right font-semibold"
                                                        >
                                                            Estimasi
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-[#D5CFC4] dark:divide-[#484B47]">
                                                    {activeShoppingPhase.items.map(
                                                        (item) => (
                                                            <tr
                                                                key={`${item.name}-${item.unit}`}
                                                                className="hover:bg-[#FAF8F5] dark:hover:bg-[#292D29]/60"
                                                            >
                                                                <th
                                                                    scope="row"
                                                                    className="px-4 py-3 font-medium text-[#1B1C1A] dark:text-[#F5F2EC]"
                                                                >
                                                                    {item.name}
                                                                </th>
                                                                <td className="px-4 py-3 font-mono text-xs text-[#4A4E4B] dark:text-[#D1D5D1]">
                                                                    {quantityFormat.format(
                                                                        item.quantity,
                                                                    )}{' '}
                                                                    {item.unit}
                                                                </td>
                                                                <td className="px-4 py-3 text-right font-mono text-xs text-[#1B1C1A] dark:text-[#F5F2EC]">
                                                                    {currency.format(
                                                                        item.subtotal,
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        ),
                                                    )}
                                                </tbody>
                                                <tfoot className="bg-[#F5F2EC] dark:bg-[#292D29]">
                                                    <tr>
                                                        <th
                                                            scope="row"
                                                            colSpan={2}
                                                            className="px-4 py-3 text-sm font-semibold text-[#1B1C1A] dark:text-[#F5F2EC]"
                                                        >
                                                            Subtotal fase
                                                        </th>
                                                        <td className="px-4 py-3 text-right font-mono text-sm font-semibold text-[#0F5132] dark:text-[#B9D2C3]">
                                                            {currency.format(
                                                                activeShoppingPhase.subtotal,
                                                            )}
                                                        </td>
                                                    </tr>
                                                </tfoot>
                                            </table>
                                        ) : (
                                            <div className="px-4 py-10 text-center">
                                                <ShoppingBasket
                                                    aria-hidden="true"
                                                    className="mx-auto size-6 text-[#646A65] dark:text-[#B8BEB8]"
                                                />
                                                <p className="mt-2 text-sm font-medium text-[#1B1C1A] dark:text-[#F5F2EC]">
                                                    Belum ada bahan untuk
                                                    ditampilkan
                                                </p>
                                                <p className="mt-1 text-sm text-[#646A65] dark:text-[#B8BEB8]">
                                                    Pilih menu, lalu hitung
                                                    kebutuhan.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            <p className="flex items-start gap-2 px-1 text-xs leading-5 text-[#646A65] dark:text-[#B8BEB8]">
                                <Clock3
                                    aria-hidden="true"
                                    className="mt-0.5 size-4 shrink-0"
                                />
                                Perhitungan mengikuti faktor tamu pada preset.
                                Konfirmasi kembali takaran dan harga kepada
                                keluarga atau vendor.
                            </p>
                        </section>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
