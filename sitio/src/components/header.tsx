import Link from "next/link";

export default function Header({ menuItems }: HeaderProps) {
    return (
        <div className="bg-light px-5 py-3 border-bottom text-black">
            <div className="fs-4 font-bold">
                CASONA MUSEO CATALINA HUANCA
            </div>
            <div className="d-flex gap-3 mt-2">
                {menuItems.map((item) => (
                    <Link key={item.href} href={item.href} className="nav-link">
                        {item.name}
                    </Link>
                ))}
            </div>
        </div>
    )
}