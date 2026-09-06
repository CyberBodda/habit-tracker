import fireGif from "../assets/fire.gif"
import { format, isFuture, isSameDay, subDays } from "date-fns";
import { Button } from "./Button";
import { useHabits } from "../context/useHabits";

type HabitListProps = {
    visibleDates: Date[]
}

export type Habit = { id: string; name: string; completions: Date[] }

export function HabitList({ visibleDates }: HabitListProps) {
    const { habits } = useHabits()
    
    return (
        <div>
            {habits.length === 0 ? (
                <p className="text-center text-zinc-500 py-12">
                    Lets Start Tracking! Add Some Habits!
                </p>
            ) : (
                <div>
                    {habits.map((habit) => (
                        // Access the specific property here
                        <HabitItem key={habit.id} habit={habit} visibleDates={visibleDates} />
                    ))}
                </div>
            )}
        </div>
    );
};

type HabitItemProps = {
    habit: Habit
    visibleDates: Date[]
}

function HabitItem({ habit, visibleDates }: HabitItemProps) {
        const { deleteHabit, toggleHabit } = useHabits()
   
    const streak = getStreak(habit.completions)
   
    return (
        <div className="rounded-xl bg-zinc-800 p-4 flex flex-col gap-3 mb-2">
            <div className="flex items-center justify-between">
                <div className="flex gap-3 items-center">
                    <span className="font-medium">{habit.name}</span>
                    {streak !==0 && (
                        <span className="text-sm text-amber-500 flex">
                        {streak}
                        <img src={fireGif} alt="" height={20} width={20} />
                    </span>
                    )}
                </div>
                <Button variant="ghost" className="text-xs" onClick={() => deleteHabit(habit.id)}>Delete</Button>
            </div>
            <div className="flex gap-1.5">
                {visibleDates.map(date => (
                    <Button className="flex flex-1 flex-col items-center gap-0.5 rounded-lg text-xs" 
                            key={date.toISOString()}
                            onClick={() => toggleHabit(habit.id, date)}
                            variant={habit.completions.some(d => isSameDay(date, d)) 
                                ?
                                 "primary" 
                                 :
                                  "secondary"}
                                      disabled={isFuture(date)}

                            >
                        <span className="font-medium">{format(date, "EEE")}</span>
                        <span>{format(date, "d")}</span>
                    </Button>
                ))}
            </div>
        </div>
    )
}

 function getStreak(completions: Date[]) {
    let streak = 0
    let date = new Date()

    // if today isn't done yet, start counting from yesterday
    if (!completions.some(c => isSameDay(c, date))) {
        date = subDays(date, 1)
    }

    while (completions.some(c => isSameDay(c, date))) {
        streak++
        date = subDays(date, 1)
    }

    return streak
}

