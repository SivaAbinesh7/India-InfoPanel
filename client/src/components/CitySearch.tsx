import { useState, useRef, useEffect } from "react";
import { useCities } from "@/hooks/use-weather";
import { Search, MapPin, Loader2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface CitySearchProps {
  onCitySelect: (city: string) => void;
  currentCity: string;
}

export function CitySearch({ onCitySelect, currentCity }: CitySearchProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const { data: cities, isLoading } = useCities();
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCities = cities?.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase()) ||
    c.state.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 10) || []; // Limit results for performance

  const handleSelect = (cityName: string) => {
    onCitySelect(cityName);
    setQuery("");
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative w-full max-w-lg z-50">
      <div className="relative group">
        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
          <Search className="h-5 w-5" />
        </div>
        <input
          type="text"
          className={cn(
            "w-full pl-10 pr-4 py-3 rounded-2xl border-2 border-border/50 bg-white/50 backdrop-blur-sm",
            "text-lg font-medium placeholder:text-muted-foreground/70",
            "focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10",
            "transition-all duration-200 shadow-sm hover:shadow-md hover:border-border"
          )}
          placeholder="Search Indian cities (e.g., Mumbai, Bengaluru)..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
        />
        {query && (
          <button
            onClick={() => {
              setQuery("");
              setIsOpen(false);
            }}
            className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {isOpen && query.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="absolute w-full mt-2 bg-white rounded-2xl shadow-xl border border-border/50 overflow-hidden"
          >
            {isLoading ? (
              <div className="p-4 flex items-center justify-center text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                Loading cities...
              </div>
            ) : filteredCities.length > 0 ? (
              <ul className="max-h-[300px] overflow-y-auto py-2">
                {filteredCities.map((city) => (
                  <li key={`${city.name}-${city.state}`}>
                    <button
                      onClick={() => handleSelect(city.name)}
                      className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-muted/50 transition-colors group"
                    >
                      <div className="flex items-center">
                        <div className="bg-primary/10 p-2 rounded-lg mr-3 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                          <MapPin className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{city.name}</p>
                          <p className="text-sm text-muted-foreground">{city.state}</p>
                        </div>
                      </div>
                      {currentCity === city.name && (
                        <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded-full">
                          Active
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-4 text-center text-muted-foreground">
                No cities found matching "{query}"
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
