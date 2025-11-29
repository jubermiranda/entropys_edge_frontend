import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate, type Location } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Panel } from "../components/ui/Panel";
import { AuthShell } from "../components/layouts/AuthShell";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: Location })?.from?.pathname || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao entrar");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell title="Entrar">
      <Panel eyebrow="Lambda Horizon">
        <p className="muted small">Acesse o protocolo SCIFI Graph.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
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
            autoComplete="current-password"
          />
          {error && <div className="error-banner">{error}</div>}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Sincronizando..." : "Entrar"}
          </Button>
        </form>
        <p className="muted small" style={{ marginTop: 10 }}>
          Precisa de acesso? <Link to="/signup">Registrar</Link>
        </p>
      </Panel>
    </AuthShell>
  );
}
