/**
 * Debounce utility for performance optimization
 * Use this to prevent excessive calls to functions like resize handlers
 */
export function useDebounce<T extends (...args: any[]) => void>(
    fn: T,
    delay: number = 150
): T {
    let timeoutId: ReturnType<typeof setTimeout>
    return ((...args: Parameters<T>) => {
        clearTimeout(timeoutId)
        timeoutId = setTimeout(() => fn(...args), delay)
    }) as T
}
