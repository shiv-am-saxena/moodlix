import Link from "next/link";

const navigation = [
    { label: "Discover", href: "#discover" },
    { label: "Expressions", href: "#expressions" },
    { label: "Library", href: "#library" },
];

function Navbar() {
    return (
        <header className="sticky top-0 z-50 border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
                <Link href="/" className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 via-rose-500 to-orange-400 text-sm font-black tracking-tight text-white shadow-lg shadow-rose-500/25">
                        M
                    </span>
                    <span className="text-xl font-semibold tracking-tight text-white">
                        moodflix
                    </span>
                </Link>

                <nav className="hidden items-center gap-8 md:flex">
                    {navigation.map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            className="text-sm font-medium text-zinc-300 transition-colors duration-200 hover:text-white"
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <Link
                    href="#get-started"
                    className="inline-flex items-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-zinc-100"
                >
                    Get started
                </Link>
            </div>
        </header>
    );
}

export default Navbar;