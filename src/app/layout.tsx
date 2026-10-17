import AppProviders from "./providers";
import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { Header } from "@/widgets/header/ui/Header";
import { Footer } from "@/widgets/footer/ui/Footer";
import { SideMenu } from "@/widgets/side-menu/ui/SideMenu";
import { Snackbar } from "@/shared/ui/snackbar/Snackbar";
import Script from "next/script";
import "normalize.css";
import "./globals.scss";
import "@fancyapps/ui/dist/fancybox/fancybox.css";
import "@yandex/ymaps3-default-ui-theme/dist/esm/index.css";
const roboto = Roboto({
    subsets: ["cyrillic", "latin"],
    weight: ["300", "400", "600"],
    variable: "--font-roboto",
});

export const metadata: Metadata = {
    title: "Weats",
    description: "Find exactly that restaurant",
};

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const yandexMapsApiKey = process.env.YANDEX_MAPS_API_KEY;
    if (!yandexMapsApiKey) {
        throw new Error("Не указан ключ API Яндекс Карт");
    }
    return (
        <html lang="en">
            <body className={roboto.variable}>
                <AppProviders>
                    <Header />
                    <main className="site-public">{children}</main>
                    <SideMenu />
                    <Footer />
                    <Snackbar />
                </AppProviders>
                <Script
                    src={`https://api-maps.yandex.ru/v3/?apikey=${yandexMapsApiKey}&lang=ru_RU`}
                    strategy='beforeInteractive'
                />
            </body>
        </html>
    );
}
