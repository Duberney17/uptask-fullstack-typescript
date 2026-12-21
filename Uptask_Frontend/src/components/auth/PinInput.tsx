import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

type PinInputProps = {
  value: string
  onChange: (value: string) => void
  onComplete: (value: string) => void
  length?: number
  disabled?: boolean
}

export default function PinInput({
  value,
  onChange,
  onComplete,
  length = 6,
  disabled = false,
}: PinInputProps) {
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  const update = (next: string) => {
    onChange(next)
    if (next.length === length) onComplete(next)
  }

  const handleInput = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1)
    if (!digit) return
    const next = (value.slice(0, index) + digit).slice(0, length)
    update(next)
    inputs.current[Math.min(index + 1, length - 1)]?.focus()
  }

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Backspace') return
    e.preventDefault()
    const target = digits[index] ? index : Math.max(index - 1, 0)
    onChange(value.slice(0, target))
    inputs.current[target]?.focus()
  }

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    update(pasted)
    inputs.current[Math.min(pasted.length, length - 1)]?.focus()
  }

  return (
    <div className="flex justify-center gap-2 sm:gap-4">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputs.current[index] = el
          }}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          value={digit}
          disabled={disabled}
          aria-label={`Dígito ${index + 1}`}
          onChange={(e) => handleInput(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className="h-12 w-10 sm:h-14 sm:w-12 rounded-lg border border-gray-300 bg-white text-center text-2xl font-bold text-gray-800 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-200 disabled:opacity-50"
        />
      ))}
    </div>
  )
}
