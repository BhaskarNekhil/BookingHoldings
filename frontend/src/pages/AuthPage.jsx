import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { useAction } from "../hooks/useAction.js";
import { InterestPicker } from "../components/InterestPicker.jsx";

export function AuthPage() {
  const { interests, authenticate } = useApp();
  const [signup, setSignup] = useState(false);
  const [selected, setSelected] = useState([]);
  const { busy, run } = useAction();

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(form.entries());
    await run(async () => {
      if (signup && selected.length < 2) throw new Error("Choose at least two interests.");
      const result = await authenticate({
        ...values,
        ...(signup ? { age: values.age ? Number(values.age) : undefined, interests: selected } : {}),
      }, signup);
      return result;
    });
  }

  return <section className="panel auth-panel" id="auth">
    <span className="eyebrow"><span className="eyebrow-dot" /> START YOUR TRAVEL PROFILE</span>
    <h2>{signup ? "Meet your travel people." : "Welcome back, explorer."}</h2>
    <p className="sub">{signup ? "Tell us what makes a great trip for you and we’ll do the matching." : "Log in to pick up where your next shared adventure left off."}</p>
    <div className="tabs" role="tablist" aria-label="Account access">
      <button type="button" role="tab" aria-selected={!signup} className={!signup ? "active" : ""} onClick={() => setSignup(false)}>Log in</button>
      <button type="button" role="tab" aria-selected={signup} className={signup ? "active" : ""} onClick={() => setSignup(true)}>Sign up</button>
    </div>
    <form onSubmit={submit}>
      <div className="form-grid">
        {signup && <Field label="Your name" name="name" autoComplete="name" required />}
        <Field label="Email address" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" minLength="8" autoComplete={signup ? "new-password" : "current-password"} required />
        {signup && <>
          <Field label="Age" name="age" type="number" min="18" max="120" />
          <Field label="Home city" name="homeCity" autoComplete="address-level2" />
          <div><label htmlFor="gender">Gender</label><select name="gender" id="gender" required defaultValue="FEMALE"><option value="FEMALE">Female</option><option value="MALE">Male</option></select></div>
          <div className="wide"><label>Interests</label><InterestPicker interests={interests} selected={selected} onChange={setSelected} /></div>
        </>}
      </div>
    <div className="actions"><button type="submit" disabled={busy}>{busy ? "Please wait…" : signup ? "Create my profile ↗" : "Continue to TravelMate ↗"}</button></div>
    </form>
  </section>;
}

function Field({ label, name, type = "text", ...props }) {
  return <div><label htmlFor={name}>{label}</label><input id={name} name={name} type={type} {...props} /></div>;
}
