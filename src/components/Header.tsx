import { format, isToday } from "date-fns"
import { useHabits } from "../context/useHabits"
import { Button } from "./Button"

type HeaderProps = {
  visibleDates: Date[]
  onPrev: () => void
  onNext: () => void
  onToday: () => void
}

export function Header({ visibleDates, onPrev, onNext, onToday }: HeaderProps) {
  const { habits } = useHabits()

  const doneToday = habits.filter((h) =>
    h.completions.some((c) => isToday(c))
  ).length
  const progress = habits.length === 0 ? 0 : (doneToday / habits.length) * 100
  const isCurrentWeek = visibleDates.some((d) => isToday(d))

  const first = visibleDates[0]
  const last = visibleDates[visibleDates.length - 1]
  const dateRange = first && last ? `${format(first, "MMM d")} – ${format(last, "MMM d")}` : ""

  return (
    <header className="flex flex-col gap-5 pt-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-extrabold tracking-tight">
            Habits
          </h1>
          <p className="mt-1 text-mute" aria-live="polite">
            {habits.length === 0
              ? "Nothing to track yet"
              : `${doneToday} of ${habits.length} done today`}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span className="text-sm font-medium text-mute">{dateRange}</span>
          <div className="flex items-center gap-1.5">
            {!isCurrentWeek && (
              <Button variant="secondary" onClick={onToday}>
                This week
              </Button>
            )}
            <Button variant="secondary" onClick={onPrev} aria-label="Previous week">
              ←
            </Button>
            <Button variant="secondary" onClick={onNext} disabled={isCurrentWeek} aria-label="Next week">
              →
            </Button>
          </div>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label="Habits done today"
        aria-valuemin={0}
        aria-valuemax={habits.length}
        aria-valuenow={doneToday}
        className="h-2 overflow-hidden rounded-full bg-line"
      >
        <div
          className="h-full rounded-full bg-sun transition-[width] duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </header>
  )
}
