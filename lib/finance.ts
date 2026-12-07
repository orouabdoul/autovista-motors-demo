export interface LoanInput {
  /** Prix du véhicule en FCFA */
  price: number;
  /** Apport initial en FCFA */
  downPayment: number;
  /** Durée en mois */
  months: number;
  /** Taux annuel nominal en pourcentage (ex. 9.5) */
  annualRate: number;
}

export interface LoanResult {
  financedAmount: number;
  monthlyPayment: number;
  totalPaid: number;
  totalInterest: number;
  totalCost: number;
}

/**
 * Mensualité d'un prêt amortissable à échéances constantes :
 *
 *   M = C × r / (1 − (1 + r)^−n)
 *
 * C : capital emprunté, r : taux mensuel (taux annuel / 12), n : nombre de mois.
 * Si le taux est nul, la mensualité vaut simplement C / n.
 *
 * Simulation indicative : hors assurance, frais de dossier et garanties.
 */
export function computeLoan({ price, downPayment, months, annualRate }: LoanInput): LoanResult {
  const safePrice = Math.max(0, price || 0);
  const safeDown = Math.min(Math.max(0, downPayment || 0), safePrice);
  const n = Math.max(1, Math.round(months || 1));
  const capital = safePrice - safeDown;
  const r = Math.max(0, annualRate || 0) / 100 / 12;

  const monthly = capital === 0 ? 0 : r === 0 ? capital / n : (capital * r) / (1 - Math.pow(1 + r, -n));
  const totalPaid = monthly * n;
  const totalInterest = totalPaid - capital;

  return {
    financedAmount: capital,
    monthlyPayment: monthly,
    totalPaid,
    totalInterest,
    totalCost: safeDown + totalPaid,
  };
}
