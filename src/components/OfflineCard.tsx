"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { Button, Card, ProgressBar } from "@/components/ui";
import { offlineSavedOn, offlineSupported, saveForOffline } from "@/lib/offline";

/** Parent Corner card: save every page and map so the app works without internet. */
export function OfflineCard() {
  const [state, setState] = useState<{ ok: boolean; saved: string | null }>({ ok: false, saved: null });
  const [prog, setProg] = useState<{ done: number; total: number } | null>(null);
  const [failed, setFailed] = useState(false);
  // read browser-only values after mount so server and client HTML match
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setState({ ok: offlineSupported(), saved: offlineSavedOn() }), []);
  const busy = !!prog && prog.done < prog.total;

  async function save() {
    setFailed(false);
    setProg({ done: 0, total: 1 });
    try {
      await saveForOffline((done, total) => setProg({ done, total }));
      setState((s) => ({ ...s, saved: offlineSavedOn() }));
    } catch {
      setFailed(true);
      setProg(null);
    }
  }

  return (
    <Card className="space-y-3">
      <h2 className="flex items-center gap-2 text-xl font-bold"><WifiOff className="size-5 text-primary" /> Play offline</h2>
      <p className="text-ink-soft">
        Pages you open are kept on this device, so they still work without internet. Save everything now for a trip or a flight: every state, district map, puzzle, game, country and landmark page.
        Photos are kept once they have been seen. Street View and satellite maps need internet.
      </p>
      {!state.ok ? (
        <p className="text-sm text-ink-soft">This browser can&apos;t save pages for offline use.</p>
      ) : (
        <div className="space-y-2">
          <Button onClick={save} disabled={busy}>{busy ? "Saving…" : state.saved ? "Save again" : "Save for offline"}</Button>
          {prog && <ProgressBar value={prog.total ? prog.done / prog.total : 0} />}
          <p className="text-sm text-ink-soft" aria-live="polite">
            {failed ? "Couldn't save. Check the internet connection and try again." : busy ? `${prog!.done} of ${prog!.total} saved` : state.saved ? `Saved for offline on ${state.saved}.` : "Not saved yet."}
          </p>
        </div>
      )}
    </Card>
  );
}
