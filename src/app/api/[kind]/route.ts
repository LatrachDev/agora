import { contact, newsletter } from "@/lib/forms";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ kind: string }> },
) {
  const { kind } = await params;
  if (kind !== "contact" && kind !== "newsletter")
    return Response.json({}, { status: 404 });
  const schema = kind === "contact" ? contact : newsletter;
  const result = schema.safeParse(await request.json().catch(() => null));
  if (!result.success)
    return Response.json(
      { message: "Vérifiez les champs du formulaire." },
      { status: 400 },
    );
  const url =
    kind === "contact"
      ? process.env.CONTACT_WEBHOOK_URL
      : process.env.NEWSLETTER_WEBHOOK_URL;
  if (!url)
    return Response.json(
      { message: "Ce service est momentanément indisponible." },
      { status: 503 },
    );
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.FORM_WEBHOOK_TOKEN
          ? { Authorization: "Bearer " + process.env.FORM_WEBHOOK_TOKEN }
          : {}),
      },
      body: JSON.stringify(result.data),
      signal: AbortSignal.timeout(10000),
      redirect: "error",
    });
    if (!response.ok) throw Error();
    return Response.json({
      message:
        kind === "contact"
          ? "Votre demande a été transmise."
          : "Votre demande d’inscription a été transmise.",
    });
  } catch {
    return Response.json(
      { message: "L’envoi a échoué. Veuillez réessayer plus tard." },
      { status: 502 },
    );
  }
}
