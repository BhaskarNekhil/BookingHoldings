import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { useAction } from "../hooks/useAction.js";
import { formatInterval, formatMoney } from "../utils/format.js";

export function MatchResults({ matches, onProfile }) {
  const { request, setNotice, interests } = useApp();
  const [requested, setRequested] = useState([]);
  const { busy, run } = useAction();
  return <section className="results-section" id="matches">
    <div className="section-head"><div><span className="eyebrow"><span className="eyebrow-dot" /> MATCHES MADE FOR YOUR BRIEF</span><h2>{matches.length} groups to connect with</h2><p className="sub">These groups overlap with your destination, dates, budget, and interests.</p></div></div>
    {matches.length ? <div className="cards">{matches.map((group) => <article className="card" key={group.id}>
      <div className="card-body">
        <span className="badge">{group.destination}</span><h3>{group.name}</h3>
        <p>With {group.owner_name} · {group.member_count}/{group.max_size} travellers</p>
        <button type="button" className="ghost" onClick={() => onProfile(group.owner_id)}>View profile</button>
        <p>{formatInterval(group.check_in, group.check_out)}</p>
        <p>{group.itinerary || "An adventure waiting to happen."}</p>
        <div className="chips">{group.shared_interests.map((id) => <span className="badge" key={id}>{interests.find((item) => item.id === id)?.label || id}</span>)}</div>
        <p>✓ {group.overlapping_nights} shared nights · Compatible budget</p>
        <div className="price">{formatMoney(group.budget_inr)} <small>/ person</small></div>
        <button type="button" disabled={busy || requested.includes(group.id)} onClick={() => run(async () => {
          await request(`/groups/${encodeURIComponent(group.id)}/requests`, { method: "POST", body: {} });
          setRequested((current) => [...current, group.id]);
          setNotice("Request sent. Check My journeys for the owner's response.");
        })}>{requested.includes(group.id) ? "Request sent" : "I’m interested ↗"}</button>
      </div>
    </article>)}</div> : <div className="empty">No compatible groups yet. Try different dates, interests, or budget.</div>}
  </section>;
}
