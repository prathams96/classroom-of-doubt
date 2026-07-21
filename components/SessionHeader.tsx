import { Brand } from "./Brand";

export function SessionHeader({ title, subject, remainingTurns }: { title: string; subject: string; remainingTurns: number }) {
  return <header className="session-header"><div className="session-topic"><Brand compact /><div><h1>{title}</h1><p>{subject} · explain, adapt, transfer</p></div></div><div className="turn-meter" aria-label={`${remainingTurns} teaching turns remaining`}><span className="turn-meter-label">Turns left</span><div className="turn-dots" aria-hidden="true">{Array.from({ length: 8 }, (_, index) => <span className={`turn-dot ${index >= remainingTurns ? "used" : ""}`} key={index} />)}</div><span className="turn-meter-label">{remainingTurns}/8</span></div></header>;
}
