import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';

type InvitationData = {
    groom_name: string;
    bride_name: string;
    groom_parents: string;
    bride_parents: string;
    co_hosts: string | null;
    event_date: string | null;
    venue_name: string | null;
    venue_address: string | null;
    maps_url: string | null;
    concept: 'adat' | 'modern' | 'hybrid';
    cultural_preset: string | null;
    theme?:
        | 'lipak-sabbe-zamrud'
        | 'lontara-marun'
        | 'modern-minimalis'
        | 'emerald-editorial';
};

type Event = {
    id: number;
    name: string;
    date: string | null;
    start_time: string | null;
    end_time: string | null;
};

type Guest = {
    name: string;
    rsvp_status: 'pending' | 'attending' | 'declined';
    pax_count: number;
};

type Props = {
    invitation: InvitationData;
    events: Event[];
    guest: Guest | null;
    rsvpToken: string | null;
    invalidRsvpLink: boolean;
    rsvpUrl: string;
    daysUntilEvent: number | null;
    status: string | null;
};

type RSVPFields = {
    rsvp_token: string;
    rsvp_status: '' | 'attending' | 'declined';
    pax_count: number;
};

const focusStyle =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:focus-visible:outline-[#C5A059]';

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

function FieldError({ message, id }: { message?: string; id?: string }) {
    return message ? (
        <p
            id={id}
            className="mt-1 text-sm font-medium text-[#7A1C24] dark:text-[#F2C6C8]"
            role="alert"
        >
            {message}
        </p>
    ) : null;
}

export default function Invitation({
    invitation,
    events,
    guest,
    rsvpToken,
    invalidRsvpLink,
    rsvpUrl,
    daysUntilEvent,
    status,
}: Props) {
    const [opened, setOpened] = useState(false);
    const form = useForm<RSVPFields>({
        rsvp_token: rsvpToken ?? '',
        rsvp_status:
            guest?.rsvp_status === 'pending' ? '' : (guest?.rsvp_status ?? ''),
        pax_count: guest?.pax_count ?? 1,
    });

    function submitRSVP(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(rsvpUrl, { preserveScroll: true });
    }

    function selectStatus(nextStatus: 'attending' | 'declined') {
        form.setData((current) => ({
            ...current,
            rsvp_status: nextStatus,
            pax_count:
                nextStatus === 'declined' ? 0 : Math.max(current.pax_count, 1),
        }));
    }

    const conceptLabel =
        invitation.concept === 'adat'
            ? (invitation.cultural_preset ?? 'Adat')
            : invitation.concept === 'modern'
              ? 'Modern / Nasional'
              : `Hybrid${invitation.cultural_preset ? ` · ${invitation.cultural_preset}` : ''}`;

    const isMinimalis = invitation.theme === 'modern-minimalis';
    const isMarun = invitation.theme === 'lontara-marun';

    return (
        <>
            <Head
                title={`Undangan ${invitation.groom_name} dan ${invitation.bride_name}`}
            >
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <div
                className={`${isMinimalis ? 'bg-[#FAF8F5]' : 'lipak-sabbe-bg'} min-h-screen px-4 py-6 text-[#1B1C1A] sm:py-10 dark:bg-[#181A18] dark:text-[#F5F2EC]`}
            >
                <div className="mx-auto flex w-full max-w-md flex-col gap-5">
                    <header
                        className={`rounded-xl border-2 ${isMarun ? 'border-[#7A1C24]' : isMinimalis ? 'border-[#1B1C1A]' : 'border-[#C5A059]'} bg-white p-5 text-center dark:bg-[#222622]`}
                    >
                        <div
                            className={`rounded-lg border ${isMinimalis ? 'border-[#D5CFC4]' : 'border-[#C5A059]/60'} bg-[#FAF8F5] p-5 dark:bg-[#202420]`}
                        >
                            <p
                                className={`text-xs font-semibold tracking-wide uppercase ${isMinimalis ? 'text-[#4A4E4B] dark:text-muted-foreground' : 'text-[#7A1C24] dark:text-[#E8A6A9]'}`}
                            >
                                Undangan pernikahan · {conceptLabel}
                            </p>
                            <p className="mt-4 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                Dengan penuh kebahagiaan, kami mengundang
                                keluarga dan sahabat untuk merayakan pernikahan
                                kami.
                            </p>
                            <h1
                                className={`mt-5 ${isMinimalis ? 'font-sans' : 'font-display'} text-3xl leading-tight font-semibold ${isMarun ? 'text-[#7A1C24] dark:text-[#F2C6C8]' : 'text-[#0F5132] dark:text-[#D5E6DA]'}`}
                            >
                                {invitation.groom_name}
                                <span className="my-2 block text-xl font-medium text-[#775A19] italic dark:text-[#F0D9A5]">
                                    dan
                                </span>
                                {invitation.bride_name}
                            </h1>
                            <div className="mx-auto my-5 h-px w-20 bg-[#C5A059]" />
                            <p className="font-semibold text-[#1B1C1A] dark:text-foreground">
                                {displayDate(invitation.event_date)}
                            </p>
                            {invitation.venue_name && (
                                <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                    {invitation.venue_name}
                                </p>
                            )}
                            {guest && (
                                <p className="mt-4 rounded-md border border-[#D5CFC4] bg-[#F5F2EC] px-3 py-2 text-sm dark:border-border dark:bg-muted">
                                    Kepada {guest.name}
                                </p>
                            )}
                            <button
                                type="button"
                                aria-expanded={opened}
                                aria-controls="invitation-content"
                                onClick={() => setOpened((value) => !value)}
                                className={`mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-md bg-[#0F5132] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] ${focusStyle}`}
                            >
                                {opened
                                    ? 'Tutup isi undangan'
                                    : 'Buka undangan'}
                            </button>
                        </div>
                    </header>

                    <main
                        id="invitation-content"
                        hidden={!opened}
                        className="flex flex-col gap-5"
                    >
                        {status && (
                            <p
                                className="rounded-lg border border-[#0F5132] bg-[#E6F0EB] p-4 text-sm font-medium text-[#0F5132] dark:border-[#759882] dark:bg-[#25372C] dark:text-[#D5E6DA]"
                                role="status"
                            >
                                {status}
                            </p>
                        )}

                        <section
                            aria-labelledby="couple-title"
                            className="rounded-xl border border-[#D5CFC4] bg-white p-5 text-center dark:border-border dark:bg-card"
                        >
                            <h2
                                id="couple-title"
                                className="font-display text-2xl font-semibold text-[#1B1C1A] dark:text-foreground"
                            >
                                Mempelai
                            </h2>
                            <p className="mt-3 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                                Dengan penuh kebahagiaan, kami mengundang
                                keluarga dan sahabat untuk hadir dan berbagi
                                hari istimewa ini.
                            </p>
                            <div className="mt-4 grid gap-3">
                                <article className="rounded-lg border border-[#C5A059]/60 bg-[#F5F2EC] p-4 dark:bg-muted">
                                    <h3 className="font-display text-lg font-semibold text-[#0F5132] dark:text-[#D5E6DA]">
                                        {invitation.groom_name}
                                    </h3>
                                    <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                        Putra dari {invitation.groom_parents}
                                    </p>
                                </article>
                                <article className="rounded-lg border border-[#C5A059]/60 bg-[#F5F2EC] p-4 dark:bg-muted">
                                    <h3 className="font-display text-lg font-semibold text-[#0F5132] dark:text-[#D5E6DA]">
                                        {invitation.bride_name}
                                    </h3>
                                    <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                        Putri dari {invitation.bride_parents}
                                    </p>
                                </article>
                            </div>
                        </section>

                        <section
                            aria-labelledby="schedule-title"
                            className="rounded-xl border border-[#D5CFC4] bg-white p-5 dark:border-border dark:bg-card"
                        >
                            <h2
                                id="schedule-title"
                                className="text-center font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                            >
                                Waktu dan lokasi acara
                            </h2>
                            {daysUntilEvent !== null && daysUntilEvent >= 0 && (
                                <p className="mt-3 text-center text-sm font-semibold text-[#775A19] dark:text-[#F0D9A5]">
                                    {daysUntilEvent === 0
                                        ? 'Acara berlangsung hari ini'
                                        : `${daysUntilEvent.toLocaleString('id-ID')} hari menuju acara`}
                                </p>
                            )}
                            {events.length > 0 ? (
                                <ol className="mt-4 space-y-3">
                                    {events.map((event) => (
                                        <li
                                            key={event.id}
                                            className="rounded-lg border border-[#D5CFC4] bg-[#F5F2EC] p-4 dark:border-border dark:bg-muted"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                                <h3 className="font-semibold text-[#0F5132] dark:text-[#D5E6DA]">
                                                    {event.name}
                                                </h3>
                                                <p className="font-mono text-sm text-[#775A19] tabular-nums dark:text-[#F0D9A5]">
                                                    {event.start_time ?? ''}
                                                    {event.end_time
                                                        ? `–${event.end_time}`
                                                        : ''}
                                                </p>
                                            </div>
                                            <p className="mt-1 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                                                {displayDate(event.date)}
                                            </p>
                                        </li>
                                    ))}
                                </ol>
                            ) : (
                                <p className="mt-4 rounded-lg bg-[#F5F2EC] p-4 text-sm text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                                    Jadwal acara belum dicantumkan.
                                </p>
                            )}
                            {(invitation.venue_name ||
                                invitation.venue_address) && (
                                <address className="mt-4 text-center text-sm leading-6 text-[#4A4E4B] not-italic dark:text-muted-foreground">
                                    {invitation.venue_name && (
                                        <span className="block font-semibold text-[#1B1C1A] dark:text-foreground">
                                            {invitation.venue_name}
                                        </span>
                                    )}
                                    {invitation.venue_address}
                                </address>
                            )}
                            {invitation.maps_url && (
                                <a
                                    href={invitation.maps_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    referrerPolicy="no-referrer"
                                    className={`mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-md border border-[#C5A059] px-4 py-2 text-sm font-semibold text-[#412D00] hover:bg-[#FFEFD7] active:bg-[#F5E2C2] dark:text-[#F0D9A5] dark:hover:bg-[#3A3325] ${focusStyle}`}
                                >
                                    Buka peta Google Maps
                                </a>
                            )}
                        </section>

                        <section
                            id="rsvp"
                            aria-labelledby="rsvp-title"
                            className="scroll-mt-4 rounded-xl border border-[#C5A059] bg-white p-5 dark:bg-card"
                        >
                            <div className="text-center">
                                <h2
                                    id="rsvp-title"
                                    className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                                >
                                    Konfirmasi kehadiran
                                </h2>
                                <p className="mt-1 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                                    Jawaban ini membantu keluarga meninjau
                                    kebutuhan jumlah tamu.
                                </p>
                            </div>
                            {guest && rsvpToken ? (
                                <form
                                    onSubmit={submitRSVP}
                                    className="mt-4 grid gap-4"
                                >
                                    <input
                                        type="hidden"
                                        name="rsvp_token"
                                        value={form.data.rsvp_token}
                                        readOnly
                                    />
                                    <fieldset
                                        className="grid gap-2"
                                        aria-describedby={
                                            form.errors.rsvp_status
                                                ? 'rsvp-status-error'
                                                : undefined
                                        }
                                    >
                                        <legend className="mb-1 text-sm font-semibold">
                                            Status kehadiran{' '}
                                            <span aria-hidden="true">*</span>
                                        </legend>
                                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                            <label
                                                className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm font-semibold ${form.data.rsvp_status === 'attending' ? 'border-[#0F5132] bg-[#E6F0EB] text-[#0F5132] dark:border-[#759882] dark:bg-[#25372C] dark:text-[#D5E6DA]' : 'border-[#737874] bg-white dark:border-[#A4AAA5] dark:bg-background'} ${focusStyle}`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="rsvp_status"
                                                    value="attending"
                                                    checked={
                                                        form.data
                                                            .rsvp_status ===
                                                        'attending'
                                                    }
                                                    onChange={() =>
                                                        selectStatus(
                                                            'attending',
                                                        )
                                                    }
                                                    aria-invalid={Boolean(
                                                        form.errors.rsvp_status,
                                                    )}
                                                    aria-describedby={
                                                        form.errors.rsvp_status
                                                            ? 'rsvp-status-error'
                                                            : undefined
                                                    }
                                                    className="size-4 accent-[#0F5132] dark:accent-[#C5A059]"
                                                />
                                                InsyaAllah hadir
                                            </label>
                                            <label
                                                className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm font-semibold ${form.data.rsvp_status === 'declined' ? 'border-[#7A1C24] bg-[#FFEDEC] text-[#551E22] dark:border-[#E8A6A9] dark:bg-[#47292A] dark:text-[#F2C6C8]' : 'border-[#737874] bg-white dark:border-[#A4AAA5] dark:bg-background'} ${focusStyle}`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="rsvp_status"
                                                    value="declined"
                                                    checked={
                                                        form.data
                                                            .rsvp_status ===
                                                        'declined'
                                                    }
                                                    onChange={() =>
                                                        selectStatus('declined')
                                                    }
                                                    aria-invalid={Boolean(
                                                        form.errors.rsvp_status,
                                                    )}
                                                    aria-describedby={
                                                        form.errors.rsvp_status
                                                            ? 'rsvp-status-error'
                                                            : undefined
                                                    }
                                                    className="size-4 accent-[#7A1C24] dark:accent-[#E8A6A9]"
                                                />
                                                Berhalangan hadir
                                            </label>
                                        </div>
                                        <FieldError
                                            id="rsvp-status-error"
                                            message={form.errors.rsvp_status}
                                        />
                                    </fieldset>
                                    {form.data.rsvp_status === 'attending' && (
                                        <div>
                                            <label
                                                htmlFor="rsvp-pax"
                                                className="mb-1.5 block text-sm font-semibold"
                                            >
                                                Jumlah tamu yang hadir{' '}
                                                <span aria-hidden="true">
                                                    *
                                                </span>
                                            </label>
                                            <input
                                                id="rsvp-pax"
                                                type="number"
                                                min={1}
                                                max={5000}
                                                required
                                                value={form.data.pax_count}
                                                onChange={(event) =>
                                                    form.setData(
                                                        'pax_count',
                                                        Number(
                                                            event.target.value,
                                                        ),
                                                    )
                                                }
                                                aria-invalid={Boolean(
                                                    form.errors.pax_count,
                                                )}
                                                className={`min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm dark:bg-background ${focusStyle}`}
                                            />
                                            <FieldError
                                                message={form.errors.pax_count}
                                            />
                                        </div>
                                    )}
                                    <FieldError
                                        message={form.errors.rsvp_token}
                                    />
                                    <button
                                        type="submit"
                                        disabled={
                                            form.processing ||
                                            !form.data.rsvp_status
                                        }
                                        className={`inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] disabled:cursor-not-allowed disabled:opacity-60 ${focusStyle}`}
                                    >
                                        {form.processing
                                            ? 'Mengirim konfirmasi…'
                                            : 'Kirim konfirmasi RSVP'}
                                    </button>
                                </form>
                            ) : invalidRsvpLink ? (
                                <p
                                    className="mt-4 rounded-lg border border-[#7A1C24] bg-[#FFEDEC] p-4 text-sm text-[#551E22] dark:border-[#E8A6A9] dark:bg-[#47292A] dark:text-[#F2C6C8]"
                                    role="alert"
                                >
                                    Tautan RSVP tidak dikenali. Hubungi keluarga
                                    penyelenggara untuk meminta tautan yang
                                    benar.
                                </p>
                            ) : (
                                <p className="mt-4 rounded-lg bg-[#F5F2EC] p-4 text-sm leading-6 text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                                    RSVP tersedia melalui tautan pribadi yang
                                    dibagikan oleh keluarga penyelenggara.
                                </p>
                            )}
                        </section>

                        {invitation.co_hosts && (
                            <footer className="rounded-xl border border-[#D5CFC4] bg-white p-5 text-center dark:border-border dark:bg-card">
                                <p className="text-xs font-semibold tracking-wide text-[#7A1C24] uppercase dark:text-[#E8A6A9]">
                                    Turut mengundang
                                </p>
                                <p className="mt-2 text-sm leading-6 whitespace-pre-line text-[#4A4E4B] dark:text-muted-foreground">
                                    {invitation.co_hosts}
                                </p>
                            </footer>
                        )}
                    </main>
                    {!opened && (
                        <p className="text-center text-xs text-[#4A4E4B] dark:text-muted-foreground">
                            RancangNikah
                        </p>
                    )}
                </div>
            </div>
        </>
    );
}
