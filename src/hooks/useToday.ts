import { useEffect, useState } from "react";

// The widget stays open for days, so re-render when the date changes.
export function useToday(): Date {
  const [day, setDay] = useState(() => new Date().toDateString());

  useEffect(() => {
    const t = setInterval(() => setDay(new Date().toDateString()), 60_000);
    return () => clearInterval(t);
  }, []);

  return new Date(day);
}
