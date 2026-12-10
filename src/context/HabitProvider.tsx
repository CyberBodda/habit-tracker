import { type ReactNode } from "react"
import { isSameDay } from "date-fns"
import { HabitContext, type Habit } from "./useHabits"
import { useLocalStorage } from "../hooks/useLocalStorage"

type HabitProviderProps = {
  children: ReactNode
}

export function HabitProvider({ children }: HabitProviderProps) {
  const [habits, setHabits] = useLocalStorage<Habit[]>("Habits", [])

  function addHabit(name: string) {
    setHabits((curr) => [
      ...curr,
      { id: crypto.randomUUID(), name, completions: [] },
    ])
  }

  function deleteHabit(id: string) {
    setHabits((curr) => curr.filter((h) => h.id !== id))
  }

  function renameHabit(id: string, name: string) {
    const trimmed = name.trim()
    if (!trimmed) return
    setHabits((curr) =>
      curr.map((h) => (h.id === id ? { ...h, name: trimmed } : h))
    )
  }

  function restoreHabit(habit: Habit) {
    setHabits((curr) =>
      curr.some((h) => h.id === habit.id) ? curr : [...curr, habit]
    )
  }

  function toggleHabit(id: string, date: Date) {
    setHabits((curr) =>
      curr.map((h) => {
        if (h.id !== id) return h

        const alreadyDone = h.completions.some((c) => isSameDay(c, date))
        const completions = alreadyDone
          ? h.completions.filter((c) => !isSameDay(c, date))
          : [...h.completions, date]

        return { ...h, completions }
      })
    )
  }

  return (
    <HabitContext
      value={{
        habits,
        addHabit,
        deleteHabit,
        renameHabit,
        toggleHabit,
        restoreHabit,
      }}
    >
      {children}
    </HabitContext>
  )
}