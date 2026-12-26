import { useEffect, useState } from "react";
import { profile } from "../../data/content";

const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: profile.timezone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

export default function LocalTime({ seconds = false }: { seconds?: boolean }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = fmt.format(now);
  return <span className="tabular-nums">{seconds ? s : s.slice(0, 5)}</span>;
}
