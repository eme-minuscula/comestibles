import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';

import { formatEur, type BillLine } from './orderSelectors';

/**
 * The table's bill summary: everything served, with quantities and prices, for
 * the waiter to copy into the separate billing app. Also the place to free the
 * table once paid.
 */
export function BillSheet({
  open,
  onClose,
  lines,
  total,
  pendingCount,
  onFreeTable,
}: {
  open: boolean;
  onClose: () => void;
  lines: BillLine[];
  total: number;
  /** Not-yet-served lines still on the table (freeing discards them). */
  pendingCount: number;
  onFreeTable: () => void;
}) {
  const { t } = useTranslation();
  const [confirming, setConfirming] = useState(false);

  // Reset the confirm step whenever the sheet is closed.
  useEffect(() => {
    if (!open) setConfirming(false);
  }, [open]);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t('waiter.order.billTitle')}
      footer={
        <div className="space-y-2">
          {pendingCount > 0 && (
            <p className="text-sm font-medium text-warn">
              {t('waiter.order.freePendingWarning')}
            </p>
          )}
          {confirming ? (
            <>
              <p className="text-center text-sm text-muted">
                {t('waiter.order.confirmFree')}
              </p>
              <Button variant="danger" fullWidth onClick={onFreeTable}>
                {t('common.confirm')}
              </Button>
            </>
          ) : (
            <Button
              variant="danger"
              fullWidth
              onClick={() => setConfirming(true)}
            >
              {t('waiter.order.freeTable')}
            </Button>
          )}
        </div>
      }
    >
      {lines.length === 0 ? (
        <p className="py-8 text-center text-muted">
          {t('waiter.order.billEmpty')}
        </p>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted">{t('waiter.order.billHint')}</p>
          <div className="divide-y divide-border rounded-2xl border border-border bg-surface">
            {lines.map((line) => (
              <div
                key={line.name}
                className="flex items-center gap-3 px-4 py-3"
              >
                <span className="w-8 shrink-0 font-semibold text-primary">
                  {line.qty}×
                </span>
                <span className="min-w-0 flex-1 truncate font-medium">
                  {line.name}
                </span>
                <span className="tabular-nums text-muted">
                  {formatEur(line.lineTotal)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between px-4 py-3 font-semibold">
              <span>{t('waiter.order.total')}</span>
              <span className="tabular-nums">{formatEur(total)}</span>
            </div>
          </div>
        </div>
      )}
    </Sheet>
  );
}
