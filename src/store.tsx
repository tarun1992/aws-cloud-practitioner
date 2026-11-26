import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
  type SetStateAction,
} from "react";
import { Alert } from "@mui/material";
import { CertContext } from "./cert";
import { freshStore, KEY, LEGACY_KEYS, mergeInto, readProgress, viewOf, type Progress, type Stored } from "./progress";

const Store = createContext<{
  stored: Stored;
  setStored: (action: SetStateAction<Stored>) => void;
} | null>(null);

function restore() {
  let saved: string | null;
  try {
    saved = [KEY, ...LEGACY_KEYS].map((key) => localStorage.getItem(key)).find((value) => value !== null) ?? null;
  } catch {
    return {
      stored: freshStore(),
      warning:
        "Browser storage is unavailable. Export progress before closing this tab.",
    };
  }
  if (saved === null) return { stored: freshStore(), warning: "" };
  try {
    const data = readProgress(JSON.parse(saved));
    if (data) return { stored: data, warning: "" };
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }
  return {
    stored: freshStore(),
    warning:
      "Saved progress could not be read. You can import a valid backup. New activity will save a fresh copy.",
  };
}

export function ProgressStore({ children }: { children: ReactNode }) {
  const [initial] = useState(restore);
  const [stored, setState] = useState(initial.stored);
  const [dirty, setDirty] = useState(false);
  const [warning, setWarning] = useState(initial.warning);
  const setStored = useCallback((action: SetStateAction<Stored>) => {
    setDirty(true);
    setState(action);
  }, []);
  useEffect(() => {
    if (!dirty) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(stored));
    } catch {
      setWarning(
        "Progress could not be saved to this browser. Export a backup from Settings.",
      );
    }
  }, [dirty, stored]);
  return (
    <Store.Provider value={{ stored, setStored }}>
      {warning && (
        <Alert severity="warning" onClose={() => setWarning("")}>
          {warning}
        </Alert>
      )}
      {children}
    </Store.Provider>
  );
}

/**
 * Progress for the active certification (from CertContext), merged with learning shared across certifications.
 * `update` accepts the merged view and writes each part back to the right place.
 */
export function useProgress() {
  const store = useContext(Store);
  if (!store) throw new Error("ProgressStore is missing");
  const { stored, setStored } = store;
  const certId = useContext(CertContext).id;
  const progress = useMemo(() => viewOf(stored, certId), [stored, certId]);
  const update = useCallback(
    (action: SetStateAction<Progress>) =>
      setStored((current) => {
        const view = viewOf(current, certId);
        return mergeInto(current, certId, typeof action === "function" ? action(view) : action);
      }),
    [setStored, certId],
  );
  return { progress, update, stored, replaceAll: setStored };
}
