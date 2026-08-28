import { useEffect, useRef, useState } from 'react'

/**
 * Animates a numeric value from its previous value to `target` over `duration` ms.
 * Re-triggers smoothly whenever `target` changes (does NOT reset to 0).
 */
export function useCountUp(target, duration = 900) {
    const [value, setValue] = useState(target)
    const rafRef = useRef(null)
    const startRef = useRef(null)
    const fromRef = useRef(target)

    useEffect(() => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current)
        const startValue = fromRef.current
        startRef.current = null

        function step(timestamp) {
            if (!startRef.current) startRef.current = timestamp
            const elapsed = timestamp - startRef.current
            const progress = Math.min(elapsed / duration, 1)
            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3)
            const current = startValue + (target - startValue) * eased
            setValue(current)
            if (progress < 1) {
                rafRef.current = requestAnimationFrame(step)
            } else {
                setValue(target)
                fromRef.current = target
            }
        }

        rafRef.current = requestAnimationFrame(step)
        return () => cancelAnimationFrame(rafRef.current)
    }, [target, duration])

    return value
}
