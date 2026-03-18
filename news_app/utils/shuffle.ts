function simpleHash(str: string): number {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
        h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
}

/**
 * Deterministic shuffle of an array using a numeric seed (LCG).
 */
export function seededShuffle<T>(array: T[], seed: number): T[] {
    const result = [...array];
    let s = seed;
    for (let i = result.length - 1; i > 0; i--) {
        s = (s * 1103515245 + 12345) & 0x7fffffff;
        const j = s % (i + 1);
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

/**
 * Computes a single numeric seed from a list (e.g. for deterministic shuffle).
 */
export function computeSeed<T>(list: T[], getId: (item: T) => string): number {
    let seed = list.length;
    for (const item of list) {
        seed = ((seed << 5) - seed + simpleHash(getId(item))) | 0;
    }
    return Math.abs(seed) & 0x7fffffff;
}
