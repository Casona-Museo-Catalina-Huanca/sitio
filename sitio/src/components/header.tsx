"use client";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/src/i18n/navigation";
import LanguageSwitcher from "@/src/components/language-switcher";

export default function Header({ menuItems }: HeaderProps) {
    const pathname = usePathname();
    const t = useTranslations("Header");
    const isActive = (href: string) => pathname === href;
    return (
        <div className="bg-dark px-3 text-light">
            <div className="d-flex justify-content-between align-items-start">
                <div className="d-flex align-items-center">
                    <Image src="/images/logo-sin-texto.png" alt="" width={80} height={80} className="me-2" />
                    <h1 className="mb-0">{t("siteTitle")}</h1>
                </div>
                <LanguageSwitcher />
            </div>
            <div className="d-flex mt-2 align-items-end">
                {menuItems.map((item) => (
                    <div key={item.href} className={`d-flex align-items-center justify-content-center text-center px-3 py-2 ${isActive(item.href) ? "bg-light" : ""}`}>
                        <Link href={item.href} className={`text-decoration-none ${isActive(item.href) ? "text-dark" : "text-light"}`}>
                            {item.name}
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
