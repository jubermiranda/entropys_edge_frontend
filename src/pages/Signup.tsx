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

  const schema = z
    .object({
      name: z
        .string()
        .min(2, "Nome muito curto")
        .max(50, "Nome muito longo")
        .regex(/^[A-Za-z0-9 .-]+$/, "Use apenas letras, números, ponto ou traço"),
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

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const payload = schema.parse({ name, email, password, passwordConfirmation });
      await signup(name, email, password, passwordConfirmation);
      navigate("/");
    } catch (err) {
      if (err instanceof z.ZodError) {
        const msg = err.errors.map(issue => issue.message).join("; ");
        setError(msg || "Dados inválidos");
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
            onChange={e => setName(e.target.value)}
            required
            autoComplete="name"
          />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <Input
            label="Senha"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
          <Input
            label="Confirmar senha"
            type="password"
            value={passwordConfirmation}
            onChange={e => setPasswordConfirmation(e.target.value)}
            required
            autoComplete="new-password"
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
