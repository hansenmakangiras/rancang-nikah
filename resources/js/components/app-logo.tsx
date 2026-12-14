export default function AppLogo() {
    return (
        <div className="flex w-full items-center">
            <img
                src="/images/logo/logo-light.png"
                alt="RancangNikah"
                className="h-8 w-auto max-w-full object-contain group-data-[collapsible=icon]:hidden dark:hidden"
            />
            <img
                src="/images/logo/logo-dark.png"
                alt="RancangNikah"
                className="hidden h-8 w-auto max-w-full object-contain group-data-[collapsible=icon]:hidden dark:block"
            />
            <img
                src="/images/logo/favicon-dark.png"
                alt="RancangNikah"
                className="hidden size-7 object-contain group-data-[collapsible=icon]:block"
            />
        </div>
    );
}
