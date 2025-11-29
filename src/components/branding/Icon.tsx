export function AppIcon({ size = 120, className = "" }: { size?: number; className?: string }) {
  return (
    <img
      src="/icon.svg"
      width={size}
      height={size}
      alt="Entropy's Edge icon"
      className={className}
    />
  );
}
