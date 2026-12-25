"use client";

import { Brand } from "@/components/Brand";
import { api, ApiError, clearLocalDraft, findKey, loadLocalDraft, manageUrl, rememberKey, saveLocalDraft, uploadFile, type Session } from "@/lib/client";
import { canvasBlob, renderCard } from "@/lib/render/canvas";
import { draftSchema, emptyInvitation, publishSchema, upgrade, type InvitationData } from "@/lib/schema";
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
  { key: "couple", short: "Couple", title: "Who's getting married?", body: CoupleStep },
  { key: "family", short: "Family", title: "The two families", body: FamilyStep },
  { key: "events", short: "Events", title: "Wedding events", body: EventsStep },
  { key: "details", short: "Details", title: "When and where", body: DetailsStep },
  { key: "gallery", short: "Photos", title: "Your photos", body: GalleryStep },
  { key: "template", short: "Design", title: "Choose a design", body: DesignStep },
  { key: "music", short: "Music", title: "Music and movement", body: StyleStep },
  { key: null, short: "Preview", title: "Here's your invitation", body: PreviewStep },
] as const;

type Loaded = { data: InvitationData; session: Session | null; step: number; editing: boolean; lost?: string };

async function load(): Promise<Loaded> {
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
  if (error) return <Shell><p className="mx-auto max-w-lg p-10 text-center" role="alert">{error}</p></Shell>;
  if (!loaded) return <Shell><p className="p-10 text-center text-soft">Opening your invitation</p></Shell>;
  return <Editor key={loaded.session?.id ?? "new"} {...loaded} />;
}

function Shell({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="min-h-svh bg-ivory">
      <header className="bg-maroon text-ivory">
        <div className="mx-auto flex min-h-14 max-w-5xl flex-wrap items-center justify-between gap-x-4 px-4 py-2">
          <Brand />
          {right}
        </div>
      </header>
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
  const { title, body: Body } = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <WizardContext.Provider value={context}>
      <FormProvider {...form}>
        <Shell right={
          <div className="flex items-center gap-4">
            <span role="status" aria-live="polite">{{ idle: "", saving: "Saving", saved: "Saved", local: editing ? "Not saved yet" : "Saved on this device only" }[status]}</span>
            {editing ? <Link href={`/manage/${initialSession?.id}`} className="underline underline-offset-4">Back to sharing</Link>
              : <button type="button" className="underline underline-offset-4" onClick={startOver}>Start over</button>}
          </div>
        }>
          <nav aria-label="Steps" className="sticky top-0 z-10 border-b border-blush-deep bg-ivory">
            <ol className="mx-auto flex max-w-5xl justify-between px-2 sm:px-4">
              {STEPS.map((s, i) => (
                <li key={s.short} className="flex-1">
                  <button type="button" onClick={() => goTo(i)} aria-current={i === step ? "step" : undefined} className={`flex w-full flex-col items-center gap-1 border-b-3 py-2.5 sm:flex-row sm:justify-center sm:gap-2 ${i === step ? "border-maroon text-maroon" : "border-transparent text-soft hover:text-maroon"}`}>
                    <span className={`grid h-7 w-7 place-items-center rounded-full text-sm font-semibold ${i === step ? "bg-maroon text-ivory" : "bg-blush text-maroon"}`}>{i < step ? <Check size={15} aria-hidden="true" /> : i + 1}</span>
                    <span className={i === step ? "text-sm font-semibold sm:text-base" : "sr-only text-base md:not-sr-only"}>{s.short}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <form onSubmit={(e) => { e.preventDefault(); if (!last) next(); }} noValidate>
            <main className="mx-auto max-w-4xl px-4 pt-10 pb-36">
              <h1 ref={heading} tabIndex={-1} className="mb-8 font-display text-4xl text-maroon outline-none">{title}</h1>
              <Body />
            </main>
            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-blush-deep bg-ivory">
              {error && <p className="err m-0 bg-blush px-4 py-2 text-center" role="alert">{error}</p>}
              <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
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
