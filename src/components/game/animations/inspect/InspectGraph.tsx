import ForceGraph3D from "react-force-graph-3d";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass";
import "./InspectGraph.css";

type NodeType = "START" | "FUEL" | "WASTE" | "TRANSIENT";

interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  color: string;
  val: number;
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

export function InspectGraph({ sampleId, onClose }: InspectGraphProps) {
  const fgRef = useRef<any>(null);
  const graphContainerRef = useRef<HTMLDivElement | null>(null);
  const [dims, setDims] = useState({ w: 0, h: 0 });

  const graphData = useMemo(() => {
    const size = 6;
    const matrix = Array.from({ length: size }, (_, i) => {
      if (i === size - 1) {
        return Array.from({ length: size }, (__, j) => (i === j ? 1 : 0));
      }
      const row = Array(size).fill(0);
      const targets = [ ...Array(size).keys() ].filter(j => j !== i);
      let remaining = 1;
      for (let k = 0; k < 3; k++) {
        const target = targets[Math.floor(Math.random() * targets.length)];
        const amount = k === 2 ? remaining : Number((Math.random() * remaining * 0.8).toFixed(2));
        row[target] += amount;
        remaining -= amount;
      }
      if (remaining > 0.001) {
        row[targets[0]] += remaining;
      }
      return row;
    });

    const nodes: GraphNode[] = [];
    const links: GraphLink[] = [];
    matrix.forEach((row, i) => {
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
      } else if (isAbsorbing) {
        if (i === matrix.length - 1) {
          type = "WASTE";
          label = "WASTE";
          color = "#f87171";
          val = 10;
        } else {
          type = "FUEL";
          label = `FUEL_${i}`;
          color = "#34d399";
          val = 9;
        }
      }
      nodes.push({ id: i.toString(), label, type, color, val });
      row.forEach((prob, j) => {
        if (prob > 0 && i !== j) {
          links.push({ source: i.toString(), target: j.toString(), probability: prob });
        }
      });
    });

    return { nodes, links };
  }, [sampleId]);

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
    if (fgRef.current) {
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.8,
        0.2,
        0.3,
      );
      fgRef.current.postProcessingComposer().addPass(bloomPass);

      const chargeForce = fgRef.current.d3Force("charge");
      if (chargeForce) {
        chargeForce.strength(-180);
      }
      const linkForce = fgRef.current.d3Force("link");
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

  return (
    <div className="inspect-wrapper">
      <div className="inspect-panel">
        <div className="inspect-header">
          <div>
            <p className="eyebrow">INSPECT</p>
            <h3>{sampleId}</h3>
            <p className="muted small">Visualizador de cadeia de estados</p>
          </div>
          <button className="inspect-close" onClick={onClose}>Fechar</button>
        </div>
        <div className="inspect-legend">
          <span className="legend start">Inicial (icosaedro)</span>
          <span className="legend fuel">Estável (cubo)</span>
          <span className="legend waste">Radioativo (tetraedro)</span>
          <span className="legend transient">Transitório (esfera)</span>
        </div>
        <div className="inspect-graph">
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
            nodeThreeObject={(node: any) => {
              const geometry = getGeometry(node.type as NodeType);
              const material = new THREE.MeshStandardMaterial({
                color: node.color,
                emissive: "#0c1224",
                emissiveIntensity: 0.95,
                roughness: 0.25,
                metalness: 0.75,
              });
              return new THREE.Mesh(geometry, material);
            }}
            linkWidth={(link: any) => Math.max(0.6, link.probability * 2.5)}
            linkColor={() => "rgba(100, 200, 255, 0.2)"}
            linkDirectionalParticles={(link: any) => Math.max(1, Math.ceil(link.probability * 2))}
            linkDirectionalParticleSpeed={0.003}
            linkDirectionalParticleWidth={1.5}
            enableNodeDrag={false}
            onNodeClick={(node: any) => {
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
