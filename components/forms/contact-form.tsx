"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, Check, Loader2, RotateCcw, Send } from "lucide-react";
import { Field, describedBy } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { CONTACT_SUBJECTS, validateContact, type ContactPayload, type FieldErrors } from "@/lib/validation";
import { submitForm } from "@/lib/submit";
import { siteConfig } from "@/lib/site-config";

const EMPTY: ContactPayload = { name: "", phone: "", email: "", subject: "", message: "" };

export function ContactForm({ defaultSubject = "", defaultMessage = "" }: { defaultSubject?: string; defaultMessage?: string }) {
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const [values, setValues] = useState<ContactPayload>({ ...EMPTY, subject: defaultSubject, message: defaultMessage });
  const [errors, setErrors] = useState<FieldErrors<keyof ContactPayload>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverMessage, setServerMessage] = useState("");
  const [reference, setReference] = useState("");

  const [lastDefaults, setLastDefaults] = useState(`${defaultSubject}|${defaultMessage}`);
  if (`${defaultSubject}|${defaultMessage}` !== lastDefaults) {
    setLastDefaults(`${defaultSubject}|${defaultMessage}`);
    setValues((v) => ({ ...v, subject: defaultSubject || v.subject, message: defaultMessage || v.message }));
  }

  const set = (k: keyof ContactPayload) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setValues((v) => ({ ...v, [k]: value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { errors: errs } = validateContact(values as unknown as Record<string, unknown>);
    if (Object.keys(errs).length) {
      setErrors(errs);
      document.getElementById(id(Object.keys(errs)[0]))?.focus();
      return;
    }
    setStatus("submitting");
    const res = await submitForm("/api/contact", { ...values });
    if (res.ok) {
      setReference(res.reference);
      setStatus("success");
    } else {
      if (res.errors) setErrors(res.errors as FieldErrors<keyof ContactPayload>);
      setServerMessage(res.message);
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} role="status" aria-live="polite" className="py-4">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-copper text-graphite">
          <Check size={22} strokeWidth={3} aria-hidden />
        </span>
        <h3 className="mt-5 text-2xl font-semibold [font-stretch:112%]">Message envoyé</h3>
        <p className="mt-2 max-w-md text-[15px] text-steel">
          Merci {values.name.split(" ")[0]}. Un conseiller vous répond par téléphone{values.email ? " ou par e-mail" : ""} dans
          les meilleurs délais, aux heures d'ouverture.
        </p>
        <p className="num mt-4 text-[14px]">
          Numéro de suivi : <strong>{reference}</strong>
        </p>
        {siteConfig.demoMode && (
          <p className="mt-3 text-[12.5px] text-steel">
            Démonstration : le message est validé par le serveur du site mais n'est transmis à aucune équipe réelle.
          </p>
        )}
        <Button
          className="mt-6"
          variant="outline-dark"
          icon={<RotateCcw size={16} />}
          onClick={() => {
            setValues(EMPTY);
            setStatus("idle");
          }}
        >
          Écrire un autre message
        </Button>
      </motion.div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form noValidate onSubmit={onSubmit} aria-busy={submitting}>
      <AnimatePresence>
        {status === "error" && serverMessage && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-5 overflow-hidden">
            <p role="alert" className="flex gap-2.5 rounded-md border border-red-700/30 bg-red-50 px-4 py-3 text-[14px] text-red-800">
              <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
              {serverMessage}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={id("name")} label="Nom complet" required error={errors.name} className="sm:col-span-2">
          <input id={id("name")} autoComplete="name" value={values.name} onChange={set("name")} className="field" {...describedBy(id("name"), errors.name)} />
        </Field>
        <Field id={id("phone")} label="Téléphone" required error={errors.phone}>
          <input
            id={id("phone")}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+229 01 23 45 67 89"
            value={values.phone}
            onChange={set("phone")}
            className="field num"
            {...describedBy(id("phone"), errors.phone)}
          />
        </Field>
        <Field id={id("email")} label="E-mail" error={errors.email}>
          <input id={id("email")} type="email" inputMode="email" autoComplete="email" value={values.email} onChange={set("email")} className="field" {...describedBy(id("email"), errors.email)} />
        </Field>
        <Field id={id("subject")} label="Objet" required error={errors.subject} className="sm:col-span-2">
          <select id={id("subject")} value={values.subject} onChange={set("subject")} className="field select-chevron" {...describedBy(id("subject"), errors.subject)}>
            <option value="">Choisir l'objet de la demande</option>
            {CONTACT_SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field id={id("message")} label="Message" required error={errors.message} className="sm:col-span-2">
          <textarea
            id={id("message")}
            rows={5}
            value={values.message}
            onChange={set("message")}
            placeholder="Modèle recherché, budget, questions…"
            className="field resize-y"
            {...describedBy(id("message"), errors.message)}
          />
        </Field>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12.5px] text-steel">
          <span className="text-copper-ink">*</span> Champs obligatoires.
        </p>
        <Button type="submit" size="lg" disabled={submitting} icon={submitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={17} />}>
          {submitting ? "Envoi en cours…" : "Envoyer le message"}
        </Button>
      </div>
    </form>
  );
}
