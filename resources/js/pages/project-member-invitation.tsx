import { Head, Link, useForm } from '@inertiajs/react';

type Props = {
    projectName: string;
    email: string;
    role: 'editor' | 'viewer';
    acceptUrl: string;
};

const focusStyle =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#775A19] dark:focus-visible:outline-[#C5A059]';

export default function ProjectMemberInvitation({
    projectName,
    email,
    role,
    acceptUrl,
}: Props) {
    const form = useForm({});

    return (
        <>
            <Head title={`Undangan panitia ${projectName}`} />
            <main className="lipak-sabbe-bg flex min-h-svh items-center justify-center px-4 py-10 text-[#1B1C1A] dark:bg-[#181A18] dark:text-foreground">
                <section className="w-full max-w-lg rounded-xl border border-[#C5A059] bg-white p-6 sm:p-8 dark:bg-card">
                    <Link
                        href="/dashboard"
                        className={`inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-[#0F5132] hover:bg-[#E6F0EB] dark:text-[#D5E6DA] dark:hover:bg-[#25372C] ${focusStyle}`}
                    >
                        Dasbor
                    </Link>
                    <h1 className="mt-4 font-display text-2xl font-semibold text-[#0F5132] dark:text-[#D5E6DA]">
                        Undangan bergabung ke acara
                    </h1>
                    <p className="mt-3 text-base leading-7 text-[#1B1C1A] dark:text-foreground">
                        Anda diundang untuk membantu menyiapkan acara{' '}
                        <strong>{projectName}</strong>.
                    </p>
                    <dl className="mt-5 grid gap-3 rounded-lg bg-[#F5F2EC] p-4 text-sm dark:bg-muted">
                        <div>
                            <dt className="font-semibold text-[#4A4E4B] dark:text-muted-foreground">
                                Akun yang diundang
                            </dt>
                            <dd className="mt-1 font-medium break-all text-[#1B1C1A] dark:text-foreground">
                                {email}
                            </dd>
                        </div>
                        <div>
                            <dt className="font-semibold text-[#4A4E4B] dark:text-muted-foreground">
                                Hak akses
                            </dt>
                            <dd className="mt-1 font-medium text-[#1B1C1A] dark:text-foreground">
                                {role === 'editor'
                                    ? 'Editor, dapat mengubah catatan panitia'
                                    : 'Lihat saja, tidak dapat mengubah catatan'}
                            </dd>
                        </div>
                    </dl>
                    <p className="mt-4 text-sm leading-6 text-[#4A4E4B] dark:text-muted-foreground">
                        Dengan menerima, acara ini akan muncul di dasbor akun
                        RancangNikah Anda. Pastikan Anda masuk dengan alamat
                        email yang diundang.
                    </p>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post(acceptUrl);
                        }}
                        className="mt-6"
                    >
                        <button
                            type="submit"
                            disabled={form.processing}
                            className={`inline-flex min-h-11 w-full items-center justify-center rounded-md bg-[#0F5132] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0A3622] active:bg-[#082B1C] disabled:cursor-not-allowed disabled:opacity-60 ${focusStyle}`}
                        >
                            {form.processing
                                ? 'Mengaktifkan akses…'
                                : 'Terima undangan'}
                        </button>
                    </form>
                </section>
            </main>
        </>
    );
}
