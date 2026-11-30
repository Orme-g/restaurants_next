export interface ICreateMediaAssetData {
    bucket: string;
    key: string;
    mimeType: string;
    sizeBytes: number;
    width?: number;
    height?: number;
}
