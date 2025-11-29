import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Panel } from "../components/ui/Panel";
import { AuthShell } from "../components/layouts/AuthShell";

export function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await signup(name, email, password, passwordConfirmation);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao registrar");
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
