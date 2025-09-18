import { useState } from 'react'

export const useDebounce = (f: (val?: any) => void, delay: number) => {
  const [timeoutId, setTimeoutId] = useState<number | undefined>()

  return () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }

    setTimeoutId(setTimeout(f, delay) as unknown as number)
  }
}
