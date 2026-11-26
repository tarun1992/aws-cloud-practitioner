import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
  type SetStateAction,
} from "react";
import { Alert } from "@mui/material";
import { fresh, isProgress, KEY, type Progress } from "./progress";

const Store = createContext<{
  progress: Progress;
  update: (action: SetStateAction<Progress>) => void;
} | null>(null);

function restore() {
  let saved: string | null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    return {
      progress: fresh(),
      warning:
        "Browser storage is unavailable. Export progress before closing this tab.",
    };
  }
  if (saved === null) return { progress: fresh(), warning: "" };
  try {
    const data: unknown = JSON.parse(saved);
    if (isProgress(data)) return { progress: data, warning: "" };
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }
  return {
    progress: fresh(),
    warning:
      "Saved progress could not be read. You can import a valid backup. New activity will save a fresh copy.",
  };
}

export function ProgressStore({ children }: { children: ReactNode }) {
  const [initial] = useState(restore);
  const [progress, setProgress] = useState(initial.progress);
  const [dirty, setDirty] = useState(false);
  const [warning, setWarning] = useState(initial.warning);
  const update = useCallback((action: SetStateAction<Progress>) => {
    setDirty(true);
    setProgress(action);
  }, []);
  useEffect(() => {
    if (!dirty) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(progress));
    } catch {
      setWarning(
        "Progress could not be saved to this browser. Export a backup from Settings.",
      );
    }
  }, [dirty, progress]);
  return (
    <Store.Provider value={{ progress, update }}>
      {warning && (
        <Alert severity="warning" onClose={() => setWarning("")}>
          {warning}
        </Alert>
      )}
      {children}
    </Store.Provider>
  );
}

export function useProgress() {
  const store = useContext(Store);
  if (!store) throw new Error("ProgressStore is missing");
  return store;
}
