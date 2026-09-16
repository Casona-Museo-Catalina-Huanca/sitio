"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header({ menuItems }: HeaderProps) {
    const pathname = usePathname();
    const isActive = (href: string) => pathname === href;
    return (
        <div className="bg-dark px-5 pt-3 text-light">
            <div className="fs-1 font-bold flex flex-column gap-0">
                <h1>Casona Museo Catalina Huanca</h1>
            </div>
            <div className="d-flex mt-2 gap-4 align-items-center">
                {menuItems.map((item) => (
                    <div key={item.href} className={`px-3 py-2 ${isActive(item.href) ? "bg-light" : ""}`}>
                        <Link href={item.href} className={`text-decoration-none ${isActive(item.href) ? "text-dark" : "text-light"}`}>
                            {item.name.toLocaleUpperCase()}
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    )
}
// POSSIBLE DESIGNS FOR THE BUTTONS:

// TABS:
// {menuItems.map((item) => (
//     <div key={item.href} className={`px-3 py-1 ${isActive(item.href) ? "bg-light" : ""}`}>
//         <Link href={item.href} className={`text-decoration-none ${isActive(item.href) ? "text-dark" : "text-light"}`}>
//             {item.name.toLocaleUpperCase()}
//         </Link>
//     </div>
// ))}

// BUTTON HIGHLIGHT:
// {menuItems.map((item) => (
//     <div key={item.href} className={`px-3 py-1 ${isActive(item.href) ? "rounded-2 bg-light" : ""}`}>
//         <Link href={item.href} className={`text-decoration-none ${isActive(item.href) ? "text-dark" : "text-light"}`}>
//             {item.name.toLocaleUpperCase()}
//         </Link>
//     </div>
// ))}

// WORD ENLARGEMENT:
// {menuItems.map((item) => (
//     <Link key={item.href} href={item.href} className={`text-decoration-none ${isActive(item.href) ? "fs-4 font-bold text-primary" : "text-light"}`}>
//         {item.name.toLocaleUpperCase()}
//     </Link>
// ))}