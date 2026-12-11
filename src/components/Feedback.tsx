export function Feedback({ message, loading }: { message: string; loading?: boolean }) {
  if (!message && !loading) return null;
  return <div className={loading ? 'feedback loading' : 'feedback error'} role={loading ? 'status' : 'alert'}>{loading ? 'Analyse en cours…' : message}</div>;
}
