import React from "react";
import ReactDOM from "react-dom";

const createYandexMapApi = async () => {
    await ymaps3.ready;

    const [{ reactify }, theme] = await Promise.all([
        ymaps3.import("@yandex/ymaps3-reactify"),
        import("@yandex/ymaps3-default-ui-theme"),
    ]);

    const reactified = reactify.bindTo(React, ReactDOM);

    return {
        reactify: reactified,
        core: reactified.module(ymaps3),
        theme: reactified.module(theme),
    };
};

export type TYandexMapApi = Awaited<ReturnType<typeof createYandexMapApi>>;

let apiPromise: Promise<TYandexMapApi> | null = null;

export const loadYandexMapApi = () => {
    if (!apiPromise) {
        apiPromise = createYandexMapApi();
    }
    return apiPromise;
};
 