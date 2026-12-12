import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";

export function useAction() {
  const [busy, setBusy] = useState(false);
  const { setNotice } = useApp();
  async function run(action) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      return await action();
    } catch (error) {
      setNotice(error.message || "Something went wrong. Please try again.");
      return undefined;
    } finally {
      setBusy(false);
    }
  }
  return { busy, run };
}
