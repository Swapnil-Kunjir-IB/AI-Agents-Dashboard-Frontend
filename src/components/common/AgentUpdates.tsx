import type { ReleaseNoteVM } from '@/viewmodels/useAgentUpdatesVM';

/** Agent updates in the period, always visible under the left column. */
export function AgentUpdates({ items }: { items: ReleaseNoteVM[] }) {
  return (
    <div className="mt-3.5 flex flex-col gap-1.5 border-t pt-3 text-caption text-regular">
      <span className="font-semibold text-note">Agent updates</span>
      {items.length
        ? items.map(u => <span key={u.key}><b className="font-semibold text-note">{u.date}</b> · {u.agent} {u.ver}: {u.note}</span>)
        : <span>No agent updates in this period.</span>}
    </div>
  );
}
