import { useState } from "react";
import { useApp } from "./context/AppContext.jsx";
import { Header } from "./components/Header.jsx";
import { Hero } from "./components/Hero.jsx";
import { Notice } from "./components/Notice.jsx";
import { ProfileDialog } from "./components/ProfileDialog.jsx";
import { HotelsDialog } from "./components/HotelsDialog.jsx";
import { AuthPage } from "./pages/AuthPage.jsx";
import { TripPlannerPage } from "./pages/TripPlannerPage.jsx";
import { JourneysPage } from "./pages/JourneysPage.jsx";

export default function App() {
  const { session, view, setView, notice, loading, request, setNotice } = useApp();
  const [profileId, setProfileId] = useState(null);
  const [hotelGroupId, setHotelGroupId] = useState(null);
  const [matchResults, setMatchResults] = useState(null);

  async function showMatches(tripId) {
    try {
      const result = await request(`/matches?tripId=${encodeURIComponent(tripId)}`);
      setMatchResults(result.matches);
      setView("plan");
      window.setTimeout(() => document.getElementById("matches")?.scrollIntoView({ behavior: "smooth" }), 80);
    } catch (error) { setNotice(error.message); }
  }

  return <>
    <Header />
    <main className="app-main">
      {!session && !loading && <Hero />}
      <Notice>{notice}</Notice>
      {loading ? <div className="empty loading-state">Loading TravelMate…</div> : !session ? <AuthPage /> : view === "dashboard" ? <JourneysPage
        onProfile={setProfileId}
        onHotels={setHotelGroupId}
        onMatches={showMatches}
      /> : <TripPlannerPage onProfile={setProfileId} matches={matchResults} setMatches={setMatchResults} />}
      <footer><span>TravelMate · Better trips start with better company.</span><span>Built for curious travellers.</span></footer>
    </main>
    {profileId && <ProfileDialog userId={profileId} onClose={() => setProfileId(null)} />}
    {hotelGroupId && <HotelsDialog groupId={hotelGroupId} onClose={() => setHotelGroupId(null)} />}
  </>;
}
