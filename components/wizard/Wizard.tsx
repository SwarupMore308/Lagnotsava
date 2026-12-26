"use client";

import { Bar } from "@/components/site/Bar";
import { api, ApiError, clearLocalDraft, findKey, loadLocalDraft, manageUrl, rememberKey, saveLocalDraft, uploadFile, type Session } from "@/lib/client";
import { canvasBlob, renderCard } from "@/lib/render/canvas";
import { draftSchema, emptyInvitation, publishSchema, upgrade, type InvitationData } from "@/lib/schema";
import { applyStart } from "@/lib/start";
import { takeStart } from "@/lib/start-note";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { WizardContext } from "./context";
import { GalleryStep } from "./GalleryStep";
import { StyleStep } from "./StyleStep";
import { CoupleStep, DesignStep, DetailsStep, EventsStep, FamilyStep, PreviewStep } from "./steps";

const STEPS = [
  { key: "couple", short: "Couple", title: "Who's getting married?", note: "Start with your names. Everything else can wait.", body: CoupleStep },
  { key: "family", short: "Family", title: "The two families", note: "Add as many or as few people as you like.", body: FamilyStep },
  { key: "events", short: "Events", title: "Wedding events", note: "Guests see these in date order, each with its own directions.", body: EventsStep },
  { key: "details", short: "Details", title: "When and where", note: "The main ceremony. This is the date on your card and countdown.", body: DetailsStep },
  { key: "gallery", short: "Photos", title: "Your photos", note: "Optional, and you can come back to it.", body: GalleryStep },
  { key: "template", short: "Design", title: "Choose a design", note: "Choose one, then make it yours.", body: DesignStep },
  { key: "music", short: "Music", title: "Music and movement", note: "Set the mood for the moment your guests open it.", body: StyleStep },
  { key: null, short: "Preview", title: "Here's your invitation", note: "Scroll through it as your guests will. You can still change anything.", body: PreviewStep },
] as const;

type Loaded = { data: InvitationData; session: Session | null; step: number; editing: boolean; lost?: string };

/** Adds the design and names picked on the public pages, and keeps them in the local draft. */
async function load(): Promise<Loaded> {
  const found = await find();
  const start = found.editing ? null : takeStart();
  if (!start) return found;
  const data = applyStart(found.data, start);
  saveLocalDraft({ session: found.session, data, step: found.step });
  return { ...found, data };
}

async function find(): Promise<Loaded> {
  const id = new URLSearchParams(window.location.search).get("id");
  if (id) {
    const token = findKey(id);
    if (!token) throw new Error("Open the private edit link you saved when you made this invitation, then choose Edit there.");
    const r = await api<{ draft: InvitationData }>(`/api/invitations/${id}`, { token });
    return { data: r.draft, session: { id, token }, step: 0, editing: true };
  }
  const local = loadLocalDraft();
  const parsed = draftSchema.safeParse(local && upgrade(local.data));
  if (!local || !parsed.success) return { data: emptyInvitation(), session: null, step: 0, editing: false };
  const base = { data: parsed.data, session: local.session, step: Math.min(Math.max(0, local.step || 0), STEPS.length - 1), editing: false };
  if (local.session) {
    try {
      await api(`/api/invitations/${local.session.id}`, { token: local.session.token });
    } catch (e) {
      // The server copy is gone, and its photos with it. Keep the words.
      if (e instanceof ApiError && e.status === 403) {
        const d = parsed.data;
        d.gallery = [];
        d.music = { ...d.music, path: "", kind: d.music.kind === "upload" ? "original" : d.music.kind };
        d.couple.groomPhoto = d.couple.bridePhoto = d.family.groom.photo = d.family.bride.photo = null;
        d.events.forEach((x) => { x.photo = null; });
        return { ...base, data: d, session: null, lost: "Your saved photos and song are no longer available. Please add them again." };
      }
    }
  }
  return base;
}

export function Wizard() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { load().then(setLoaded, (e: Error) => setError(e.message)); }, []);
  if (error) return <Shell><p className="mx-auto max-w-lg p-12 text-center text-lg" role="alert">{error}</p></Shell>;
  if (!loaded) return <Shell><p className="p-10 text-center text-soft">Opening your invitation</p></Shell>;
  return <Editor key={loaded.session?.id ?? "new"} {...loaded} />;
}

function Shell({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="min-h-svh bg-ivory">
      <Bar>{right}</Bar>
      {children}
    </div>
  );
}

function Editor({ data, session: initialSession, step: initialStep, editing, lost }: Loaded) {
  const form = useForm<InvitationData>({ defaultValues: data, resolver: zodResolver(publishSchema), mode: "onTouched" });
  const [step, setStep] = useState(initialStep);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "local">("idle");
  const [uploads, setUploads] = useState(0);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState(lost ?? "");
  const session = useRef(initialSession);
  const creating = useRef<Promise<Session> | null>(null);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepRef = useRef(initialStep);
  const done = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  const keepLocal = useCallback(() => {
    if (!editing && !done.current) saveLocalDraft({ session: session.current, data: form.getValues(), step: stepRef.current });
  }, [editing, form]);

  const ensureSession = useCallback(async () => {
    if (session.current) return session.current;
    creating.current ??= (async () => {
      const s = await api<Session>("/api/invitations", { method: "POST", body: form.getValues() });
      session.current = s;
      rememberKey(s);
      keepLocal();
      return s;
    })().finally(() => { creating.current = null; });
    return creating.current;
  }, [form, keepLocal]);

  /** Saves run one after another, so an older one can never land last. */
  const saveNow = useCallback((): Promise<void> => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const run = saving.current.catch(() => {}).then(async () => {
      if (done.current) return;
      setStatus("saving");
      try {
        const s = await ensureSession();
        await api(`/api/invitations/${s.id}`, { method: "PATCH", token: s.token, body: form.getValues() });
        setStatus("saved");
      } catch (e) {
        setStatus("local");
        throw e;
      }
    });
    saving.current = run;
    return run;
  }, [ensureSession, form]);

  useEffect(() => {
    const unsubscribe = form.subscribe({
      formState: { values: true },
      callback: () => {
        setError("");
        keepLocal();
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => saveNow().catch(() => {}), 1200);
      },
    });
    const leaving = () => {
      const s = session.current;
      if (timer.current && s && !done.current) api(`/api/invitations/${s.id}`, { method: "PATCH", token: s.token, body: form.getValues(), keepalive: true }).catch(() => {});
    };
    window.addEventListener("pagehide", leaving);
    return () => { unsubscribe(); window.removeEventListener("pagehide", leaving); };
  }, [form, keepLocal, saveNow]);

  const goTo = useCallback((n: number) => {
    stepRef.current = n;
    setStep(n);
    keepLocal();
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }, [keepLocal]);

  /** The music step has buttons, not fields, so its problem is spelled out in the bar. */
  const musicProblem = () => publishSchema.shape.music.safeParse(form.getValues("music")).error?.issues[0].message;

  const next = async () => {
    const key = STEPS[step].key;
    if (key === "music") {
      const problem = musicProblem();
      if (problem) return setError(problem);
    }
    if (key && !(await form.trigger(key, { shouldFocus: true }))) return setError("Check the highlighted fields.");
    setError("");
    goTo(step + 1);
  };

  const generate = async () => {
    setError("");
    const values = form.getValues();
    const check = publishSchema.safeParse(values);
    if (!check.success) {
      const at = STEPS.findIndex((s) => s.key === check.error.issues[0].path[0]);
      goTo(Math.max(0, at));
      setTimeout(() => form.trigger(STEPS[Math.max(0, at)].key ?? undefined, { shouldFocus: true }), 60);
      return setError((STEPS[at]?.key === "music" && musicProblem()) || "A few details are still needed before we can generate the invitation.");
    }
    try {
      setBusy("Saving your details");
      const s = await ensureSession();
      await saveNow();
      setBusy("Drawing the link preview");
      let ogImage: string | undefined;
      try {
        const canvas = document.createElement("canvas");
        await renderCard(canvas, check.data, 1200, 630);
        ogImage = await uploadFile(s, await canvasBlob(canvas, "image/jpeg", 0.85), "preview");
      } catch (e) {
        console.warn("Link preview image skipped", e); // the default image is used
      }
      setBusy("Publishing");
      await api(`/api/invitations/${s.id}/publish`, { method: "POST", token: s.token, body: { data: check.data, ogImage } });
      done.current = true;
      if (!editing) clearLocalDraft();
      window.location.assign(manageUrl(s));
    } catch (e) {
      setBusy("");
      setError((e as Error).message);
    }
  };

  const startOver = () => {
    if (!window.confirm("Clear everything you've entered and start again?")) return;
    done.current = true;
    const s = session.current;
    clearLocalDraft();
    if (s) api(`/api/invitations/${s.id}`, { method: "DELETE", token: s.token }).catch(() => {}).finally(() => window.location.reload());
    else window.location.reload();
  };

  const context = useMemo(() => ({ ensureSession, goTo, trackUpload: (d: 1 | -1) => setUploads((n) => n + d) }), [ensureSession, goTo]);
  const { title, note, body: Body } = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <WizardContext.Provider value={context}>
      <FormProvider {...form}>
        <Shell right={
          <div className="flex items-center gap-4">
            <span role="status" aria-live="polite">{{ idle: "", saving: "Saving", saved: "Saved", local: editing ? "Not saved yet" : "Saved on this device only" }[status]}</span>
            {editing ? <Link href={`/manage/${initialSession?.id}`} className="inline-flex min-h-11 items-center underline underline-offset-4">Back to sharing</Link>
              : <button type="button" className="inline-flex min-h-11 items-center underline underline-offset-4" onClick={startOver}>Start over</button>}
          </div>
        }>
          <nav aria-label="Steps" className="sticky top-0 z-10 border-b border-line bg-ivory">
            <ol className="mx-auto flex max-w-5xl justify-between px-2 sm:px-4">
              {STEPS.map((s, i) => (
                <li key={s.short} className="flex-1">
                  <button type="button" onClick={() => goTo(i)} aria-current={i === step ? "step" : undefined} className={`flex w-full flex-col items-center gap-1 border-b-3 py-2.5 sm:flex-row sm:justify-center sm:gap-2 ${i === step ? "border-gold text-maroon" : "border-transparent text-soft hover:text-maroon"}`}>
                    <span className={`grid h-7 w-7 place-items-center rounded-full text-sm font-semibold ${i === step ? "bg-maroon text-ivory" : i < step ? "bg-blush-deep text-maroon" : "border border-gold text-gold-ink"}`}>{i < step ? <Check size={15} aria-hidden="true" /> : i + 1}</span>
                    <span className={i === step ? "text-sm font-semibold sm:text-base" : "sr-only text-base md:not-sr-only"}>{s.short}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <form onSubmit={(e) => { e.preventDefault(); if (!last) next(); }} noValidate>
            <main className="mx-auto max-w-5xl px-5 pt-10 pb-36">
              <h1 ref={heading} tabIndex={-1} className="title outline-none">{title}</h1>
              <p className="lead mt-2 mb-9">{note}</p>
              <Body />
            </main>
            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-ivory">
              {error && <p className="err m-0 bg-blush px-4 py-2 text-center" role="alert">{error}</p>}
              <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
                <button type="button" className="btn" disabled={step === 0 || !!busy} onClick={() => { setError(""); goTo(step - 1); }}>Back</button>
                {last
                  ? <button type="button" className="btn btn-main" onClick={generate} disabled={!!busy || uploads > 0}>{busy || (uploads > 0 ? "Waiting for uploads" : editing ? "Publish changes" : "Generate invitation")}</button>
                  : <button type="submit" className="btn btn-main">Continue</button>}
              </div>
            </div>
          </form>
        </Shell>
      </FormProvider>
    </WizardContext.Provider>
  );
}
