/* eslint-disable @typescript-eslint/no-explicit-any */
import ForceGraph3D from "react-force-graph-3d";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass";
import "./InspectGraph.css";
import { fetchInventoryItem } from "../../../../api/lab";
import { useGameSession } from "../../../../context/GameSessionContext";

type NodeType = "START" | "FUEL" | "WASTE" | "TRANSIENT";

interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  color: string;
  val: number;
}

function formatLabel(idx: number, fuelSet: Set<number>, wasteSet: Set<number>) {
  if (idx === 0) return "Inicial";
  if (fuelSet.has(idx)) return `FUEL_${idx}`;
  if (wasteSet.has(idx)) return `WASTE_${idx}`;
  return `S${idx}`;
}

interface GraphLink {
  source: string;
  target: string;
  probability: number;
}

interface InspectGraphProps {
  sampleId: string;
  onClose: () => void;
}

interface OreInspectData {
  status?: string;
  matrix?: { matrix?: number[][]; metadata?: any };
  probabilityMatrix?: any;
}

function hashSeed(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0; // force 32bit
  }
  return Math.abs(hash) || 1;
}

function createRng(seedValue: string) {
  let seed = hashSeed(seedValue);
  return () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return Math.abs(seed % 10000) / 10000;
  };
}

export function InspectGraph({ sampleId, onClose }: InspectGraphProps) {
  type GraphNodeObject = GraphNode & { x?: number; y?: number; z?: number };
  type GraphLinkObject = GraphLink;

  const { state } = useGameSession();
  const fgRef = useRef<any>(null);
  const graphContainerRef = useRef<HTMLDivElement | null>(null);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [oreData, setOreData] = useState<OreInspectData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"absorption" | "probabilities" | "transitions">("absorption");

  useEffect(() => {
    const load = async () => {
      if (!state.gameId) return;
      setLoading(true);
      setError(null);
      try {
        const response = await fetchInventoryItem(state.gameId, sampleId);
        setOreData({
          status: response.ore.status,
          matrix: response.ore.matrix as any,
          probabilityMatrix: response.ore.probability_matrix,
        });
      } catch (err) {
        console.error(err);
        setError("Falha ao carregar dados do minério.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [sampleId, state.gameId]);

  const graphData: any = useMemo(() => {
    const matrix = oreData?.matrix?.matrix as number[][] | undefined;
    const meta = oreData?.matrix?.metadata as any;
    const generated = !matrix || matrix.length === 0;

    const resolvedMatrix = generated
      ? (() => {
          const rng = createRng(sampleId);
          const size = 6;
          return Array.from({ length: size }, (_, i) => {
            if (i === size - 1) {
              return Array.from({ length: size }, (__, j) => (i === j ? 1 : 0));
            }
            const row = Array(size).fill(0);
            const targets = [ ...Array(size).keys() ].filter(j => j !== i);
            let remaining = 1;
            for (let k = 0; k < 3; k++) {
              const target = targets[Math.floor(rng() * targets.length)];
              const amount = k === 2 ? remaining : Number((rng() * remaining * 0.8).toFixed(2));
              row[target] += amount;
              remaining -= amount;
            }
            if (remaining > 0.001) row[targets[0]] += remaining;
            return row;
          });
        })()
      : matrix;

    const nodes: GraphNodeObject[] = [];
    const links: GraphLinkObject[] = [];

    const structure = (meta && meta["structure"]) || {};
    const fuelSet = new Set<number>((structure["fuel"] || structure["fuel_states"] || []) as number[]);
    const wasteSet = new Set<number>((structure["waste"] || structure["waste_states"] || []) as number[]);

    resolvedMatrix.forEach((row, i) => {
      const rowSum = row.reduce((sum, v) => sum + v, 0);
      const isAbsorbing = row[i] === 1 || row.every((val, idx) => (idx === i ? val === 1 : val === 0));
      let type: NodeType = "TRANSIENT";
      let label = `STATE_${i}`;
      let color = "#c084fc";
      let val = 5;
      if (i === 0) {
        type = "START";
        label = "INITIAL";
        color = "#22d3ee";
        val = 12;
      } else if (fuelSet.has(i)) {
        type = "FUEL";
        label = `FUEL_${i}`;
        color = "#34d399";
        val = 9;
      } else if (wasteSet.has(i) || isAbsorbing) {
        type = "WASTE";
        label = `WASTE_${i}`;
        color = "#f87171";
        val = 10;
      }

      nodes.push({ id: i.toString(), label, type, color, val });
      row.forEach((weight, j) => {
        if (weight > 0 && i !== j) {
          const probability = rowSum > 0 ? weight / rowSum : weight;
          links.push({ source: i.toString(), target: j.toString(), probability });
        }
      });
    });

    return { nodes, links, matrix: resolvedMatrix };
  }, [oreData, sampleId]);

  useEffect(() => {
    const measure = () => {
      if (!graphContainerRef.current) return;
      const rect = graphContainerRef.current.getBoundingClientRect();
      setDims({ w: rect.width, h: rect.height });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    const ref = fgRef.current;
    if (ref) {
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.8,
        0.2,
        0.3,
      );
      ref.postProcessingComposer?.().addPass?.(bloomPass);

      const chargeForce = ref.d3Force?.("charge");
      if (chargeForce) {
        chargeForce.strength(-180);
      }
      const linkForce = ref.d3Force?.("link");
      if (linkForce) {
        linkForce.distance(() => 140);
        linkForce.strength(0.3);
      }
    }
  }, []);

  const getGeometry = (type: NodeType) => {
    switch (type) {
      case "START":
        return new THREE.IcosahedronGeometry(6);
      case "FUEL":
        return new THREE.BoxGeometry(6, 6, 6);
      case "WASTE":
        return new THREE.TetrahedronGeometry(7);
      default:
        return new THREE.SphereGeometry(4);
    }
  };

  const structure = (oreData?.matrix?.metadata || {})["structure"] || {};
  const probabilityMatrix = oreData?.probabilityMatrix as number[][] | undefined;
  const fuelCount = Array.isArray(structure.fuel) ? structure.fuel.length : 0;
  const wasteCount = Array.isArray(structure.waste) ? structure.waste.length : 0;
  const totalStates = oreData?.matrix?.metadata?.total_states || oreData?.matrix?.matrix?.length || graphData.nodes?.length || 0;
  const transientCount = Math.max(totalStates - fuelCount - wasteCount - 1, 0);

  const fuelSet = new Set<number>((structure["fuel"] || structure["fuel_states"] || []) as number[]);
  const wasteSet = new Set<number>((structure["waste"] || structure["waste_states"] || []) as number[]);

  const absorbingOrder = [ ...(structure.fuel || []), ...(structure.waste || []) ] as number[];
  const transientOrder = [ 0, ...((structure.transients || []) as number[]) ].filter((v, idx, arr) => arr.indexOf(v) === idx);

  const normalizedTransitions = useMemo(() => {
    const matrix = graphData.matrix as number[][] | undefined;
    if (!matrix) return [];
    return matrix.map(row => {
      const sum = row.reduce((acc, v) => acc + v, 0);
      if (sum <= 0) return row;
      return row.map(v => Number((v / sum).toFixed(3)));
    });
  }, [graphData.matrix]);

  const startAbsorption = useMemo(() => {
    if (!probabilityMatrix || probabilityMatrix.length === 0 || absorbingOrder.length === 0) return null;
    const startRowIdx = Math.max(transientOrder.findIndex(idx => idx === 0), 0);
    const row = probabilityMatrix[startRowIdx] || probabilityMatrix[0];
    if (!row) return null;
    return absorbingOrder.map((absIdx, cIdx) => ({
      label: formatLabel(absIdx, fuelSet, wasteSet),
      value: Number((row[cIdx] ?? 0).toFixed(3)),
    }));
  }, [probabilityMatrix, absorbingOrder, fuelSet, wasteSet, transientOrder]);

  return (
    <div className="inspect-wrapper">
      <div className="inspect-panel">
        <div className="inspect-graph">
          {loading && <div className="inspect-overlay">Carregando dados do minério...</div>}
          {error && <div className="inspect-overlay error">{error}</div>}
          <div className="inspect-floating-close">
            <button className="inspect-close" onClick={onClose} aria-label="Fechar visualização">×</button>
          </div>
          <div className="meta-float">
            <div className="meta-card">
              <div className="meta-label">Status</div>
              <div className="meta-value">{oreData?.status || "desconhecido"}</div>
              <div className="meta-sub">Ore: {sampleId}</div>
            </div>
            <div className="meta-card legend-card">
              <div className="meta-label">Representação</div>
              <div className="legend-line start">◆ Inicial</div>
              <div className="legend-line fuel">■ Estável ({fuelCount})</div>
              <div className="legend-line waste">▲ Radioativo ({wasteCount})</div>
              <div className="legend-line transient">● Transitório ({transientCount})</div>
            </div>
            <div className="meta-card wide tabs-card">
              <div className="meta-tabs">
                <button
                  type="button"
                  className={activeTab === "absorption" ? "active" : ""}
                  onClick={() => setActiveTab("absorption")}
                >
                  Absorção
                </button>
                <button
                  type="button"
                  className={activeTab === "transitions" ? "active" : ""}
                  onClick={() => setActiveTab("transitions")}
                >
                  Transições
                </button>
              </div>
              {activeTab === "absorption" && (
                probabilityMatrix && absorbingOrder.length > 0 ? (
                  <>
                    {startAbsorption && (
                      <div className="abs-summary" style={{ marginBottom: 8 }}>
                        <div className="meta-sub">Prob. de absorção a partir do estado inicial</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {startAbsorption.map(entry => (
                            <span
                              key={entry.label}
                              style={{
                                padding: "4px 8px",
                                borderRadius: 8,
                                border: "1px solid rgba(148, 163, 184, 0.4)",
                                background: "rgba(15, 23, 42, 0.6)",
                                color: "#E2E8F0",
                                fontSize: "0.85rem",
                              }}
                            >
                              {entry.label}: {(entry.value * 100).toFixed(1)}%
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <table className="meta-table">
                      <thead>
                        <tr>
                          <th>Transiente</th>
                          {absorbingOrder.map(idx => (
                            <th key={idx}>{formatLabel(idx, fuelSet, wasteSet)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {probabilityMatrix.map((row, rIdx) => {
                          const transientIdx = transientOrder[rIdx] ?? rIdx;
                          return (
                            <tr key={rIdx}>
                              <td>{formatLabel(transientIdx, fuelSet, wasteSet)}</td>
                              {absorbingOrder.map((absIdx, cIdx) => (
                                <td key={`${rIdx}-${absIdx}`}>{(row[cIdx] ?? 0).toFixed(3)}</td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </>
                ) : (
                  <div className="meta-sub">Execute analyze para gerar a matriz.</div>
                )
              )}
              {activeTab === "transitions" && (
                <div className="matrix-scroll">
                  <table className="meta-table">
                    <thead>
                      <tr>
                        <th>De/Para</th>
                        {normalizedTransitions[0]?.map((_, idx) => (
                          <th key={`h-${idx}`}>{formatLabel(idx, fuelSet, wasteSet)}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {normalizedTransitions.map((row, rIdx) => (
                        <tr key={`r-${rIdx}`}>
                          <td>{formatLabel(rIdx, fuelSet, wasteSet)}</td>
                          {row.map((val, cIdx) => (
                            <td key={`c-${rIdx}-${cIdx}`}>{val.toFixed(2)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
          <div className="graph-shell" ref={graphContainerRef}>
          <ForceGraph3D
            ref={fgRef}
            graphData={graphData}
            backgroundColor="#050910"
            showNavInfo={false}
            width={dims.w || undefined}
            height={dims.h || undefined}
            cooldownTicks={180}
            nodeLabel="label"
            nodeColor="color"
            nodeVal="val"
            nodeThreeObject={(node: GraphNodeObject) => {
              const geometry = getGeometry(node.type);
              const material = new THREE.MeshStandardMaterial({
                color: node.color,
                emissive: "#0c1224",
                emissiveIntensity: 0.95,
                roughness: 0.25,
                metalness: 0.75,
              });
              return new THREE.Mesh(geometry, material);
            }}
            linkWidth={(link: GraphLink) => Math.max(0.6, link.probability * 2.5)}
            linkColor={() => "rgba(100, 200, 255, 0.2)"}
            linkDirectionalParticles={(link: GraphLink) => Math.max(1, Math.ceil(link.probability * 2))}
            linkDirectionalParticleSpeed={0.003}
            linkDirectionalParticleWidth={1.5}
            enableNodeDrag={false}
            onNodeClick={(node: GraphNodeObject & { x: number; y: number; z: number }) => {
              const distance = 40;
              const distRatio = 1 + distance / Math.hypot(node.x, node.y, node.z);
              fgRef.current?.cameraPosition(
                { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio },
                node,
                2000,
              );
            }}
          />
          </div>
        </div>
      </div>
    </div>
  );
}
