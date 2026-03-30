import { nanoid } from "nanoid";

export function generateId(prefix: string): string {
    return `${prefix}_${nanoid(12)}`;
}

export function savedId(): string {
    return generateId('saved');
}

export function historyId(): string {
    return generateId('hist');
}
