import { useApp } from "../context/AppContext.jsx";
import { Button } from "./Button.jsx";

export function Header() {
  const { session, view, setView, logout } = useApp();
  return <header className="site-header">
    <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); setView("plan"); }} aria-label="TravelMate home">
      <span className="brand-mark">✦</span>travel<span className="brand-accent">mate</span>
    </a>
    <nav aria-label="Main navigation">
      <Button variant="ghost" className={view === "plan" ? "nav-current" : ""} onClick={() => setView("plan")}>Explore</Button>
      {session && <Button variant="ghost" className={view === "dashboard" ? "nav-current" : ""} onClick={() => setView("dashboard")}>My journeys</Button>}
    </nav>
    <div className="account-area">
      {session ? <><span className="user-greeting"><span className="avatar">{session.user.name?.slice(0, 1).toUpperCase()}</span>{session.user.name}</span><Button variant="ghost" onClick={logout}>Log out</Button></> : <span className="header-note">Your next adventure awaits</span>}
    </div>
  </header>;
}
