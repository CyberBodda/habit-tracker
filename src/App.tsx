import { useState } from "react"
import { addWeeks, eachDayOfInterval, endOfWeek, startOfWeek } from "date-fns"
import { HabitForm } from "./components/HabitForm"
import { HabitList } from "./components/HabitList"
import { Header } from "./components/Header"
import { HabitProvider } from "./context/HabitProvider"
import "./index.css"

export default function App() {
  const [weekOffset, setWeekOffset] = useState(0)
  const week = addWeeks(new Date(), weekOffset)
  const visibleDates = eachDayOfInterval({
    start: startOfWeek(week, { weekStartsOn: 1 }),
    end: endOfWeek(week, { weekStartsOn: 1 }),
  })

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-5 px-4 pb-16">
      <HabitProvider>
        <Header
          visibleDates={visibleDates}
          onPrev={() => setWeekOffset((o) => o - 1)}
          onNext={() => setWeekOffset((o) => Math.min(0, o + 1))}
          onToday={() => setWeekOffset(0)}
        />
        <HabitForm />
        <HabitList visibleDates={visibleDates} />
      </HabitProvider>
    </main>
  )
}