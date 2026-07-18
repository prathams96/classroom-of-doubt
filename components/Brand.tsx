import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  return <Link className="wordmark" href="/" aria-label="Classroom of Doubt home"><span className="wordmark-mark" aria-hidden="true">?</span><span>Classroom of Doubt{!compact && <small>an evidence-led review lab</small>}</span></Link>;
}
