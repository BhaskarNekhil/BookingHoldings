import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { useAction } from "../hooks/useAction.js";
import { InterestPicker } from "../components/InterestPicker.jsx";
import { DestinationSearch } from "../components/DestinationSearch.jsx";
import { MatchResults } from "../components/MatchResults.jsx";

export function TripPlannerPage({ onProfile, matches, setMatches }) {
  const { interests, request, refreshDashboard, setView } = useApp();
  const [role, setRole] = useState("seeker");
  const [destination, setDestination] = useState("");
  const [selectedInterests, setSelectedInterests] = useState([]);
  const { busy, run } = useAction();

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = Object.fromEntries(form.entries());
    await run(async () => {
      if (!destination) throw new Error("Select a destination from the suggestions.");
      if (input.checkOut <= input.checkIn) throw new Error("Check-out must be after check-in.");
      if (selectedInterests.length < 2) throw new Error("Choose at least two interests.");
      const common = {
        destination, checkIn: input.checkIn, checkOut: input.checkOut,
        budgetInr: Number(input.budgetInr), genderPreference: input.genderPreference,
        interests: selectedInterests,
      };
      if (role === "creator") {
        await request("/groups", { method: "POST", body: {
          ...common, name: input.name, maxSize: Number(input.maxSize), itinerary: input.itinerary,
        } });
        await refreshDashboard();
        setView("dashboard");
      } else {
        const { trip } = await request("/trips", { method: "POST", body: { ...common, role: "seeker" } });
        await refreshDashboard();
        const result = await request(`/matches?tripId=${encodeURIComponent(trip.id)}`);
        setMatches(result.matches);
      }
    });
  }

  return <>
    <section className="panel planner-panel">
      <div className="section-head planner-heading"><div><span className="eyebrow"><span className="eyebrow-dot" /> YOUR MATCHING BRIEF</span><h2>A great trip starts with a connection.</h2><p className="sub">Tell us where, when, and how you like to travel. TravelMate will surface compatible groups.</p></div><span className="badge">01 / Plan your trip</span></div>
      <div className="tabs" role="group" aria-label="Trip action">
        <button type="button" className={role === "seeker" ? "active" : ""} aria-pressed={role === "seeker"} onClick={() => { setRole("seeker"); setMatches(null); }}>Find a group ↗</button>
        <button type="button" className={role === "creator" ? "active" : ""} aria-pressed={role === "creator"} onClick={() => { setRole("creator"); setMatches(null); }}>Create a group ＋</button>
      </div>
      <form onSubmit={submit}>
        <div className="form-grid">
          <DestinationSearch value={destination} onSelect={setDestination} />
          <FormField label="Budget per person (INR)" name="budgetInr" type="number" min="1" defaultValue="62000" required />
          <FormField label="Check-in" name="checkIn" type="date" min="2027-04-01" max="2027-04-19" defaultValue="2027-04-10" required />
          <FormField label="Check-out" name="checkOut" type="date" min="2027-04-02" max="2027-04-20" defaultValue="2027-04-15" required />
          <div><label htmlFor="genderPreference">Who would you like to travel with?</label><select id="genderPreference" name="genderPreference" defaultValue="ANY" required><option value="ANY">Any gender</option><option value="SAME_GENDER">Same gender as me only</option></select></div>
          {role === "creator" && <>
            <FormField label="Give your group a name" name="name" maxLength="150" required />
            <div><label htmlFor="maxSize">Total travellers (including you)</label><select id="maxSize" name="maxSize" defaultValue="3"><option value="2">2</option><option value="3">3</option><option value="4">4</option></select></div>
            <div className="wide"><label htmlFor="itinerary">What’s the plan?</label><textarea id="itinerary" name="itinerary" placeholder="Temple walks, market lunches, and a little room for discovery." required /></div>
          </>}
          <div className="wide"><label>What makes a trip yours? Select at least two interests.</label><InterestPicker interests={interests} selected={selectedInterests} onChange={setSelectedInterests} /></div>
        </div>
        <div className="actions"><button type="submit" disabled={busy}>{busy ? "Working…" : role === "creator" ? "Create my group ↗" : "Find my people ↗"}</button><small>Available stays: 1–20 April 2027 · Matching is based on dates, budget, interests, and preferences.</small></div>
      </form>
    </section>
    {matches && <MatchResults matches={matches} onProfile={onProfile} />}
  </>;
}

function FormField({ label, name, type = "text", ...props }) {
  return <div><label htmlFor={name}>{label}</label><input id={name} name={name} type={type} {...props} /></div>;
}
