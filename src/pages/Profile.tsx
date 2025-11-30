import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Panel } from "../components/ui/Panel";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import "./home/Home.css";

export function ProfilePage() {
  const { user, logout } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // TODO: wire updateProfile when backend supports it
  const handleSave = () => {
    setMessage("Em breve: atualização de perfil");
    setDirty(false);
  };

  const handleChangeName = (value: string) => {
    setName(value);
    setDirty(true);
  };

  const handleChangeEmail = (value: string) => {
    setEmail(value);
    setDirty(true);
  };

  return (
    <div className="home-shell">
      <div className="neon-frame">
        <div className="neon-frame-inner">
          <div className="neon-frame-content">
            <Panel eyebrow="Perfil" title="Meus dados">
              <div className="stack">
                <Input label="Nome" value={name} onChange={e => handleChangeName(e.target.value)} />
                <Input label="Email" type="email" value={email} onChange={e => handleChangeEmail(e.target.value)} />
                {message && <div className="success-banner">{message}</div>}
                <div className="button-row" style={{ justifyContent: "flex-start", gap: 12 }}>
                  {dirty && (
                    <Button type="button" onClick={handleSave}>
                      Salvar
                    </Button>
                  )}
                </div>
                <div className="button-row" style={{ justifyContent: "flex-start" }}>
                  <Button type="button" variant="ghost" onClick={logout}>
                    Sair
                  </Button>
                </div>
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
