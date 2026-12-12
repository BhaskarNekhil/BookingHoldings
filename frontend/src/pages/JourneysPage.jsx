import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { useAction } from "../hooks/useAction.js";
import { formatInterval, formatMoney } from "../utils/format.js";
import { StatusBadge } from "../components/StatusBadge.jsx";

export function JourneysPage({ onProfile, onHotels, onMatches }) {
  const { dashboard, session, request, refreshDashboard, setNotice } = useApp();
  const [tab, setTab] = useState("created");
  const { busy, run } = useAction();
  const created = dashboard.groups.filter((group) => group.owner_id === session.user.id);
  const joined = dashboard.groups.filter((group) => group.owner_id !== session.user.id);

  async function removeGroup(groupId) {
    if (!window.confirm("Delete this group and its requests? This cannot be undone.")) return;
    await request(`/groups/${encodeURIComponent(groupId)}`, { method: "DELETE" });
    await refreshDashboard();
    setNotice("Group deleted.");
  }

  async function leaveGroup(groupId) {
    if (!window.confirm("Remove this group from your journeys?")) return;
    await request(`/groups/${encodeURIComponent(groupId)}/membership`, { method: "DELETE" });
    await refreshDashboard();
    setNotice("Group removed from your journeys.");
  }

  async function deleteTrip(tripId) {
    if (!window.confirm("Delete this seeker trip and its saved interval?")) return;
    await request(`/trips/${encodeURIComponent(tripId)}`, { method: "DELETE" });
    await refreshDashboard();
    setNotice("Seeker trip deleted.");
  }

  async function reviewRequest(requestId, status) {
    await request(`/groups/requests/${encodeURIComponent(requestId)}`, { method: "PATCH", body: { status } });
    await refreshDashboard();
    setNotice(`Request ${status.toLowerCase()}.`);
  }

  function people(group, status, title) {
    const rows = (dashboard.incoming || []).filter((person) => person.group_id === group.id && person.status === status);
    return <section className="request-column" key={status}>
      <h4>{title} ({rows.length})</h4>
      {rows.length ? rows.map((person) => <div className="request request-stack" key={person.id}>
        <span><strong>{person.name}</strong><small>{person.home_city || ""}</small><button className="ghost" onClick={() => onProfile(person.seeker_id)}>View profile</button></span>
        <div>{status === "PENDING" ? <>
          <button disabled={busy} onClick={() => run(() => reviewRequest(person.id, "APPROVED"))}>Accept</button>
          <button className="ghost" disabled={busy} onClick={() => run(() => reviewRequest(person.id, "REJECTED"))}>Reject</button>
        </> : <StatusBadge status={status} />}</div>
      </div>) : <p className="sub">No travellers here yet.</p>}
    </section>;
  }

  return <>
    <div className="section-head"><div><span className="eyebrow"><span className="eyebrow-dot" /> YOUR TRAVELMATE HQ</span><h2>Your journeys</h2><p className="sub">Keep an eye on your groups, requests, and the people you’re about to meet.</p></div><button className="ghost" onClick={() => run(refreshDashboard)}>Refresh</button></div>
    <div className="tabs" role="tablist" aria-label="Journey type">
      <button role="tab" aria-selected={tab === "created"} className={tab === "created" ? "active" : ""} onClick={() => setTab("created")}>Created</button>
      <button role="tab" aria-selected={tab === "seeked"} className={tab === "seeked" ? "active" : ""} onClick={() => setTab("seeked")}>Seeked</button>
    </div>
    {tab === "created" ? <div className="journey-list">
      {created.length ? created.map((group) => <article className="panel" key={group.id}>
        <span className="badge">{group.destination}</span> {group.finalization_status === "finalized" && <StatusBadge status="FINALIZED" />}
        <h3>{group.name}</h3><button className="ghost" onClick={() => onProfile(group.owner_id)}>Creator profile</button>
        <p className="sub">{formatInterval(group.check_in, group.check_out)}<br />{group.member_count}/{group.max_size} travellers
          {group.finalized_cost_per_member_inr != null && <><br />Final stay: {group.finalized_hotel_name} · {formatMoney(group.finalized_cost_per_member_inr)} per person</>}
        </p>
        <div className="inline-actions"><button onClick={() => onHotels(group.id)}>{group.finalization_status === "finalized" ? "View finalized stay" : "Compare stays"}</button><button className="ghost" disabled={busy} onClick={() => run(() => removeGroup(group.id))}>Delete group</button></div>
        <div className="request-columns">{people(group, "PENDING", "Requested / Pending")}{people(group, "APPROVED", "Accepted")}{people(group, "REJECTED", "Rejected")}</div>
      </article>) : <div className="empty">No created groups yet. Create one from Explore trips.</div>}
    </div> : <div className="journey-list">
      <section className="panel"><h3>Your group requests</h3><p className="sub">Trip dates and the response to each request.</p>
        {dashboard.requests.length ? dashboard.requests.map((item) => <div className="request" key={item.id}>
          <span><strong>{item.name}</strong><button className="ghost" onClick={() => onProfile(item.owner_id)}>Creator profile</button>
            <small>{item.destination} · Group trip: {formatInterval(item.check_in, item.check_out)}
              {item.recommended_hotel_name && <> · Creator recommends: {item.recommended_hotel_name} · {item.recommended_room_name}</>}
              {item.expenditure_inr != null && <> · Your share: {formatMoney(item.expenditure_inr)}</>}
            </small>
          </span>
          <div><StatusBadge status={item.status} />
            {item.status === "APPROVED" && <button onClick={() => onHotels(item.group_id)}>{item.expenditure_inr != null ? "View finalized stay" : "Compare stays"}</button>}
            {["PENDING", "APPROVED"].includes(item.status) && <button className="ghost" disabled={busy} onClick={() => run(() => leaveGroup(item.group_id))}>Remove</button>}
          </div>
        </div>) : <div className="empty">No requests sent yet.</div>}
      </section>
      {joined.length > 0 && <section className="panel"><h3>Accepted groups</h3>{joined.map((group) => <div className="request" key={group.id}>
        <span><strong>{group.name}</strong><button className="ghost" onClick={() => onProfile(group.owner_id)}>Creator profile</button>
          <small>{group.destination} · {formatInterval(group.check_in, group.check_out)}{group.my_expenditure_inr != null && <> · Your share: {formatMoney(group.my_expenditure_inr)}</>}</small>
        </span>
        <div><StatusBadge status={group.finalization_status === "finalized" ? "FINALIZED" : "APPROVED"} /><button onClick={() => onHotels(group.id)}>{group.finalization_status === "finalized" ? "View finalized stay" : "Compare stays"}</button><button className="ghost" disabled={busy} onClick={() => run(() => leaveGroup(group.id))}>Leave group</button></div>
      </div>)}</section>}
      <section className="panel"><h3>Your trip intervals</h3><p className="sub">Your saved seeker dates may differ from the group’s dates above.</p>
        {dashboard.trips.length ? dashboard.trips.map((trip) => <div className="request" key={trip.id}>
          <span>{trip.destination}<small>{formatInterval(trip.check_in, trip.check_out)} · {formatMoney(trip.budget_inr)}</small></span>
          <div><button onClick={() => onMatches(trip.id)}>See matches</button><button className="ghost" disabled={busy} onClick={() => run(() => deleteTrip(trip.id))}>Delete</button></div>
        </div>) : <p className="sub">No saved seeker trips yet.</p>}
      </section>
    </div>}
  </>;
}
