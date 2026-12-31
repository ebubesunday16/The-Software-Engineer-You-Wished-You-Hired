import { useRef, useEffect, useCallback } from 'react'

export function useClickSound() {
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    audioRef.current = new Audio('/click.mp3')
  }, [])

  const playClick = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    a.currentTime = 0
    a.play().catch(() => {})
  }, [])

  return playClick
}
