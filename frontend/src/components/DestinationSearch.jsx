import { useEffect, useState } from "react";
import { api } from "../services/api.js";

export function DestinationSearch({ value, onSelect }) {
  const [query, setQuery] = useState(value || "");
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => { if (value) setQuery(value); }, [value]);
  useEffect(() => {
    if (query.trim().length < 2 || query.trim() === value) {
      setResults([]);
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const rows = await api(`/locations/search?q=${encodeURIComponent(query.trim())}`);
        if (!cancelled) { setResults(rows); setError(""); setOpen(true); }
      } catch (requestError) {
        if (!cancelled) { setResults([]); setError(requestError.message); setOpen(true); }
      }
    }, 220);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [query, value]);

  return <div className="location-wrap">
    <label htmlFor="destination">Where do you want to go?</label>
    <input id="destination" autoComplete="off" value={query} placeholder="Try Kyoto, Tokyo or Dubai." onChange={(event) => {
      setQuery(event.target.value); onSelect(""); setOpen(true);
    }} onFocus={() => results.length && setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 140)} required aria-autocomplete="list" aria-expanded={open} aria-controls="destination-results" />
    {open && query.trim().length >= 2 && <div id="destination-results" className="suggestions" role="listbox">
      {error ? <p>{error}</p> : results.length ? results.map((item) => <button type="button" role="option" key={item.city} onMouseDown={(event) => event.preventDefault()} onClick={() => {
        onSelect(item.city); setQuery(item.city); setResults([]); setOpen(false);
      }}>{item.city}<small>{item.country}</small></button>) : <p>Searching destinations…</p>}
    </div>}
  </div>;
}
