import { useState } from "react";
import "./BridgeView.css";
import bridgeImage from "../../../assets/bridgeView.png";
import captainAlyia from "../../../assets/alyia.png";

export function BridgeView() {
  const [lineIndex, setLineIndex] = useState(0);

  const dialogue = [
    "Que bom que chegou, Operador. Sou a Capitã Alyia. Precisamos de você na ponte agora.",
    "Estamos no fio do combustível e uma tempestade hostil está vindo. Se não sairmos logo, ficaremos presos neste setor.",
    "O reator é exigente: só aceita minério processado e autorizado. Qualquer carga bruta pode causar overload imediato.",
    "Desça à superfície e alinhe-se com a equipe de exploração. Eles têm um lote experimental que precisamos analisar.",
    "Depois leve ao laboratório para validar. Só então, de volta à ponte, autorize o combustível — ou o reator vai rejeitar.",
  ];

  const hasDialogue = lineIndex < dialogue.length;

  const advance = () => {
    setLineIndex(prev => prev + 1);
  };

  return (
    <div className="bridge-view" style={{ backgroundImage: `url(${bridgeImage})` }}>
      <img src={captainAlyia} alt="Capitã Alyia" className="bridge-alyia" />
      {hasDialogue && (
        <button type="button" className="bridge-dialogue" onClick={advance}>
          <div className="dialogue-meta">Alyia • Comando</div>
          <p className="dialogue-line">{dialogue[lineIndex]}</p>
          <div className="dialogue-next">Clique para continuar ▸</div>
        </button>
      )}
    </div>
  );
}
