import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { getAuditLogs } from '../services/api';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import Toast from '../components/Toast';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function HostActivityPage() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [date, setDate] = useState('');
  const [action, setAction] = useState('');
  const [actorId, setActorId] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await getAuditLogs({
        page,
        limit: 20,
        date: date || undefined,
        action: action || undefined,
        actorId: actorId || undefined,
      });
      setLogs(res.data.logs || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to load activity logs.');
    } finally {
      setLoading(false);
    }
  }, [page, date, action, actorId]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const resultBadge = (result) => {
    if (result === 'success') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    if (result === 'denied') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-rose-50 text-rose-800 border-rose-200';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <Card className="space-y-4">
        <h1 className="text-lg font-semibold text-ink">Host Activity Trail</h1>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => {
              setPage(1);
              setDate(e.target.value);
            }}
          />
          <Input
            label="Action"
            type="text"
            placeholder="e.g. reservation.create"
            value={action}
            onChange={(e) => {
              setPage(1);
              setAction(e.target.value);
            }}
          />
          <Input
            label="User ID"
            type="text"
            placeholder="Actor ID"
            value={actorId}
            onChange={(e) => {
              setPage(1);
              setActorId(e.target.value);
            }}
          />
        </div>
      </Card>

      <Toast type="error" message={errorMsg} onClose={() => setErrorMsg('')} />

      {loading ? (
        <Loader message="Loading activity..." />
      ) : logs.length === 0 ? (
        <EmptyState title="No activity found" description="Try adjusting your filters." />
      ) : (
        <div className="space-y-3">
          {logs.map((log) => (
            <Card key={log._id} className="p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-ink">{log.action}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${resultBadge(log.result)}`}>
                    {log.result}
                  </span>
                </div>
                <span className="text-xs text-muted">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="text-xs text-muted flex flex-wrap gap-3">
                <span>Role: {log.actorRole}</span>
                {log.actorId && <span>Actor: {log.actorId}</span>}
                {log.targetType && (
                  <span>
                    Target: {log.targetType} ({log.targetId || '—'})
                  </span>
                )}
                {log.ip && <span>IP: {log.ip}</span>}
              </div>
              {log.changes && (
                <pre className="text-xs bg-cream/70 border border-border-warm rounded-lg p-2 overflow-x-auto text-ink">
                  {JSON.stringify(log.changes)}
                </pre>
              )}
            </Card>
          ))}

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <span className="text-xs text-muted">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="secondary"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
