"use client";
import React, { useState, useEffect } from "react";

// Helpers
import { loadYandexMapApi, TYandexMapApi } from "./loadYandexMapApi";

// Types
import type { IYandexMapProps } from "./YandexMap.types";

import styles from './YandexMap.module.scss';

export const YandexMap: React.FC<IYandexMapProps> = ({ latitude, longitude, marker, zoom = 15 }) => {


    const [mapApi, setMapApi] = useState<TYandexMapApi>();
    const [popupOpen, setPopupOpen] = useState(true);
 
    useEffect(() => {
        loadYandexMapApi().then(setMapApi);
    }, []);
    if (!mapApi) {
        return null;
    }
    const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer } = mapApi.core;
    const { YMapDefaultMarker } = mapApi.theme;
    return (
        <YMap
            className={styles['yandex-map']}
            location={mapApi.reactify.useDefault(
                {
                    center: [longitude, latitude],
                    zoom,
                }, [longitude, latitude, zoom],
            )}
        >
            <YMapDefaultSchemeLayer />
            <YMapDefaultFeaturesLayer />
            {marker && (
                <YMapDefaultMarker
                    coordinates={mapApi.reactify.useDefault(
                        [longitude, latitude],
                        [longitude, latitude],
                    )}
                    // title={marker.title}
                    // subtitle={marker.subtitle}
                    iconName="restaurants"
                    color="brightgreen"
                    size="normal"
                    staticHint
                    onClick={() => setPopupOpen((state) => !state)}
                    popup={{
                        content: () => (
                            <div>
                                <strong>{marker.title}</strong>
                                {marker.subtitle && <div>{marker.subtitle}</div>}
                            </div>
                        ),
                        position: "top",
                        show: popupOpen,
                    }}
                />
            )}
        </YMap>
    );
};
