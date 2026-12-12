import { useCallback, useEffect, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../services/api.js";
import { formatDate, formatMoney } from "../utils/format.js";
import { Modal } from "./Modal.jsx";

export function HotelsDialog({ groupId, onClose }) {
  const { session, refreshDashboard, setNotice } = useApp();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busyRoom, setBusyRoom] = useState(null);

  const load = useCallback(async () => {
    const response = await api(`/groups/${encodeURIComponent(groupId)}/hotels`, { token: session?.token });
    setData(response);
  }, [groupId, session?.token]);

  useEffect(() => {
    let alive = true;
    api(`/groups/${encodeURIComponent(groupId)}/hotels`, { token: session?.token })
      .then((response) => alive && setData(response))
      .catch((requestError) => alive && setError(requestError.message));
    return () => { alive = false; };
  }, [groupId, session?.token]);

  async function recommend(roomId) {
    setBusyRoom(roomId);
    setError("");
    try {
      await api(`/groups/${encodeURIComponent(groupId)}/recommendation`, { method: "PUT", body: { roomId }, token: session?.token });
      await load();
      setNotice("Room recommendation saved. Seekers can see it in their group request.");
    } catch (requestError) { setError(requestError.message); }
    finally { setBusyRoom(null); }
  }

  async function finalize(roomId) {
    if (!window.confirm("Finalize this stay choice and split the estimated cost among current members? No booking or payment will be made.")) return;
    setBusyRoom(roomId);
    setError("");
    try {
      const result = await api(`/groups/${encodeURIComponent(groupId)}/finalize`, { method: "POST", body: { roomId }, token: session?.token });
      await refreshDashboard();
      await load();
      setNotice(`Stay finalized. Estimated total: ${formatMoney(result.totalCostInr)}.`);
    } catch (requestError) { setError(requestError.message); }
    finally { setBusyRoom(null); }
  }

  return <Modal title="Compare group stays" onClose={onClose} wide>
    {!data && !error ? <div className="empty">Loading stay options…</div> : error && !data ? <div className="empty">{error}</div> : data && <>
      <span className="eyebrow">A PLACE TO CALL HOME</span>
      <h2>Stay together in {data.destination}</h2>
      <p className="sub">{formatDate(data.check_in)} – {formatDate(data.check_out)} · {data.member_count} travellers · Budget cap: {formatMoney(data.budget_limit_inr)} per person</p>
      {error && <div className="notice" role="alert">{error}</div>}
      {data.recommended_room && !data.finalized_stay && <article className="panel recommendation-panel">
        <span className="badge">Creator’s current room recommendation</span>
        <h3>{data.recommended_room.hotel_name} · {data.recommended_room.room_name}</h3>
        <p className="sub">Recommended by {data.recommended_room.recommended_by_name}</p>
      </article>}
      {data.finalized_stay && <article className="panel">
        <span className="badge status-finalized">Group stay finalized</span>
        <h3>{data.finalized_stay.hotel_name} · {data.finalized_stay.room_name}</h3>
        <p>{data.finalized_stay.room_count} room(s) · {formatMoney(data.finalized_stay.total_cost_inr)} total</p>
        <h4>Expenditure per member</h4>
        {data.member_expenses.map((expense) => <div className="request" key={expense.user_id}><span>{expense.name}</span><strong>{formatMoney(expense.expenditure_inr)}</strong></div>)}
        <p className="sub">This saves the group’s choice only. No reservation or payment was made.</p>
      </article>}
      {!data.finalized_stay && data.hotels.length > 0 && <div className="cards">{data.hotels.map((hotel) => <article className="card" key={hotel.room_id}>
        {hotel.image && <img src={`/${hotel.image.replace(/^\//, "")}`} alt={hotel.hotel_name} loading="lazy" />}
        <div className="card-body">
          {data.recommended_room?.room_id === hotel.room_id && <span className="badge">Creator recommends this room</span>}
          <span className="badge">{hotel.rating} · {hotel.stars} stars</span><h3>{hotel.hotel_name}</h3>
          <p>{hotel.room_name} · {hotel.rooms_required} room(s)<br />{hotel.refundable ? "Refundable" : "Non-refundable"} · {formatMoney(hotel.total_cost_inr)} total</p>
          <div className="price">{formatMoney(hotel.cost_per_member_inr)} <small>/ person for stay</small></div>
          {data.can_recommend && <button className="secondary-action" disabled={busyRoom !== null} onClick={() => recommend(hotel.room_id)}>{busyRoom === hotel.room_id ? "Saving…" : data.recommended_room?.room_id === hotel.room_id ? "Recommended" : "Recommend this room"}</button>}
          {data.can_finalize && <button disabled={busyRoom !== null} onClick={() => finalize(hotel.room_id)}>{busyRoom === hotel.room_id ? "Finalizing…" : "Finalize group stay"}</button>}
        </div>
      </article>)}</div>}
      {!data.finalized_stay && data.hotels.length === 0 && <div className="empty">No stays fit the group size, dates, and per-person budget.</div>}
    </>}
  </Modal>;
}
