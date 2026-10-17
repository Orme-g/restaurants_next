export interface IYandexMarker {
    title: string;
    subtitle?: string;
}

export interface IYandexMapProps {
    latitude: number;
    longitude: number;
    zoom?: number;
    marker?: IYandexMarker;
}