"use client";
import { useState } from "react";
import Image from "next/image";
import { Navbar } from "react-bootstrap";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/src/i18n/navigation";
import LanguageSwitcher from "@/src/components/language-switcher";

export default function Header({ menuItems }: HeaderProps) {
    const pathname = usePathname();
    const t = useTranslations("Header");
    const [expanded, setExpanded] = useState(false);
    const isActive = (href: string) => pathname === href;
    const closeMenu = () => setExpanded(false);
    return (
        <Navbar
            expand="md"
            variant="dark"
            expanded={expanded}
            onToggle={setExpanded}
            className="bg-dark px-3 py-0 text-light flex-wrap"
        >
            <div className="d-flex w-100 justify-content-between align-items-start">
                <Link href="/" onClick={closeMenu} className="d-flex align-items-center text-decoration-none text-light">
                    <Image src="/images/logo-sin-texto.png" alt="" width={80} height={80} className="me-2" />
                    <h1 className="mb-0">{t("siteTitle")}</h1>
                </Link>
                <LanguageSwitcher className="d-none d-md-flex ms-auto pt-3" />
                <Navbar.Toggle aria-controls="main-nav" aria-label={t("menu")} className="border-0 shadow-none mt-3 ms-2 px-1 text-light">
                    <i className={`bi ${expanded ? "bi-x-lg" : "bi-list"} fs-2`} aria-hidden="true" />
                </Navbar.Toggle>
            </div>
            <Navbar.Collapse id="main-nav" className="w-100">
                <div className="d-flex flex-column flex-md-row w-100 mt-2 align-items-md-end">
                    {menuItems.map((item) => (
                        <div key={item.href} className={`d-flex align-items-center justify-content-md-center text-md-center px-3 py-2 ${isActive(item.href) ? "bg-light" : ""}`}>
                            <Link href={item.href} onClick={closeMenu} className={`text-decoration-none ${isActive(item.href) ? "text-dark" : "text-light"}`}>
                                {item.name}
                            </Link>
                        </div>
                    ))}
                    <LanguageSwitcher className="d-md-none px-3 py-3" onSelect={closeMenu} />
                </div>
            </Navbar.Collapse>
        </Navbar>
    )
}
