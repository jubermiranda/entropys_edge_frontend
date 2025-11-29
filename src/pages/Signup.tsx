import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Panel } from "../components/ui/Panel";
import { AuthShell } from "../components/layouts/AuthShell";
import { z } from "zod";

export function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const schema = z
    .object({
      name: z
        .string()
        .min(2, "Nome muito curto")
        .max(50, "Nome muito longo")
        .regex(/^[A-Za-z][A-Za-z0-9.-]*$/, "Comece com letra e use apenas letras, números, ponto ou traço (sem espaços)"),
      email: z.string().email("Email inválido"),
      password: z
        .string()
        .min(8, "A senha deve ter pelo menos 8 caracteres")
        .regex(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])/, "Senha fraca: use maiúscula, minúscula, número e símbolo"),
      passwordConfirmation: z.string(),
    })
    .refine(({ password, passwordConfirmation }) => password === passwordConfirmation, {
      message: "As senhas não conferem",
      path: [ "passwordConfirmation" ],
    });

  function validateFields(values: { name: string; email: string; password: string; passwordConfirmation: string }) {
    const result = schema.safeParse(values);
    const grouped: Record<string, string> = {};
    if (!result.success) {
      result.error.issues.forEach(issue => {
        const key = issue.path[0]?.toString() || "form";
        if (!grouped[key]) grouped[key] = issue.message;
      });
    }
    setFieldErrors(grouped);
    return result.success;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setFieldErrors({});
    try {
      const ok = validateFields({ name, email, password, passwordConfirmation });
      if (!ok) {
        setError("Dados inválidos");
        return;
      }

      await signup(name, email, password, passwordConfirmation);
      navigate("/");
    } catch (err) {
      if (err instanceof z.ZodError) {
        validateFields({ name, email, password, passwordConfirmation });
        setError("Dados inválidos");
      } else {
        setError(err instanceof Error ? err.message : "Erro ao registrar");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell title="Registrar">
      <Panel eyebrow="Lambda Horizon">
        <p className="muted small">Crie acesso ao protocolo SCIFI Graph.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <Input
            label="Nome"
            value={name}
            onChange={e => {
              const value = e.target.value;
              setName(value);
              validateFields({ name: value, email, password, passwordConfirmation });
            }}
            required
            autoComplete="name"
            error={fieldErrors.name}
          />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={e => {
              const value = e.target.value;
              setEmail(value);
              validateFields({ name, email: value, password, passwordConfirmation });
            }}
            required
            autoComplete="email"
            error={fieldErrors.email}
          />
          <Input
            label="Senha"
            type="password"
            value={password}
            onChange={e => {
              const value = e.target.value;
              setPassword(value);
              validateFields({ name, email, password: value, passwordConfirmation });
            }}
            required
            autoComplete="new-password"
            error={fieldErrors.password}
          />
          <Input
            label="Confirmar senha"
            type="password"
            value={passwordConfirmation}
            onChange={e => {
              const value = e.target.value;
              setPasswordConfirmation(value);
              validateFields({ name, email, password, passwordConfirmation: value });
            }}
            required
            autoComplete="new-password"
            error={fieldErrors.passwordConfirmation}
          />
          {error && <div className="error-banner">{error}</div>}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Criando acesso..." : "Registrar"}
          </Button>
        </form>
        <p className="muted small" style={{ marginTop: 10 }}>
          Já possui conta? <Link to="/login">Entrar</Link>
        </p>
      </Panel>
    </AuthShell>
  );
}
