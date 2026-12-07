"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CalendarCheck, Loader2, RotateCcw } from "lucide-react";
import { Field, describedBy } from "@/components/forms/field";
import { Button, ExternalButtonLink } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { addDaysISO, todayISO, validateTestDrive, type FieldErrors, type TestDrivePayload } from "@/lib/validation";
import { submitForm } from "@/lib/submit";
import { testDriveWhatsappMessage, whatsappLink } from "@/lib/whatsapp";
import { siteConfig } from "@/lib/site-config";

export interface VehicleOption {
  slug: string;
  label: string;
}

const noopSubscribe = () => () => {};

const EMPTY: TestDrivePayload = { name: "", phone: "", email: "", vehicle: "", date: "", message: "" };

function formatDateFr(iso: string) {
  if (!iso) return "";
  return new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function TestDriveForm({
  vehicles,
  defaultVehicle = "",
  tone = "light",
  onDone,
}: {
  vehicles: VehicleOption[];
  defaultVehicle?: string;
  tone?: "light" | "card";
  onDone?: () => void;
}) {
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const [values, setValues] = useState<TestDrivePayload>({ ...EMPTY, vehicle: defaultVehicle });
  const [errors, setErrors] = useState<FieldErrors<keyof TestDrivePayload>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverMessage, setServerMessage] = useState("");
  const [reference, setReference] = useState("");
  // Bornes de date calculées dans le navigateur (fuseau horaire du visiteur)
  const today = useSyncExternalStore(noopSubscribe, () => todayISO(), () => null);
  const range = today ? { min: addDaysISO(today, 1), max: addDaysISO(today, 90) } : null;

  const [lastDefault, setLastDefault] = useState(defaultVehicle);
  if (defaultVehicle !== lastDefault) {
    setLastDefault(defaultVehicle);
    setValues((v) => ({ ...v, vehicle: defaultVehicle }));
  }

  const set = (k: keyof TestDrivePayload) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setValues((v) => ({ ...v, [k]: value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const slugs = vehicles.map((v) => v.slug);
    const { errors: errs } = validateTestDrive(values as unknown as Record<string, unknown>, slugs);
    if (Object.keys(errs).length) {
      setErrors(errs);
      setStatus("idle");
      const first = Object.keys(errs)[0];
      document.getElementById(id(first))?.focus();
      return;
    }
    setStatus("submitting");
    setServerMessage("");
    const res = await submitForm("/api/essai", { ...values });
    if (res.ok) {
      setReference(res.reference);
      setStatus("success");
    } else {
      if (res.errors) setErrors(res.errors as FieldErrors<keyof TestDrivePayload>);
      setServerMessage(res.message);
      setStatus("error");
    }
  }

  const vehicleLabel = vehicles.find((v) => v.slug === values.vehicle)?.label ?? "";

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-lg bg-white p-6 ring-1 ring-graphite/10 md:p-8"
        role="status"
        aria-live="polite"
      >
        <span className="grid h-12 w-12 place-items-center rounded-full bg-copper text-graphite">
          <CalendarCheck size={22} aria-hidden />
        </span>
        <h3 className="mt-5 text-2xl font-semibold [font-stretch:112%]">Demande d'essai envoyée</h3>
        <p className="mt-2 text-[15px] text-steel">
          Un conseiller vous rappelle pour confirmer le créneau. Conservez votre numéro de dossier.
        </p>
        <dl className="mt-6 divide-y divide-line border-y border-line text-[14.5px]">
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-steel">Dossier</dt>
            <dd className="num font-semibold">{reference}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-steel">Véhicule</dt>
            <dd className="text-right font-semibold">{vehicleLabel}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-steel">Date souhaitée</dt>
            <dd className="text-right font-semibold first-letter:uppercase">{formatDateFr(values.date)}</dd>
          </div>
        </dl>
        {siteConfig.demoMode && (
          <p className="mt-4 text-[12.5px] text-steel">
            Démonstration : la demande est validée et enregistrée par le serveur du site, mais aucun message n'est transmis
            à une équipe réelle.
          </p>
        )}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ExternalButtonLink
            href={whatsappLink(testDriveWhatsappMessage({ name: values.name, vehicleLabel, date: formatDateFr(values.date), reference }))}
            target="_blank"
            rel="noopener noreferrer"
            variant="whatsapp"
            icon={<WhatsAppIcon className="h-[18px] w-[18px]" />}
          >
            Confirmer aussi sur WhatsApp
          </ExternalButtonLink>
          <Button
            variant="outline-dark"
            icon={<RotateCcw size={16} />}
            onClick={() => {
              setValues({ ...EMPTY, vehicle: defaultVehicle });
              setStatus("idle");
              setReference("");
              onDone?.();
            }}
          >
            {onDone ? "Fermer" : "Nouvelle demande"}
          </Button>
        </div>
      </motion.div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-busy={submitting}
      className={tone === "card" ? "rounded-lg bg-white p-6 ring-1 ring-graphite/10 md:p-8" : ""}
    >
      <AnimatePresence>
        {status === "error" && serverMessage && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-5 overflow-hidden"
          >
            <p role="alert" className="flex gap-2.5 rounded-md border border-red-700/30 bg-red-50 px-4 py-3 text-[14px] text-red-800">
              <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
              {serverMessage}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={id("name")} label="Nom complet" required error={errors.name} className="sm:col-span-2">
          <input id={id("name")} name="name" autoComplete="name" value={values.name} onChange={set("name")} className="field" {...describedBy(id("name"), errors.name)} />
        </Field>
        <Field id={id("phone")} label="Téléphone" required error={errors.phone}>
          <input
            id={id("phone")}
            name="phone"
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
        <Field id={id("email")} label="E-mail" required error={errors.email}>
          <input
            id={id("email")}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={set("email")}
            className="field"
            {...describedBy(id("email"), errors.email)}
          />
        </Field>
        <Field id={id("vehicle")} label="Véhicule concerné" required error={errors.vehicle} className="sm:col-span-2">
          <select id={id("vehicle")} name="vehicle" value={values.vehicle} onChange={set("vehicle")} className="field select-chevron" {...describedBy(id("vehicle"), errors.vehicle)}>
            <option value="">Choisir un véhicule</option>
            {vehicles.map((v) => (
              <option key={v.slug} value={v.slug}>
                {v.label}
              </option>
            ))}
          </select>
        </Field>
        <Field
          id={id("date")}
          label="Date souhaitée"
          required
          error={errors.date}
          hint="Du lundi au samedi, à partir de demain."
          className="sm:col-span-2"
        >
          <input
            id={id("date")}
            name="date"
            type="date"
            min={range?.min}
            max={range?.max}
            value={values.date}
            onChange={set("date")}
            className="field num"
            {...describedBy(id("date"), errors.date, "Du lundi au samedi, à partir de demain.")}
          />
        </Field>
        <Field id={id("message")} label="Message" error={errors.message} className="sm:col-span-2">
          <textarea
            id={id("message")}
            name="message"
            rows={3}
            value={values.message}
            onChange={set("message")}
            placeholder="Créneau préféré, questions sur le véhicule, reprise éventuelle…"
            className="field resize-y"
          />
        </Field>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12.5px] text-steel">
          <span className="text-copper-ink">*</span> Champs obligatoires. Vos coordonnées servent uniquement à organiser l'essai.
        </p>
        <Button type="submit" size="lg" disabled={submitting} icon={submitting ? <Loader2 size={18} className="animate-spin" /> : <CalendarCheck size={18} />}>
          {submitting ? "Envoi en cours…" : "Demander un essai"}
        </Button>
      </div>
    </form>
  );
}
