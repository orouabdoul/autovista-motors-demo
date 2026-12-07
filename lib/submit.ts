export type SubmitResult =
  | { ok: true; reference: string }
  | { ok: false; errors?: Record<string, string>; message: string };

/**
 * Envoie un formulaire au Route Handler correspondant.
 * Distingue les erreurs de validation (400) des erreurs réseau ou serveur.
 */
export async function submitForm(endpoint: string, payload: Record<string, unknown>): Promise<SubmitResult> {
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.ok) return { ok: true, reference: data.reference };
    if (res.status === 400 && data?.errors) {
      return { ok: false, errors: data.errors, message: "Certains champs sont à corriger." };
    }
    return {
      ok: false,
      message: "Le serveur n'a pas pu enregistrer votre demande. Réessayez dans un instant ou contactez-nous par téléphone.",
    };
  } catch {
    return {
      ok: false,
      message: "Connexion impossible. Vérifiez votre accès à internet puis renvoyez le formulaire : vos informations sont conservées.",
    };
  }
}
