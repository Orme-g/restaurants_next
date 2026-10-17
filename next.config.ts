import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
    /* config options here */
    experimental: {
        turbopackFileSystemCacheForDev: false,
    },
    sassOptions: {
        loadPaths: [path.join(process.cwd(), "src/shared/styles")],
    },
    images: {
        remotePatterns: [
            { protocol: "http", hostname: "localhost" },
            { protocol: "https", hostname: "weats.ru" },
            { protocol: "https", hostname: "eda.yandex.ru" },
            { protocol: "https", hostname: "media-cdn.tripadvisor.com" },
            { protocol: "https", hostname: "images.vfl.ru" },
            { protocol: "https", hostname: "www.restoclub.ru" },
            { protocol: "https", hostname: "vkus-eda-dostavka.ru" },
            { protocol: "https", hostname: "eda.yandex" },
            { protocol: "https", hostname: "avatars.mds.yandex.net" },
        ],
    },
};

export default nextConfig;
