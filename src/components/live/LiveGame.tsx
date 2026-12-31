"use client";

// Everything that happens inside a live room, for the host and for players: lobby, questions,
// scoreboard between questions and the podium. The host's device moves the room on; every device
// builds the questions from the room's seed and works the scores out from the answers.

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, DoorOpen, Play, Trash2, Trophy, UserMinus, Users } from "lucide-react";
import LiveQuestion from "./LiveQuestion";
import { Nick, Podium, Scoreboard } from "./Scoreboard";
import { Button, Card, Loading } from "@/components/ui";
import { MascotSays } from "@/components/Mascot";
import { celebrate, playSound } from "@/lib/celebrate";
import { useLang } from "@/lib/useLang";
import { lt, topicText } from "@/lib/live/liveText";
import { answerIndex, liveQuestions, MIN_PLAYERS, nickName, scoreboard, TOPICS, type AnswerRow, type PlayerRow } from "@/lib/live/quiz";
import {
  closeQuestion, deleteRoom, fetchAnswers, finishRoom, leaveRoom, myUid, openQuestion, removePlayer, serverNow, submitAnswer, watchAnswered,
  watchPlayers, watchRoom, type Room,
} from "@/lib/live/rooms";

function JoinQr({ url }: { url: string }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let on = true;
    void import("qrcode").then((QR) => QR.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M" })).then((s) => on && setSvg(s));
    return () => {
      on = false;
    };
  }, [url]);
  return <div className="aspect-square w-full max-w-60 rounded-2xl bg-white p-2 [&>svg]:size-full" role="img" aria-label="QR code to join this room" dangerouslySetInnerHTML={{ __html: svg }} />;
}

export default function LiveGame({ code, onExit }: { code: string; onExit: () => void }) {
  const lang = useLang();
  const [uid, setUid] = useState<string | null>(null);
  const [room, setRoom] = useState<Room | null | undefined>(undefined);
  const [players, setPlayers] = useState<PlayerRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [answers, setAnswers] = useState<Record<number, AnswerRow[]>>({});
  const [answeredNow, setAnswered] = useState<{ q: number; uids: string[] }>({ q: -1, uids: [] });
  const [wasIn, setWasIn] = useState(false);
  const [now, setNow] = useState(0);
  const [busy, setBusy] = useState(false);
  const closing = useRef(-1);
  const fetching = useRef(new Set<number>());
  const cheered = useRef(-1);

  useEffect(() => {
    let mine: string | null = null;
    void myUid().then((u) => {
      mine = u;
      setUid(u);
    }, (e) => setError(String(e)));
    const a = watchRoom(code, setRoom, (e) => setError(e.message));
    const b = watchPlayers(code, (p) => {
      setPlayers(p);
      if (mine && p.some((x) => x.uid === mine)) setWasIn(true);
    }, (e) => setError(e.message));
    return () => {
      a();
      b();
    };
  }, [code]);

  useEffect(() => {
    const t = window.setInterval(() => setNow(serverNow()), 200);
    return () => window.clearInterval(t);
  }, []);

  const questions = useMemo(() => (room ? liveQuestions(room.topic, room.count, room.seed) : []), [room?.topic, room?.count, room?.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const isHost = Boolean(room && uid && room.host === uid);
  const me = players.find((p) => p.uid === uid) ?? null;
  const removed = wasIn && !me && room?.state !== "done";
  const qi = room?.q ?? -1;
  const q = questions[qi];
  const msLeft = room?.qStart ? room.qStart + room.secs * 1000 - now : 0;

  // Answers for every closed question (allowed by the rules once the question is closed).
  useEffect(() => {
    if (!room || (room.state !== "reveal" && room.state !== "done")) return;
    const missing: number[] = [];
    for (let i = 0; i <= room.q; i++) if (!answers[i] && !fetching.current.has(i)) missing.push(i);
    if (!missing.length) return;
    missing.forEach((i) => fetching.current.add(i));
    fetchAnswers(code, missing)
      .then((rows) => setAnswers((old) => {
        const next = { ...old };
        missing.forEach((i) => (next[i] = rows.filter((r) => r.q === i)));
        return next;
      }))
      .catch((e) => setError(e.message))
      .finally(() => missing.forEach((i) => fetching.current.delete(i)));
  }, [room, answers, code]);

  // Host: watch answers come in, and close the question when time is up or everyone has answered.
  useEffect(() => {
    if (!isHost || room?.state !== "question") return;
    const at = room.q;
    return watchAnswered(code, at, (uids) => setAnswered({ q: at, uids }));
  }, [isHost, room?.state, room?.q, code]);
  const answered = useMemo(() => (room && answeredNow.q === room.q ? answeredNow.uids : []), [room, answeredNow]);
  useEffect(() => {
    if (!isHost || !room || room.state !== "question" || room.pending || closing.current === room.q) return;
    const everyone = players.length > 0 && players.every((p) => answered.includes(p.uid));
    if (msLeft < -400 || everyone) {
      closing.current = room.q;
      closeQuestion(code).catch((e) => {
        closing.current = -1;
        setError(e.message);
      });
    }
  }, [isHost, room, players, answered, msLeft, code]);

  const upTo = room ? (room.state === "question" ? room.q - 1 : room.q) : -1;
  const allAnswers = useMemo(() => Object.values(answers).flat(), [answers]);
  const rows = useMemo(() => (room ? scoreboard(players, allAnswers, questions, room.secs, upTo) : []), [room, players, allAnswers, questions, upTo]);
  const myRow = rows.find((r) => r.uid === uid);
  const revealReady = room?.state === "reveal" ? Boolean(answers[room.q]) : true;

  // Sounds and confetti for players.
  useEffect(() => {
    if (!room || !me || !q) return;
    if (room.state === "reveal" && revealReady && cheered.current !== room.q) {
      cheered.current = room.q;
      playSound(picks[room.q] === answerIndex(q) ? "correct" : "wrong");
    }
    if (room.state === "done" && cheered.current !== 999 && rows.length && Object.keys(answers).length > room.q) {
      cheered.current = 999;
      playSound("win");
      if (myRow && myRow.rank <= 3) celebrate("big");
    }
  }, [room, me, q, revealReady, picks, rows, answers, myRow]);

  const pick = async (i: number) => {
    if (!room?.qStartTs || picks[room.q] !== undefined || msLeft <= 0) return;
    const at = room.q;
    setPicks((p) => ({ ...p, [at]: i }));
    try {
      await submitAnswer(code, at, i, room.qStartTs);
    } catch {
      // Too late (server time) or already answered on another tab: keep the button locked.
    }
  };

  const act = async (f: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await f();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (error && room === undefined) return <Card role="alert">{error}</Card>;
  if (room === undefined || !uid) return <Loading label={lt(lang, "openingRoom")} />;
  if (room === null)
    return (
      <Card className="space-y-4 text-center">
        <p className="font-display text-2xl font-bold">{lt(lang, "noRoom")}</p>
        <Button onClick={onExit}>OK</Button>
      </Card>
    );
  if (removed && !isHost)
    return (
      <Card className="space-y-4 text-center">
        <p className="font-display text-2xl font-bold">{lt(lang, "youLeft")}</p>
        <Button onClick={onExit}>OK</Button>
      </Card>
    );

  const topic = TOPICS.find((t) => t.id === room.topic)!;
  const joinUrl = typeof location !== "undefined" ? `${location.origin}/live?join=${room.code}` : "";

  // ---------- Lobby ----------
  if (room.state === "lobby") {
    return (
      <div className="space-y-4" data-testid="lobby">
        {isHost ? (
          <Card className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_auto]">
            <div className="min-w-0 space-y-2">
              <p className="font-display text-lg font-bold text-ink-soft">{lt(lang, "joinAt", { url: joinUrl.replace(/^https?:\/\//, "").replace(/\?.*$/, "") })}</p>
              <p className="break-all font-display text-6xl font-extrabold tracking-[0.18em] text-primary sm:text-7xl lg:text-8xl" data-testid="room-code">{room.code}</p>
              <p className="text-lg text-ink-soft">
                {topic.emoji} {topicText(topic.id, lang).title} · {lt(lang, "lobbyInfo", { count: room.count, secs: room.secs })}
              </p>
            </div>
            <div className="mx-auto w-48 sm:w-56">
              <JoinQr url={joinUrl} />
            </div>
          </Card>
        ) : (
          <Card className="space-y-3 text-center">
            {me && <Nick a={me.a} b={me.b} className="justify-center font-display text-3xl font-extrabold" />}
            <MascotSays mood="happy" size={56}>{lt(lang, "waitingHost")}</MascotSays>
          </Card>
        )}
        <Card>
          <h2 className="mb-3 flex items-center gap-2 text-xl font-extrabold">
            <Users className="size-6 text-primary" /> <span data-testid="player-count">{lt(lang, "explorers", { n: players.length })}</span>
            <span className="text-base font-semibold text-ink-soft">/ {room.max}</span>
          </h2>
          {players.length === 0 ? (
            <p className="text-ink-soft">{lt(lang, "waitingJoin")}</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {[...players].sort((a, b) => a.joined - b.joined).map((p) => (
                <li key={p.uid} className={`flex items-center gap-1 rounded-full py-1.5 ps-3 pe-1.5 font-display text-lg font-bold animate-pop ${p.uid === uid ? "bg-primary-soft" : "bg-bg"}`}>
                  <Nick a={p.a} b={p.b} />
                  {isHost && p.uid !== uid ? (
                    <button type="button" onClick={() => act(() => removePlayer(code, p.uid))} aria-label={lt(lang, "removePlayer", { name: nickName(p.a, p.b) })} className="grid size-8 place-items-center rounded-full text-ink-soft hover:bg-danger-soft hover:text-[#a8262b]">
                      <UserMinus className="size-4" />
                    </button>
                  ) : (
                    <span className="w-2" />
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
        <div className="flex flex-col gap-2 sm:flex-row">
          {isHost ? (
            <>
              <Button className="flex-1" disabled={busy || players.length < MIN_PLAYERS} onClick={() => act(() => openQuestion(code, 0))} data-testid="start-quiz">
                <Play className="size-5" /> {players.length < MIN_PLAYERS ? lt(lang, "needsPlayers", { n: MIN_PLAYERS }) : lt(lang, "startQuiz")}
              </Button>
              <Button tone="white" disabled={busy} onClick={() => act(async () => { await deleteRoom(code); onExit(); })}>
                <Trash2 className="size-5" /> {lt(lang, "closeRoom")}
              </Button>
            </>
          ) : (
            <Button tone="white" onClick={() => act(async () => { await leaveRoom(code); onExit(); })}>
              <DoorOpen className="size-5" /> {lt(lang, "leave")}
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (!q) return <Loading />;

  // ---------- Podium ----------
  if (room.state === "done") {
    const ready = Object.keys(answers).length > room.q;
    return (
      <div className="space-y-4" data-testid="final">
        <Card className="space-y-2 text-center">
          <h2 className="flex items-center justify-center gap-2 text-3xl font-extrabold lg:text-5xl">
            <Trophy className="size-8 text-[#e5a100] lg:size-12" /> {lt(lang, "finalResults")}
          </h2>
          {ready ? <Podium rows={rows} me={uid} /> : <Loading />}
          {ready && myRow && (
            <p className="font-display text-2xl font-bold" data-testid="my-place">
              {lt(lang, "yourPlace", { n: myRow.rank })} · {myRow.score.toLocaleString()}
            </p>
          )}
        </Card>
        {ready && <Scoreboard rows={rows} me={uid} title={lt(lang, "scoreboard")} limit={30} />}
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          {isHost ? (
            <Button disabled={busy} onClick={() => act(async () => { await deleteRoom(code); onExit(); })} data-testid="end-room">
              <Trash2 className="size-5" /> {lt(lang, "endRoom")}
            </Button>
          ) : (
            <Button onClick={onExit}>OK</Button>
          )}
        </div>
      </div>
    );
  }

  // ---------- Question and reveal ----------
  const open = room.state === "question";
  const myPick = picks[room.q] ?? null;
  const right = answerIndex(q);
  const last = room.q + 1 >= room.count;

  const resultBanner = !open && me && revealReady && (
    <div
      role="status"
      data-testid="result"
      className={`animate-pop rounded-[var(--radius-card)] p-4 text-center font-display text-2xl font-extrabold text-white ${myPick === right ? "bg-success" : "bg-accent"}`}
    >
      {myPick === right ? lt(lang, "plusPoints", { n: myRow?.last ?? 0 }) : myPick === null ? lt(lang, "timesUp") : lt(lang, "notThisTime")}
    </div>
  );

  const footer = (
    <div className="space-y-3">
      {open && me && myPick !== null && (
        <p role="status" className="rounded-2xl bg-primary-soft px-4 py-3 text-center font-display text-lg font-bold text-primary" data-testid="locked">
          {lt(lang, "locked")}
        </p>
      )}
      {open && me && myPick === null && msLeft <= 0 && (
        <p role="status" className="rounded-2xl bg-accent-soft px-4 py-3 text-center font-display text-lg font-bold">{lt(lang, "timesUp")}</p>
      )}
      {isHost && (
        <div className="flex flex-col gap-2 rounded-2xl bg-white p-3 shadow-[var(--shadow-card)]">
          {open ? (
            <>
              <p className="text-center font-display text-lg font-bold" data-testid="answered-count">
                {lt(lang, "answeredCount", { a: answered.length, n: players.length })}
              </p>
              <Button tone="white" disabled={busy} onClick={() => act(() => closeQuestion(code))}>
                {lt(lang, "showAnswer")}
              </Button>
            </>
          ) : last ? (
            <Button disabled={busy} onClick={() => act(() => finishRoom(code))} data-testid="host-next">
              <Trophy className="size-5" /> {lt(lang, "seePodium")}
            </Button>
          ) : (
            <Button disabled={busy} onClick={() => act(() => openQuestion(code, room.q + 1))} data-testid="host-next">
              {lt(lang, "nextQuestion")} <ArrowRight className="size-5" />
            </Button>
          )}
        </div>
      )}
    </div>
  );

  return (
    // After a question, phones show the result and the scoreboard first, then the answer on the map.
    <div className="flex flex-col gap-4" data-testid={open ? "question" : "reveal"}>
      {resultBanner}
      {!open && revealReady && (
        <div className="lg:order-last">
          <Scoreboard rows={rows} me={uid} title={lt(lang, "scoreboard")} limit={isHost ? 10 : 5} />
        </div>
      )}
      <LiveQuestion
        q={q}
        index={room.q}
        total={room.count}
        lang={lang}
        picked={myPick}
        reveal={open ? null : right}
        locked={!me || myPick !== null || msLeft <= 0}
        onPick={me ? pick : undefined}
        msLeft={msLeft}
        secs={room.secs}
        footer={footer}
      />
      {error && <p role="alert" className="text-sm text-[#a8262b]">{error}</p>}
    </div>
  );
}
