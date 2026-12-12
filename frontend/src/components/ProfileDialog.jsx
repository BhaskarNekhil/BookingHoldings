import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { api } from "../services/api.js";
import { formatInterval } from "../utils/format.js";
import { Modal } from "./Modal.jsx";

export function ProfileDialog({ userId, onClose }) {
  const { session } = useApp();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    api(`/profiles/${encodeURIComponent(userId)}`, { token: session?.token })
      .then((data) => alive && setProfile(data))
      .catch((requestError) => alive && setError(requestError.message));
    return () => { alive = false; };
  }, [userId, session?.token]);

  return <Modal title="Traveller profile" onClose={onClose}>
    {error ? <div className="empty">{error}</div> : !profile ? <div className="empty">Loading profile…</div> : <>
      <span className="eyebrow">MEET YOUR TRAVEL COMPANION</span>
      <h2>{profile.name}</h2>
      <p className="sub">{profile.home_city || "Home city not provided"}</p>
      <dl className="profile-details"><dt>Age</dt><dd>{profile.age ?? "Not provided"}</dd><dt>Gender</dt><dd>{profile.gender}</dd><dt>Home airport</dt><dd>{profile.home_airport || "Not provided"}</dd></dl>
      <h3>Gender requirements for active trips</h3>
      {profile.trip_preferences?.length ? profile.trip_preferences.map((trip, index) => <div className="request" key={`${trip.role}-${trip.destination}-${index}`}>
        <span><strong>{trip.role === "creator" ? "Creator trip" : "Seeker trip"} · {trip.destination}</strong><small>{formatInterval(trip.check_in, trip.check_out)}</small></span>
        <span className="badge">{trip.gender_preference === "SAME_GENDER" ? "Same gender only" : "Any gender"}</span>
      </div>) : <p className="sub">No active trip requirements.</p>}
      <h3>Interests</h3>
      <div className="chips">{profile.interests?.length ? profile.interests.map((item) => <span className="badge" key={item.id}>{item.label}</span>) : <p className="sub">No interests added yet.</p>}</div>
    </>}
  </Modal>;
}
