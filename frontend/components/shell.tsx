"use client";

/* PHASE 1 · Global shell contract.
   One owner for the address sheet and the bottom-stack state
   shared by the header, bottom navigation and cart dock. */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useJam } from "@/lib/state";
import Ic from "./icons";

type ShellCtx = {
  addressOpen: boolean;
  openAddress: () => void;
  closeAddress: () => void;
};

const Ctx = createContext<ShellCtx | null>(null);

export function ShellProvider({ children }: { children: React.ReactNode }) {
  const [addressOpen, setAddressOpen] = useState(false);

  const openAddress = useCallback(() => { setAddressOpen(true); }, []);
  const closeAddress = useCallback(() => setAddressOpen(false), []);

  const value = useMemo(
    () => ({ addressOpen, openAddress, closeAddress }),
    [addressOpen, openAddress, closeAddress],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <AddressSheet />
    </Ctx.Provider>
  );
}

export function useShell() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useShell must be used inside ShellProvider");
  return ctx;
}

/* Lock background scrolling while a layer is open and close on Escape. */
function useLayer(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
}

function AddressSheet() {
  const { addressOpen, closeAddress } = useShell();
  const { addrs, selectedAddr, addAddress, selectAddress, toast } = useJam();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [err, setErr] = useState("");

  useLayer(addressOpen, closeAddress);

  useEffect(() => {
    if (addressOpen) {
      setAdding(false);
      setErr("");
    }
  }, [addressOpen]);

  if (!addressOpen) return null;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !text.trim()) {
      setErr("عنوان و نشانی را کامل کنید.");
      return;
    }
    const addr = addAddress({ title: title.trim(), text: text.trim() });
    selectAddress(addr.id);
    setTitle("");
    setText("");
    setAdding(false);
    setErr("");
    toast("آدرس ذخیره شد", "ok");
  };

  return (
    <div className="sheet-layer" role="dialog" aria-modal="true" aria-labelledby="address-sheet-title">
      <button type="button" className="sheet-backdrop" aria-label="بستن" onClick={closeAddress} />
      <div className="sheet">
        <div className="sheet-head">
          <h2 id="address-sheet-title">انتخاب آدرس تحویل</h2>
          <button type="button" className="app-icon-btn" onClick={closeAddress} aria-label="بستن">
            <Ic n="x" />
          </button>
        </div>

        <div className="sheet-body">
          {addrs.length === 0 ? (
            <p className="muted sheet-empty">هنوز آدرسی ثبت نشده است. آدرس تحویل را اضافه کنید.</p>
          ) : (
            <ul className="address-list">
              {addrs.map((a) => {
                const active = (selectedAddr ?? addrs[0]?.id) === a.id;
                return (
                  <li key={a.id}>
                    <button
                      type="button"
                      className={`address-option${active ? " on" : ""}`}
                      aria-pressed={active}
                      onClick={() => { selectAddress(a.id); closeAddress(); toast("آدرس تحویل تغییر کرد", "ok"); }}
                    >
                      <span className="address-pin"><Ic n="pin" /></span>
                      <span className="grow">
                        <b>{a.title}</b>
                        <small>{a.text}</small>
                      </span>
                      {active ? <Ic n="check" c="sm" /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {adding ? (
            <form className="address-form" onSubmit={save}>
              <label className="field">
                <span>عنوان</span>
                <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="خانه، محل کار…" maxLength={40} />
              </label>
              <label className="field">
                <span>نشانی کامل</span>
                <textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder="جم، خیابان، کوچه، پلاک" maxLength={300} />
              </label>
              {err ? <p className="err-msg" role="alert">{err}</p> : null}
              <div className="row">
                <button type="submit" className="btn btn-primary">ذخیره آدرس</button>
                <button type="button" className="btn btn-ghost" onClick={() => { setAdding(false); setErr(""); }}>انصراف</button>
              </div>
            </form>
          ) : (
            <button type="button" className="btn btn-soft btn-block" onClick={() => setAdding(true)}>
              <Ic n="plus" c="sm" /> افزودن آدرس جدید
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
