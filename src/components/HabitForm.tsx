import { useState, type FormEvent } from "react"
import { Button } from "./Button"
import { useHabits } from "../context/useHabits"

export function HabitForm() {
  const [name, setName] = useState("")
  const { addHabit } = useHabits()

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    const trimmed = name.trim()
    if (trimmed === "") return

    setName("")
    addHabit(trimmed)
  }

  return (
    <form className="flex gap-2" onSubmit={handleSubmit}>
      <label htmlFor="new-habit" className="sr-only">
        New habit name
      </label>
      <input
        id="new-habit"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={80}
        className="min-w-0 flex-1 rounded-xl bg-card px-4 py-3 ring-1 ring-line placeholder:text-mute/70 focus-visible:ring-2 focus-visible:ring-ink"
        type="text"
        placeholder="Read for 20 minutes"
      />
      <Button type="submit" disabled={name.trim() === ""} className="rounded-xl px-5 py-3 text-base">
        Add habit
      </Button>
    </form>
  )
}
