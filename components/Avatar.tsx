export function Avatar({ avatarKey, name, large = false }: { avatarKey: "sun" | "orbit" | "leaf"; name: string; large?: boolean }) {
  return <span className={`avatar ${avatarKey} ${large ? "large" : ""}`} aria-hidden="true">{name.slice(0, 1)}</span>;
}
