"use client";
import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { browserClient, MEDIA_BUCKET, supabaseEnabled } from "@/lib/supabase";
import { Logo } from "@/components/layout/Logo";
import { TABLES, blank, slugify, type Field, type TableDef } from "./schema";
import s from "./admin.module.css";

type Row = Record<string, unknown> & { id?: string };

export default function Admin() {
  const sb = browserClient();
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!sb) return setChecking(false);
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });
    const { data } = sb.auth.onAuthStateChange((_e, sess) => setSession(sess));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  if (!supabaseEnabled) return <Setup />;
  if (checking) return <div className={s.center}>Loading…</div>;
  if (!session) return <Login />;
  return <Dashboard email={session.user.email ?? ""} />;
}

function Setup() {
  return (
    <div className={s.center}>
      <div className={s.card}>
        <Logo />
        <h1>Connect the database</h1>
        <p>The admin panel needs Supabase. Add these to <code>.env.local</code> and restart:</p>
        <pre>{`NEXT_PUBLIC_SUPABASE_URL=...\nNEXT_PUBLIC_SUPABASE_ANON_KEY=...`}</pre>
        <p>Then run <code>supabase/schema.sql</code> in the Supabase SQL editor. See README for the full steps.</p>
      </div>
    </div>
  );
}

function Login() {
  const sb = browserClient()!;
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setErr("");
    const { error } = await sb.auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
    setBusy(false);
    if (error) setErr(error.message);
  }
  return (
    <div className={s.center}>
      <form className={s.card} onSubmit={submit}>
        <Logo />
        <h1>Admin sign in</h1>
        <label className={s.field}>
          <span>Email</span>
          <input name="email" type="email" required autoComplete="username" />
        </label>
        <label className={s.field}>
          <span>Password</span>
          <input name="password" type="password" required autoComplete="current-password" />
        </label>
        {err && <p className={s.err}>{err}</p>}
        <button className="btn btn-gold" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

function Dashboard({ email }: { email: string }) {
  const sb = browserClient()!;
  const [tab, setTab] = useState<TableDef>(TABLES[0]);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Row | null>(null);
  const [toast, setToast] = useState("");

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 2600);
  };

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await sb.from(tab.table).select("*").order(tab.order.key, { ascending: tab.order.asc });
    if (error) flash(error.message);
    setRows((data as Row[]) ?? []);
    setLoading(false);
  }, [sb, tab]);

  useEffect(() => {
    load();
    setEditing(null);
  }, [load]);

  async function save(row: Row) {
    const { id, created_at: _c, ...payload } = row; // eslint-disable-line @typescript-eslint/no-unused-vars
    const res = id ? await sb.from(tab.table).update(payload).eq("id", id) : await sb.from(tab.table).insert(payload);
    if (res.error) return flash(res.error.message);
    flash("Saved — live on the website");
    setEditing(null);
    load();
  }

  async function remove(row: Row) {
    if (!confirm(`Delete "${String(row[tab.title] ?? "")}"? This cannot be undone.`)) return;
    const { error } = await sb.from(tab.table).delete().eq("id", row.id!);
    if (error) return flash(error.message);
    flash("Deleted");
    load();
  }

  async function importSeed() {
    if (!tab.seed) return;
    const { error } = await sb.from(tab.table).insert(tab.seed);
    if (error) return flash(error.message);
    flash("Starter content imported");
    load();
  }

  return (
    <div className={s.app}>
      <aside className={s.side}>
        <Logo light />
        <nav>
          {TABLES.map((t) => (
            <button key={t.table} className={t.table === tab.table ? s.on : ""} onClick={() => setTab(t)}>
              {t.label}
            </button>
          ))}
        </nav>
        <div className={s.sideFoot}>
          <a href="/" target="_blank" rel="noreferrer">
            View website ↗
          </a>
          <span>{email}</span>
          <button onClick={() => sb.auth.signOut()}>Sign out</button>
        </div>
      </aside>

      <main className={s.main}>
        <header className={s.head}>
          <div>
            <p className="eyebrow">Manage</p>
            <h1>{tab.label}</h1>
          </div>
          {!tab.readOnly && (
            <button className="btn btn-gold" onClick={() => setEditing(blank(tab))}>
              + Add new
            </button>
          )}
        </header>

        {loading ? (
          <p className={s.muted}>Loading…</p>
        ) : rows.length === 0 ? (
          <div className={s.empty}>
            <p>Nothing here yet.</p>
            {tab.seed && (
              <button className="btn btn-line" onClick={importSeed}>
                Import starter content
              </button>
            )}
          </div>
        ) : (
          <div className={s.list}>
            {rows.map((r) => (
              <div key={r.id} className={s.row}>
                {tab.thumb && (
                  <div className={s.thumb}>
                    {r[tab.thumb] ? <img src={String(r[tab.thumb])} alt="" /> : null}
                  </div>
                )}
                <div className={s.rowText}>
                  <strong>{String(r[tab.title] ?? "Untitled")}</strong>
                  {tab.subtitle && <span>{String(r[tab.subtitle] ?? "")}</span>}
                  {tab.readOnly && (
                    <p className={s.msg}>
                      {String(r.email ?? "")} · {String(r.service ?? "")}
                      <br />
                      {String(r.message ?? "")}
                      <br />
                      <small>{new Date(String(r.created_at)).toLocaleString("en-IN")}</small>
                    </p>
                  )}
                </div>
                <div className={s.rowActions}>
                  {!tab.readOnly && <button onClick={() => setEditing({ ...r })}>Edit</button>}
                  <button className={s.danger} onClick={() => remove(r)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {editing && <Editor def={tab} row={editing} onClose={() => setEditing(null)} onSave={save} flash={flash} />}
      {toast && <div className={s.toast}>{toast}</div>}
    </div>
  );
}

function Editor({ def, row, onClose, onSave, flash }: { def: TableDef; row: Row; onClose: () => void; onSave: (r: Row) => void; flash: (m: string) => void }) {
  const [v, setV] = useState<Row>(row);
  const [busy, setBusy] = useState(false);
  const set = (k: string, val: unknown) => setV((o) => ({ ...o, [k]: val }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    for (const f of def.fields) {
      if (f.required && !v[f.key] && !(f.type === "slug" && f.from && v[f.from])) return flash(`${f.label} is required`);
    }
    const out = { ...v };
    for (const f of def.fields) if (f.type === "slug" && !out[f.key] && f.from) out[f.key] = slugify(String(out[f.from] ?? ""));
    setBusy(true);
    await onSave(out);
    setBusy(false);
  }

  return (
    <div className={s.drawerWrap} onClick={onClose}>
      <form className={s.drawer} onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <header>
          <h2>{row.id ? "Edit" : "New"} — {def.label}</h2>
          <button type="button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <div className={s.fields}>
          {def.fields.map((f) => (
            <FieldInput key={f.key} f={f} v={v} set={set} flash={flash} />
          ))}
        </div>
        <footer>
          <button type="button" className="btn btn-line" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-gold" disabled={busy}>
            {busy ? "Saving…" : "Save & publish"}
          </button>
        </footer>
      </form>
    </div>
  );
}

async function upload(file: File): Promise<string> {
  const sb = browserClient()!;
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, file, { cacheControl: "31536000", upsert: false });
  if (error) throw error;
  return sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

function FieldInput({ f, v, set, flash }: { f: Field; v: Row; set: (k: string, val: unknown) => void; flash: (m: string) => void }) {
  const [up, setUp] = useState(false);
  const val = v[f.key];

  async function onFiles(files: FileList | null, multi: boolean) {
    if (!files?.length) return;
    setUp(true);
    try {
      const urls = await Promise.all(Array.from(files).map(upload));
      if (multi) set(f.key, [...((val as string[]) ?? []), ...urls]);
      else set(f.key, urls[0]);
    } catch (e) {
      flash((e as Error).message);
    }
    setUp(false);
  }

  const label = (
    <span>
      {f.label}
      {f.required && " *"}
    </span>
  );

  switch (f.type) {
    case "textarea":
    case "long":
      return (
        <label className={s.field}>
          {label}
          <textarea rows={f.type === "long" ? 12 : 4} value={String(val ?? "")} onChange={(e) => set(f.key, e.target.value)} />
        </label>
      );
    case "number":
      return (
        <label className={s.field}>
          {label}
          <input type="number" value={Number(val ?? 0)} onChange={(e) => set(f.key, Number(e.target.value))} />
        </label>
      );
    case "bool":
      return (
        <label className={s.check}>
          <input type="checkbox" checked={Boolean(val)} onChange={(e) => set(f.key, e.target.checked)} />
          {f.label}
        </label>
      );
    case "select":
      return (
        <label className={s.field}>
          {label}
          <select value={String(val ?? "")} onChange={(e) => set(f.key, e.target.value)}>
            {f.options!.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      );
    case "date":
      return (
        <label className={s.field}>
          {label}
          <input type="date" value={String(val ?? "").slice(0, 10)} onChange={(e) => set(f.key, e.target.value)} />
        </label>
      );
    case "list":
      return (
        <label className={s.field}>
          {label}
          <textarea rows={4} value={((val as string[]) ?? []).join("\n")} onChange={(e) => set(f.key, e.target.value.split("\n").map((x) => x.trim()).filter(Boolean))} />
        </label>
      );
    case "slug":
      return (
        <label className={s.field}>
          {label}
          <input value={String(val ?? "")} placeholder={f.from ? slugify(String(v[f.from] ?? "")) : ""} onChange={(e) => set(f.key, slugify(e.target.value))} />
        </label>
      );
    case "image":
      return (
        <div className={s.field}>
          {label}
          <div className={s.imgField}>
            {val ? <img src={String(val)} alt="" /> : <div className={s.imgEmpty}>No image</div>}
            <div className={s.imgBtns}>
              <label className="btn btn-line">
                {up ? "Uploading…" : "Upload"}
                <input type="file" accept="image/*" hidden onChange={(e) => onFiles(e.target.files, false)} />
              </label>
              {Boolean(val) && (
                <button type="button" className={s.linkBtn} onClick={() => set(f.key, "")}>
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      );
    case "images": {
      const list = (val as string[]) ?? [];
      return (
        <div className={s.field}>
          {label}
          <div className={s.imgGrid}>
            {list.map((u, i) => (
              <div key={u + i} className={s.imgCell}>
                <img src={u} alt="" />
                <button type="button" onClick={() => set(f.key, list.filter((_, k) => k !== i))} aria-label="Remove image">
                  ×
                </button>
              </div>
            ))}
            <label className={s.imgAdd}>
              {up ? "…" : "+ Add photos"}
              <input type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files, true)} />
            </label>
          </div>
        </div>
      );
    }
    default:
      return (
        <label className={s.field}>
          {label}
          <input value={String(val ?? "")} onChange={(e) => set(f.key, e.target.value)} />
        </label>
      );
  }
}
