import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type Role = 'editor' | 'viewer';

type Member = {
    id: number;
    email: string;
    name: string | null;
    role: Role;
    accepted: boolean;
    invite_url: string | null;
    update_url: string;
    delete_url: string;
};

type Props = {
    project: {
        id: number;
        name: string;
    };
    members: Member[];
    urls: {
        summary: string;
        store: string;
    };
    status: string | null;
};

const focusStyle =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:focus-visible:outline-[#C5A059]';

const inputStyle = `min-h-11 w-full rounded-md border border-[#737874] bg-white px-3 py-2 text-sm text-[#1B1C1A] dark:border-[#A4AAA5] dark:bg-background dark:text-foreground ${focusStyle}`;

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

function roleLabel(role: Role): string {
    return role === 'editor' ? 'Editor' : 'Lihat saja';
}

function MemberRow({ member }: { member: Member }) {
    const [busy, setBusy] = useState(false);
    const shareUrl = member.invite_url
        ? `https://wa.me/?text=${encodeURIComponent(`Undangan panitia RancangNikah: ${member.invite_url}`)}`
        : null;

    function updateRole(role: Role) {
        setBusy(true);
        router.patch(
            member.update_url,
            { role },
            {
                preserveScroll: true,
                onFinish: () => setBusy(false),
            },
        );
    }

    function removeMember() {
        if (!window.confirm(`Cabut akses ${member.email} dari acara ini?`)) {
            return;
        }

        setBusy(true);
        router.delete(member.delete_url, {
            preserveScroll: true,
            onFinish: () => setBusy(false),
        });
    }

    return (
        <li className="grid min-w-0 gap-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
                <p className="font-semibold break-words text-[#1B1C1A] dark:text-foreground">
                    {member.name || member.email}
                </p>
                {member.name && (
                    <p className="mt-1 text-sm break-all text-[#4A4E4B] dark:text-muted-foreground">
                        {member.email}
                    </p>
                )}
                <p className="mt-2 text-sm text-[#4A4E4B] dark:text-muted-foreground">
                    {member.accepted
                        ? 'Undangan diterima'
                        : 'Menunggu anggota membuka tautan'}
                    {' · '}
                    {roleLabel(member.role)}
                </p>
            </div>
            <div className="flex flex-wrap gap-2">
                {!member.accepted && shareUrl && (
                    <a
                        href={shareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex min-h-11 items-center justify-center rounded-md border border-[#15803D] px-3 py-2 text-sm font-semibold text-[#14532D] hover:bg-[#DCFCE7] active:bg-[#BBF7D0] dark:border-[#15803D] dark:text-[#DCFCE7] dark:hover:bg-[#14532D] ${focusStyle}`}
                    >
                        Bagikan tautan
                    </a>
                )}
                {member.role === 'viewer' ? (
                    <button
                        type="button"
                        onClick={() => updateRole('editor')}
                        disabled={busy}
                        className={`inline-flex min-h-11 items-center justify-center rounded-md px-3 py-2 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] active:bg-[#D4E5DA] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                    >
                        Jadikan editor
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={() => updateRole('viewer')}
                        disabled={busy}
                        className={`inline-flex min-h-11 items-center justify-center rounded-md px-3 py-2 text-sm font-semibold text-[#775A19] hover:bg-[#FFEFD7] active:bg-[#F5E2C2] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#F0D9A5] dark:hover:bg-[#3A3325] ${focusStyle}`}
                    >
                        Batasi ke lihat saja
                    </button>
                )}
                <button
                    type="button"
                    onClick={removeMember}
                    disabled={busy}
                    className={`inline-flex min-h-11 items-center justify-center rounded-md px-3 py-2 text-sm font-semibold text-[#7A1C24] hover:bg-[#FFEDEC] active:bg-[#F4DCDD] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#F2C6C8] dark:hover:bg-[#47292A] ${focusStyle}`}
                >
                    Cabut akses
                </button>
            </div>
        </li>
    );
}

export default function ProjectAccess({
    project,
    members,
    urls,
    status,
}: Props) {
    const form = useForm<{ email: string; role: Role }>({
        email: '',
        role: 'viewer',
    });

    function inviteMember(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(urls.store, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    }

    return (
        <>
            <Head title={`Akses panitia ${project.name}`} />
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
                            Akses panitia dan keluarga
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                            Atur siapa yang dapat melihat acara atau mengubah
                            catatan panitia untuk {project.name}.
                        </p>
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

                <div className="mt-6 grid min-w-0 gap-5 xl:grid-cols-[1.2fr_0.8fr]">
                    <section
                        aria-labelledby="members-title"
                        className="min-w-0 rounded-xl border border-[#C5A059] bg-white p-5 sm:p-6 dark:bg-card"
                    >
                        <div className="border-b border-[#D5CFC4] pb-4 dark:border-border">
                            <h2
                                id="members-title"
                                className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                            >
                                Anggota panitia dan keluarga
                            </h2>
                            <p className="mt-1 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                                {members.length} undangan atau anggota tercatat.
                            </p>
                        </div>
                        {members.length === 0 ? (
                            <p className="mt-5 rounded-lg bg-[#F5F2EC] p-4 text-sm leading-6 text-[#4A4E4B] dark:bg-muted dark:text-muted-foreground">
                                Belum ada panitia yang terhubung. Tambahkan
                                alamat email anggota keluarga di formulir.
                            </p>
                        ) : (
                            <ul className="mt-2 divide-y divide-[#D5CFC4] dark:divide-border">
                                {members.map((member) => (
                                    <MemberRow
                                        key={member.id}
                                        member={member}
                                    />
                                ))}
                            </ul>
                        )}
                    </section>

                    <section
                        aria-labelledby="invite-title"
                        className="min-w-0 rounded-xl border border-[#D5CFC4] bg-[#F5F2EC] p-5 sm:p-6 dark:border-border dark:bg-muted"
                    >
                        <h2
                            id="invite-title"
                            className="font-display text-xl font-semibold text-[#1B1C1A] dark:text-foreground"
                        >
                            Undang anggota baru
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                            Tautan khusus hanya dapat diterima oleh akun dengan
                            alamat email yang diundang. Bagikan tautan melalui
                            WhatsApp.
                        </p>
                        <form
                            onSubmit={inviteMember}
                            className="mt-5 grid gap-4"
                        >
                            <div>
                                <label
                                    htmlFor="member-email"
                                    className="mb-1.5 block text-sm font-semibold"
                                >
                                    Alamat email anggota{' '}
                                    <span aria-hidden="true">*</span>
                                </label>
                                <input
                                    id="member-email"
                                    type="email"
                                    required
                                    maxLength={255}
                                    autoComplete="email"
                                    value={form.data.email}
                                    onChange={(event) =>
                                        form.setData(
                                            'email',
                                            event.target.value,
                                        )
                                    }
                                    aria-invalid={Boolean(form.errors.email)}
                                    className={inputStyle}
                                />
                                <FieldError message={form.errors.email} />
                            </div>
                            <div>
                                <label
                                    htmlFor="member-role"
                                    className="mb-1.5 block text-sm font-semibold"
                                >
                                    Hak akses <span aria-hidden="true">*</span>
                                </label>
                                <Select
                                    value={form.data.role}
                                    onValueChange={(value) =>
                                        form.setData('role', value as Role)
                                    }
                                >
                                    <SelectTrigger
                                        id="member-role"
                                        size="lg"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="Pilih hak akses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="viewer">
                                            Lihat saja
                                        </SelectItem>
                                        <SelectItem value="editor">
                                            Editor acara
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            {form.data.role === 'viewer' ? (
                                <p className="rounded-md border border-[#D5CFC4] bg-white p-3 text-sm leading-6 text-[#4A4E4B] dark:border-border dark:bg-card dark:text-muted-foreground">
                                    Anggota dapat melihat ringkasan, anggaran,
                                    rundown, tamu, dan dasbor panitia tanpa
                                    mengubahnya.
                                </p>
                            ) : (
                                <p className="rounded-md border border-[#C5A059] bg-white p-3 text-sm leading-6 text-[#412D00] dark:bg-card dark:text-[#F0D9A5]">
                                    Editor dapat menambah dan mengubah catatan
                                    anggaran, rundown, tamu, serta checklist
                                    panitia.
                                </p>
                            )}
                            <button
                                type="submit"
                                disabled={form.processing}
                                className={`inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F5132] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] disabled:cursor-not-allowed disabled:opacity-60 ${focusStyle}`}
                            >
                                {form.processing
                                    ? 'Membuat undangan…'
                                    : 'Buat tautan undangan'}
                            </button>
                        </form>
                        <p className="mt-4 border-t border-[#D5CFC4] pt-4 text-xs leading-5 text-[#4A4E4B] dark:border-border dark:text-muted-foreground">
                            RancangNikah tidak mengirim pesan WhatsApp otomatis.
                            Tautan undangan dapat dibagikan oleh pemilik acara.
                        </p>
                    </section>
                </div>
            </main>
        </>
    );
}
