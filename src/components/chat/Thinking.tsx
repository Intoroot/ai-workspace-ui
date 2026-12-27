import { useEffect, useState } from 'react'

const steps = ['Reading your message', 'Working through it', 'Writing the answer']

/** Loading state, shown until the first words of a response arrive. */
export function Thinking({ modelId }: { modelId?: string }) {
  const [step, setStep] = useState(0)
  const pace = modelId === 'intoroot-reason' ? 1000 : 650

  useEffect(() => {
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, steps.length - 1)), pace)
    return () => clearInterval(timer)
  }, [pace])

  return (
    <div role="status">
      <span key={step} className="inline-block text-chat text-shimmer">{steps[step]}…</span>
      <div aria-hidden="true" className="mt-4 animate-pulse space-y-3">
        {['w-full', 'w-11/12', 'w-3/5'].map((width) => <div key={width} className={`h-2.5 rounded-full bg-active ${width}`} />)}
      </div>
    </div>
  )
}
