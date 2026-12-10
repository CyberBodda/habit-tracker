import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react"
import { format, isFuture, isSameDay, isToday, subDays } from "date-fns"
import { Button } from "./Button"
import { useHabits, type Habit } from "../context/useHabits"

type HabitListProps = {
  visibleDates: Date[]
}

export function HabitList({ visibleDates }: HabitListProps) {
  const { habits, deleteHabit, restoreHabit } = useHabits()
  const [deletedHabit, setDeletedHabit] = useState<Habit | null>(null)

  useEffect(() => {
    if (!deletedHabit) return
    const timer = setTimeout(() => setDeletedHabit(null), 5000)
    return () => clearTimeout(timer)
  }, [deletedHabit])

  function handleDelete(habit: Habit) {
    setDeletedHabit(habit)
    deleteHabit(habit.id)
  }

  function handleUndo() {
    if (!deletedHabit) return
    restoreHabit(deletedHabit)
    setDeletedHabit(null)
  }

  return (
    <div className="space-y-3">
      {deletedHabit && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl bg-ink px-4 py-2.5 text-sm text-white"
        >
          <span>
            Deleted <strong className="font-semibold">{deletedHabit.name}</strong>
          </span>
          <Button variant="secondary" className="text-white ring-white/30 enabled:hover:bg-white/10" onClick={handleUndo}>
            Undo
          </Button>
        </div>
      )}

      {habits.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-line px-6 py-14 text-center">
          <p className="font-display text-xl font-semibold">No habits yet</p>
          <p className="mt-1 text-mute">Add your first habit above, then tick it off each day.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-7 px-4 text-center text-xs font-semibold text-mute" aria-hidden="true">
            {visibleDates.map((date) => (
              <span
                key={date.toISOString()}
                className={isToday(date) ? "text-ink" : undefined}
              >
                {format(date, "EEE")}
              </span>
            ))}
          </div>
          <ul className="space-y-3">
            {habits.map((habit) => (
              <HabitItem
                key={habit.id}
                habit={habit}
                visibleDates={visibleDates}
                onDelete={() => handleDelete(habit)}
              />
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

type HabitItemProps = {
  habit: Habit
  visibleDates: Date[]
  onDelete: () => void
}

function HabitItem({ habit, visibleDates, onDelete }: HabitItemProps) {
  const { renameHabit, toggleHabit } = useHabits()
  const [isEditing, setIsEditing] = useState(false)
  const [draftName, setDraftName] = useState(habit.name)

  const streak = getStreak(habit.completions)
  const isDone = (date: Date) => habit.completions.some((d) => isSameDay(date, d))
  const weekCount = visibleDates.filter(isDone).length

  function cancelEdit() {
    setDraftName(habit.name)
    setIsEditing(false)
  }

  function handleSave(e: FormEvent) {
    e.preventDefault()
    if (draftName.trim()) {
      renameHabit(habit.id, draftName)
    } else {
      setDraftName(habit.name)
    }
    setIsEditing(false)
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") cancelEdit()
  }

  return (
    <li className="rounded-2xl bg-card p-4 ring-1 ring-line">
      <div className="mb-3 flex items-center justify-between gap-3">
        {isEditing ? (
          <form onSubmit={handleSave} className="flex min-w-0 flex-1 gap-2">
            <input
              autoFocus
              aria-label="Habit name"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onKeyDown={handleKeyDown}
              className="min-w-0 flex-1 rounded-lg bg-paper px-3 py-1.5 ring-2 ring-ink"
            />
            <Button type="submit">Save</Button>
            <Button type="button" variant="secondary" onClick={cancelEdit}>
              Cancel
            </Button>
          </form>
        ) : (
          <>
            <div className="flex min-w-0 items-center gap-3">
              <h2 className="min-w-0 break-words font-display text-lg font-semibold leading-tight">
                {habit.name}
              </h2>
              {streak > 0 && (
                <span
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sun/20 px-2 py-0.5 text-sm font-semibold text-sun-deep"
                  title={`${streak}-day streak`}
                >
                  <Flame />
                  {streak}
                  <span className="sr-only">-day streak</span>
                </span>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <span className="mr-2 text-sm text-mute">{weekCount}/7</span>
              <Button
                variant="secondary"
                className="ring-0 text-mute"
                onClick={() => {
                  setDraftName(habit.name)
                  setIsEditing(true)
                }}
                aria-label={`Rename ${habit.name}`}
              >
                Rename
              </Button>
              <Button variant="ghost" onClick={onDelete} aria-label={`Delete ${habit.name}`}>
                Delete
              </Button>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-7">
        {visibleDates.map((date, i) => {
          const done = isDone(date)
          const next = visibleDates[i + 1]
          const joinsNext = done && next !== undefined && isDone(next)
          return (
            <div key={date.toISOString()} className="relative flex justify-center">
              {joinsNext && (
                <span className="absolute left-1/2 top-1/2 z-0 h-1.5 w-full -translate-y-1/2 bg-ink" aria-hidden="true" />
              )}
              <button
                type="button"
                onClick={() => toggleHabit(habit.id, date)}
                disabled={isFuture(date) && !isToday(date)}
                aria-pressed={done}
                aria-label={`${habit.name}, ${format(date, "EEEE d MMMM")}`}
                className={[
                  "relative z-10 flex size-11 cursor-pointer items-center justify-center rounded-full text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-35",
                  done
                    ? "pop bg-ink text-sun"
                    : "bg-paper text-mute ring-1 ring-inset ring-line enabled:hover:bg-ink/10",
                  isToday(date) && !done ? "ring-2 ring-ink text-ink" : "",
                ].join(" ")}
                key={done ? "done" : "open"}
              >
                {done ? <Check /> : format(date, "d")}
              </button>
            </div>
          )
        })}
      </div>
    </li>
  )
}

function Flame() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2s1 4-2 7c-2 2-4 4-4 8a6 6 0 0 0 12 0c0-2-1-4-2-5 0 2-1 3-2 3 1-3 0-8-2-13z" />
    </svg>
  )
}

function Check() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 5 5 9-10" />
    </svg>
  )
}

function getStreak(completions: Date[]) {
  let streak = 0
  let date = new Date()

  if (!completions.some((c) => isSameDay(c, date))) {
    date = subDays(date, 1)
  }

  while (completions.some((c) => isSameDay(c, date))) {
    streak++
    date = subDays(date, 1)
  }

  return streak
}
