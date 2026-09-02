"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header({ menuItems }: HeaderProps) {
    const pathname = usePathname();
    const isActive = (href: string) => pathname === href;
    return (
        <div className="bg-light px-5 py-3 text-dark">
            <div className="fs-1 font-bold flex flex-column gap-0">
                <span>Casona Museo Catalina Huanca</span>
            </div>
            <div className="d-flex gap-3 mt-2 align-items-center">
                {menuItems.map((item) => (
                    <Link key={item.href} href={item.href} className={`text-decoration-none ${isActive(item.href) ? "font-bold fs-5 text-primary" : "text-dark "}`}>
                        {item.name.toLocaleUpperCase()}
                    </Link>
                ))}
            </div>
        </div>
    )
}