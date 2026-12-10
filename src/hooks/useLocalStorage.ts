import { useState, useCallback } from "react"

export function useLocalStorage<T>(key: string, initialValue: T) {
    const [storedValue, setStoredValue] = useState<T>(() => {
        try {
            const item = localStorage.getItem(key)
            if (item == null) return initialValue

            return JSON.parse(item)
        } catch {
            return initialValue
        }
    })

    const setValue = useCallback((value: T | ((prev: T) => T)) => {
        setStoredValue(prev => {
            const newValue = value instanceof Function ? value(prev) : value
            try {
                localStorage.setItem(key, JSON.stringify(newValue))
            } catch {
                // localStorage might be full or unavailable (e.g. private browsing) — fail silently, state still updates
            }
            return newValue
        })
    }, [key])

    return [storedValue, setValue] as const
}