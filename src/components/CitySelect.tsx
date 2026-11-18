import { MapPin } from "lucide-react";

import { CITIES, CITY_IDS, type CityId } from "@/lib/prayer";
import { KEYS, usePersisted } from "@/lib/storage";
import { cn } from "@/lib/utils";

export function useCity() {
  const [city, setCity] = usePersisted<CityId>(KEYS.city, "banjarmasin");
  return [CITIES[city] ? city : "banjarmasin", setCity] as const;
}

export function CitySelect({ className }: { className?: string }) {
  const [city, setCity] = useCity();
  return (
    <div className={cn("inline-flex items-center gap-1 rounded-full border border-border bg-card p-1 shadow-soft", className)}>
      <MapPin className="ml-2 size-4 text-gold" />
      {CITY_IDS.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => setCity(id)}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm",
            city === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {CITIES[id].name}
        </button>
      ))}
    </div>
  );
}
