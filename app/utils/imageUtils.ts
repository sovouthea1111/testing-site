
export function isDirectUrl(str: string): boolean {
    return typeof str === 'string' && (str.startsWith('http') || str.startsWith('https'));
}


export function isJsonString(str: any): boolean {
    if (typeof str !== 'string') return false;

    try {
        JSON.parse(str);
        return true;
    } catch (e) {
        return false;
    }
}

export function getImagePath(imageData: any): string {
    if (!imageData) return '';

    if (isDirectUrl(imageData)) {
        return imageData;
    }

    if (isJsonString(imageData)) {
        const parsed = JSON.parse(imageData);
        if (parsed['1200w']) {
            return `/images/${parsed['1200w']}`;
        }
        return '';
    }

    if (typeof imageData === 'object' && imageData['1200w']) {
        return `/images/${imageData['1200w']}`;
    }

    return '';
}
