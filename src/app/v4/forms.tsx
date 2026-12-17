"use client";
import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contact, newsletter } from "@/lib/forms";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { ArrowRight } from "lucide-react";
type Fields = z.infer<typeof contact>;
const fields = [
  ["name", "Prénom et nom", "name"],
  ["organisation", "Entreprise / Organisation", "organization"],
  ["email", "E-mail", "email"],
  ["phone", "Téléphone", "tel"],
  ["subject", "Objet de votre demande", ""],
  ["message", "Votre message", ""],
] as const;
export function InquiryForm({
  short = false,
  configured,
}: {
  short?: boolean;
  configured: boolean;
}) {
  const type = short ? "newsletter" : "contact";
  const [status, setStatus] = useState("");
  const inFlight = useRef(false);
  const activeSchema = short
    ? newsletter.extend({
        name: z.string(),
        organisation: z.string(),
        phone: z.string(),
        subject: z.string(),
        message: z.string(),
      })
    : contact;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Fields>({
    defaultValues: {
      name: "",
      organisation: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    },
    resolver: zodResolver(activeSchema),
  });
  async function submit(data: Partial<Fields>) {
    if (inFlight.current) return;
    inFlight.current = true;
    setStatus("");
    try {
      const r = await fetch("/api/" + type, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await r.json();
      setStatus(result.message);
      if (r.ok) reset();
    } catch {
      setStatus("Connexion impossible. Veuillez réessayer.");
    } finally {
      inFlight.current = false;
    }
  }
  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(submit)(event)}
      className={short ? "newsletter" : "contact-card"}
    >
      {!short && <h3>Formulaire de contact</h3>}
      <div className="fields">
        {fields
          .filter(([key]) => !short || key === "email")
          .map(([key, label, auto]) => {
            const id = type + "-" + key;
            const required = !["organisation", "phone"].includes(key);
            const props = {
              id, placeholder: label + (required ? "*" : ""),
              autoComplete: auto || undefined,
              "aria-required": required,
              "aria-invalid": !!errors[key],
              "aria-describedby": errors[key] ? id + "-error" : undefined,
              ...register(key),
            };
            return (
              <div
                key={key}
                className={key === "message" || key === "subject" ? "wide" : ""}
              >
                <label htmlFor={id}>
                  {label}
                  {required ? " *" : ""}
                </label>
                {key === "message" ? (
                  <textarea rows={4} {...props} />
                ) : (
                  <Input
                    type={
                      key === "email"
                        ? "email"
                        : key === "phone"
                          ? "tel"
                          : "text"
                    }
                    {...props}
                  />
                )}{" "}
                {errors[key] && (
                  <small id={id + "-error"} role="alert">
                    {errors[key]?.message}
                  </small>
                )}
              </div>
            );
          })}
      </div>
      {!configured && (
        <p className="notice">
          {short
            ? "Les inscriptions à la newsletter ne sont pas encore ouvertes."
            : "L’envoi de demandes en ligne est actuellement indisponible."}
        </p>
      )}
      <button className="cta" disabled={!configured || isSubmitting}>
        {isSubmitting
          ? "Envoi en cours…"
          : short
            ? "S’inscrire"
            : "Envoyer ma demande"}{" "}
        <ArrowRight size={16} />
      </button>
      <p role="status" className="status">
        {status}
      </p>
    </form>
  );
}

