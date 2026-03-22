import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface HistoryEntry {
    id: bigint;
    calcType: string;
    expression: string;
    result: number;
    timestamp: bigint;
}
export interface backendInterface {
    addHistory: (calcType: string, expression: string, result: number) => Promise<bigint>;
    getHistory: () => Promise<HistoryEntry[]>;
    clearHistory: () => Promise<void>;
}
