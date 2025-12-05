import { useEffect, useMemo, useState } from "react";
import "./BootSequence.css";

interface BootSequenceProps {
  onComplete?: () => void;
}

// Script fornecido com fases; usamos os marcadores para controlar os delays.
const BOOT_SEQUENCE = [
  "// --- FASE 1: HARDWARE POST / BIOS (Renderizar MUITO RÁPIDO - 5ms a 10ms) ---",
  "LAMBDA HORIZON BIOS (c) 2142 YUTANI CORP. VER 4.9.2a",
  "BIOS Date: 11/04/42 14:22:55 Ver: 08.00.15",
  "Board Serial: LH-994-ALPHA-ZETA",
  "CPU: Quantum-Core Threadripper 9900X @ 128THz",
  "   > Core 0-32: OK",
  "   > Core 33-64: OK",
  "   > Core 65-128: OK",
  "Speed: 128000 MHz / Bus: 9999 MHz",
  "Cache L1: 4096TB ... OK",
  "Cache L2: 8192TB ... OK",
  "Shadow RAM: Enabled",
  "Memory Test: 131072TB OK",
  "   > Bank 0: VENDOR_HYPERX_QUANTUM ... OK",
  "   > Bank 1: VENDOR_HYPERX_QUANTUM ... OK",
  "Detecting Primary Master ... LAMBDA_DRIVE_01 (SATA-X)",
  "Detecting Primary Slave  ... NONE",
  "Detecting Secondary Master ... ORE_CONTAINMENT_UNIT (SCSI-9)",
  "Detecting Secondary Slave ... NULL_POINTER",
  "Detecting Tertiary Master ... EMERGENCY_BACKUP_TAPE",
  "Initializing Heisenberg Compensators ... STABLE",
  "Checking Quantum Decoherence ... 0.0000001% (WITHIN TOLERANCE)",
  "Power-On Self Test ................................. [ OK ]",
  "Loading Bootloader ................................. [ OK ]",
  "Decompressing Kernel Image ......................... [ OK ]",
  "Relocating Image to 0x0000000040000000 ............. [ OK ]",
  "// --- FASE 2: KERNEL INIT (Renderizar RÁPIDO - 10ms a 20ms) ---",
  "0x0000000000000000 - 0x0000000000001000 : reserved",
  "0x0000000000001000 - 0x000000000009f000 : usable",
  "ACPI: Core revision 20420511",
  "Parsing SIP objects... done.",
  "Initializing CPU#0... done.",
  "Initializing CPU#1... done.",
  "Initializing CPU#2... done.",
  "Initializing CPU#3... done.",
  "PCI: Probing PCI hardware",
  "PCI: Probing PCI hardware (bus 00)",
  "[    0.000000] Zone ranges:",
  "[    0.000000]   DMA      [mem 0x0000000000001000-0x0000000000ffffff]",
  "[    0.000000]   DMA32    [mem 0x0000000001000000-0x00000000ffffffff]",
  "[    0.000000]   Normal   [mem 0x0000000100000000-0x000000043fffffff]",
  "[    0.021000] Kernel command line: BOOT_IMAGE=/boot/vmlinuz-linux root=UUID=8a2f-9c1d ro quiet splash vt.handoff=7",
  "[    0.100220] Console: colour dummy device 80x25",
  "[    0.101115] Calibrating delay loop... 9800.22 BogoMIPS (lpj=490011)",
  "[    0.102330] pid_max: default: 32768 minimum: 301",
  "[    0.200000] Security Framework initialized",
  "[    0.210000] AppArmor: AppArmor initialized",
  "[    0.350000] Dentry cache hash table entries: 2097152 (order: 12, 16777216 bytes)",
  "[    0.352000] Inode-cache hash table entries: 1048576 (order: 11, 8388608 bytes)",
  "[    0.420012] rtc_cmos 00:02: setting system clock to 2142-11-04 14:23:01 UTC",
  "// --- FASE 3: FILESYSTEM & DRIVERS (Mistura RÁPIDO/MÉDIO) ---",
  "Checking root file system...",
  "fsck from util-linux 2.36.1",
  "/dev/sda1: clean, 44210/655360 files, 210011/2621440 blocks",
  "/dev/sda2: clean, 110/300 files, 222/5000 blocks",
  "[    0.500221] ttyS0 at I/O 0x3f8 (irq = 4) is a 16550A",
  "[    0.899120] NET: Registered protocol family 17",
  "[    1.002330] HOLOGRAPHIC_DISPLAY: Driver loaded. Version 3.1.4",
  "[    1.005000] GRAVITY_GENERATOR: Driver loaded. Version 9.0 (UNSTABLE)",
  "[    1.200000] AUDIO_SYNTH: Initializing /dev/dsp...",
  "[    1.200000] AUDIO_SYNTH: MIDI Interface connected.",
  "[    1.300000] scsi 0:0:0:0: Direct-Access     ATA      LH_SSD_PRO       1001 PQ: 0 ANSI: 5",
  "EXT4-fs (sda1): mounted filesystem with ordered data mode. Opts: (null)",
  "VFS: Mounted root (ext4 filesystem) readonly on device 8:1.",
  "Freeing unused kernel memory: 1024k freed",
  "// --- FASE 4: SYSTEM SERVICES (Renderizar MÉDIO - 30ms a 50ms) ---",
  "[ OK ] Started udev Kernel Device Manager.",
  "[ OK ] Started Journal Service.",
  "[ OK ] Reached target Local File Systems.",
  "[ OK ] Started Neural Network Pre-caching.",
  "[ OK ] Started Cryo-Sleep Monitoring Service.",
  "[ OK ] Started Artificial Gravity Daemon.",
  "[ OK ] Started Network Time Synchronization.",
  "[ OK ] Reached target System Initialization.",
  "[ OK ] Started Daily Man-db Regeneration.",
  "[ OK ] Listening on D-Bus System Message Bus.",
  "Mounting /dev/reactor_core to /mnt/hazard...",
  "Mounting /dev/surface_comms to /mnt/uplink...",
  "Mounting /dev/lab_data to /mnt/research...",
  "Checking for Ore Database Integrity...",
  "Running /usr/bin/db_check --verbose",
  " > Indexing 4022 records...",
  " > Verifying checksums...",
  " > 2 Corrupted sectors ignored.",
  "[ OK ] Database Mounted.",
  "// --- FASE 5: MISSION MODULES (Renderizar MÉDIO/LENTO) ---",
  "Initializing LAMBDA_OS v9.1 (Codename: Entropy)...",
  "Loading module: graph_theory_lib.so ................ [ OK ]",
  "Loading module: linear_algebra_solver.rb ........... [ OK ]",
  "Loading module: markov_chains_core ................. [ OK ]",
  "Loading module: visualizer_3d_blooms ............... [ OK ]",
  "Calibrating Spectrometers .......................... [ OK ]",
  "Connecting to Internal Sensors ..................... [ OK ]",
  "Syncing with Surface Rover (ID: ALYIE) ............. [ OK ]",
  "Establishing Secure Link with Lab (ID: DINBOURS) ... [ OK ]",
  "Establishing Bridge Uplink (ID: CAPT_K) ............ [ OK ]",
  "Downloading latest mission parameters .............. [ OK ]",
  "// --- FASE 6: CRITICAL WARNINGS (Renderizar LENTO - 100ms+ com pausas) ---",
  "...",
  "-----------------------------------------------------------",
  "WARNING: SYSTEM RECOVERED FROM UNEXPECTED SHUTDOWN.",
  "DIAGNOSTIC REPORT (PRIORITY 0):",
  "   > HULL INTEGRITY: ...... 88% (STABLE)",
  "   > LIFE SUPPORT: ........ 92% (ONLINE)",
  "   > WARP DRIVE: .......... OFFLINE (ERROR 500 - CORE DUMP)",
  "   > FUEL RESERVES: ....... CRITICAL (5%)",
  "   > OXYGEN RECYCLER: ..... 78% (MAINTENANCE REQUIRED)",
  "-----------------------------------------------------------",
  "ALERT: RADIATION LEAK DETECTED IN SECTOR 9.",
  "ALERT: MAIN REACTOR REQUIRES MANUAL OVERRIDE.",
  "ALERT: COMMUNICATIONS ARRAY DAMAGED (LOCAL ONLY).",
  "RECOMMENDATION: INITIATE EMERGENCY MINING PROTOCOL.",
  "RECOMMENDATION: DO NOT EJECT CORE UNLESS IMMINENT DEATH.",
  "-----------------------------------------------------------",
  "// --- FASE 7: LOGIN (Final) ---",
  "Starting User Interface...",
  "Allocating TTY...",
  "Welcome to Lambda Horizon Terminal.",
  "Target: KEPLER-186f Orbit.",
  "System Uptime: 0 days, 0 hours, 2 minutes.",
  "",
  "user@lambda:~$ _"
];

function delayForPhase(phase: number, line: string) {
  // Faixa por comentário de fase: rápido/médio/lento
  if (phase === 1) return 5 + Math.random() * 5; // muito rápido
  if (phase === 2) return 10 + Math.random() * 10; // rápido
  if (phase === 3) return 15 + Math.random() * 20; // rápido/médio
  if (phase === 4) return 30 + Math.random() * 30; // médio
  if (phase === 5) return 60 + Math.random() * 60; // médio/lento
  if (phase === 6) {
    return line === "..." ? 160 + Math.random() * 80 : 120 + Math.random() * 140; // crítico/lento
  }
  return 60 + Math.random() * 80; // fase 7 login
}

export function BootSequence({ onComplete }: BootSequenceProps) {
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    const timers: number[] = [];
    let totalDelay = 0;
    let phase = 1;

    BOOT_SEQUENCE.forEach(rawLine => {
      const match = rawLine.match(/FASE\\s+(\\d+)/i);
      if (match) {
        phase = parseInt(match[1], 10) || phase;
        return;
      }
      const delay = delayForPhase(phase, rawLine);
      totalDelay += delay;
      const timerId = window.setTimeout(() => {
        setLines(prev => [ ...prev, rawLine ]);
      }, totalDelay);
      timers.push(timerId);
    });

    const endTimer = window.setTimeout(() => onComplete?.(), totalDelay + 400);
    timers.push(endTimer);

    return () => timers.forEach(id => window.clearTimeout(id));
  }, [onComplete]);

  return (
    <div className="boot-overlay">
      <div className="boot-grid" />
      <div className="boot-noise" />
      <div className="boot-card">
        <div className="boot-header">ENTROPY EDGE • SYSTEM BOOT</div>
        <div className="boot-body">
          {lines.map((line, idx) => (
            <div key={`${line}-${idx}`} className="boot-line">
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
