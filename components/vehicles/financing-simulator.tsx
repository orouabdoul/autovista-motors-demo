"use client";

import { useId, useMemo, useState } from "react";
import { Info } from "lucide-react";
import { computeLoan } from "@/lib/finance";
import { formatNumber, formatPrice } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";

function parseAmount(value: string): number {
  const n = Number(value.replace(/[^\d]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

/**
 * Simulation indicative de financement (prêt amortissable à mensualités
 * constantes). Tous les paramètres sont modifiables, y compris le taux.
 */
export function FinancingSimulator({ price }: { price: number }) {
  const uid = useId();
  const cfg = siteConfig.financing;
  const [amount, setAmount] = useState(price);
  const [down, setDown] = useState(Math.round((price * cfg.defaultDownPaymentRatio) / 100_000) * 100_000);
  const [months, setMonths] = useState<number>(cfg.defaultDuration);
  const [rate, setRate] = useState<number>(cfg.defaultAnnualRate);
  const [rateInput, setRateInput] = useState(String(cfg.defaultAnnualRate).replace(".", ","));

  const downClamped = Math.min(down, amount);
  const result = useMemo(() => computeLoan({ price: amount, downPayment: downClamped, months, annualRate: rate }), [amount, downClamped, months, rate]);
  const downPct = amount > 0 ? Math.round((downClamped / amount) * 100) : 0;
  const downTooHigh = down > amount;

  return (
    <div className="grid gap-8 rounded-lg bg-white p-6 ring-1 ring-graphite/8 md:p-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
      <div className="space-y-6">
        <div>
          <label htmlFor={`${uid}-amount`} className="mb-1.5 block text-[13.5px] font-semibold">
            Montant du véhicule
          </label>
          <div className="relative">
            <input
              id={`${uid}-amount`}
              inputMode="numeric"
              value={formatNumber(amount)}
              onChange={(e) => setAmount(Math.min(parseAmount(e.target.value), 500_000_000))}
              className="field num pr-16"
            />
            <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[13px] text-steel">FCFA</span>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-baseline justify-between">
            <label htmlFor={`${uid}-down`} className="text-[13.5px] font-semibold">
              Apport initial
            </label>
            <span className="num text-[13px] text-steel">{downPct} % du prix</span>
          </div>
          <div className="relative">
            <input
              id={`${uid}-down`}
              inputMode="numeric"
              value={formatNumber(down)}
              onChange={(e) => setDown(parseAmount(e.target.value))}
              className="field num pr-16"
              aria-invalid={downTooHigh || undefined}
              aria-describedby={downTooHigh ? `${uid}-down-err` : undefined}
            />
            <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[13px] text-steel">FCFA</span>
          </div>
          <input
            type="range"
            min={0}
            max={amount}
            step={100_000}
            value={downClamped}
            onChange={(e) => setDown(Number(e.target.value))}
            className="range mt-3"
            aria-label="Ajuster l'apport initial"
          />
          {downTooHigh && (
            <p id={`${uid}-down-err`} className="mt-1.5 text-[13px] text-red-700" role="alert">
              L'apport dépasse le montant du véhicule : le calcul utilise {formatPrice(amount)}.
            </p>
          )}
        </div>

        <fieldset>
          <legend className="mb-2 text-[13.5px] font-semibold">Durée</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {cfg.durations.map((d) => (
              <label
                key={d}
                className={`num flex cursor-pointer items-center justify-center rounded-md border py-2.5 text-[13px] font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-copper ${
                  months === d ? "border-graphite bg-graphite text-ivory" : "border-line hover:border-graphite"
                }`}
              >
                <input type="radio" name={`${uid}-months`} className="sr-only" checked={months === d} onChange={() => setMonths(d)} />
                {d} mois
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor={`${uid}-rate`} className="mb-1.5 block text-[13.5px] font-semibold">
            Taux annuel indicatif
          </label>
          <div className="flex items-center gap-4">
            <div className="relative w-32 shrink-0">
              <input
                id={`${uid}-rate`}
                inputMode="decimal"
                value={rateInput}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^\d,.]/g, "");
                  setRateInput(raw);
                  const n = Number(raw.replace(",", "."));
                  if (Number.isFinite(n)) setRate(Math.min(Math.max(n, cfg.minAnnualRate), cfg.maxAnnualRate));
                }}
                onBlur={() => setRateInput(String(rate).replace(".", ","))}
                className="field num pr-9"
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[13px] text-steel">%</span>
            </div>
            <input
              type="range"
              min={cfg.minAnnualRate}
              max={cfg.maxAnnualRate}
              step={0.1}
              value={rate}
              onChange={(e) => {
                const n = Number(e.target.value);
                setRate(n);
                setRateInput(String(n).replace(".", ","));
              }}
              className="range"
              aria-label="Ajuster le taux annuel"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col rounded-lg bg-graphite p-6 text-ivory md:p-7" aria-live="polite">
        <p className="text-[13.5px] text-mist">Mensualité indicative</p>
        <p className="num mt-1 text-[clamp(2rem,4vw,2.8rem)] leading-none font-bold [font-stretch:115%]">{formatNumber(Math.round(result.monthlyPayment))}</p>
        <p className="mt-1 text-sm text-mist">FCFA par mois, pendant {months} mois</p>

        <dl className="mt-6 divide-y divide-anthracite-line border-y border-anthracite-line text-[14px]">
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-mist">Montant financé</dt>
            <dd className="num font-semibold">{formatPrice(result.financedAmount)}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-mist">Coût des intérêts</dt>
            <dd className="num font-semibold">{formatPrice(Math.round(result.totalInterest))}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-mist">Total remboursé</dt>
            <dd className="num font-semibold">{formatPrice(Math.round(result.totalPaid))}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-mist">Coût total avec apport</dt>
            <dd className="num font-semibold">{formatPrice(Math.round(result.totalCost))}</dd>
          </div>
        </dl>

        <p className="mt-auto flex gap-2 pt-6 text-[12.5px] leading-snug text-mist">
          <Info size={15} className="mt-0.5 shrink-0 text-copper" aria-hidden />
          Simulation informative, calculée sur la base d'un prêt à mensualités constantes, hors assurance et frais de
          dossier. Elle ne constitue pas une offre de crédit ; les conditions réelles dépendent de l'organisme prêteur.
        </p>
      </div>
    </div>
  );
}
