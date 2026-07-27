import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useMenu, useOrders, useRepository, useTables } from '@/data/hooks';
import { ORDER_ITEM_TONE } from '@/features/shared/status';

import { BillSheet } from './BillSheet';
import { MenuPicker } from './MenuPicker';
import {
  addTargetOrder,
  billSummary,
  formatEur,
  pendingLines,
  priceIndex,
  sessionOrders,
} from './orderSelectors';
import { useDraftOrder } from './useDraftOrder';

export function OrderScreen() {
  const { t } = useTranslation();
  const { tableId = '' } = useParams();
  const navigate = useNavigate();
  const repo = useRepository();

  const tables = useTables();
  const orders = useOrders();
  const menu = useMenu();
  const draft = useDraftOrder();

  const [pickerOpen, setPickerOpen] = useState(false);
  const [billOpen, setBillOpen] = useState(false);
  const [sending, setSending] = useState(false);

  const table = tables.find((tbl) => tbl.id === tableId);

  const session = useMemo(
    () => sessionOrders(orders, tableId),
    [orders, tableId],
  );
  const pending = useMemo(() => pendingLines(session), [session]);
  const priceOf = useMemo(() => {
    const idx = priceIndex(menu);
    return (menuItemId: string) => idx.get(menuItemId) ?? 0;
  }, [menu]);
  const bill = useMemo(() => billSummary(session, priceOf), [session, priceOf]);
  const addTarget = useMemo(() => addTargetOrder(session), [session]);

  // Which menu items are drinks (served by the waiter, not the kitchen).
  const isDrink = useMemo(() => {
    const catPrepared = new Map(
      menu.categories.map((c) => [c.id, c.preparedInKitchen]),
    );
    const itemCategory = new Map(menu.items.map((i) => [i.id, i.categoryId]));
    return (menuItemId: string) => {
      const categoryId = itemCategory.get(menuItemId);
      return categoryId ? catPrepared.get(categoryId) === false : false;
    };
  }, [menu]);

  // A dish is serveable by the waiter once the kitchen marks it ready, or
  // immediately if it's a drink.
  const canServe = (menuItemId: string, status: string) =>
    status === 'ready' || isDrink(menuItemId);

  const counts = useMemo(
    () => new Map(draft.lines.map((l) => [l.menuItemId, l.qty])),
    [draft.lines],
  );

  if (!table) {
    return (
      <div className="min-h-[100dvh]">
        <ScreenHeader title={t('waiter.title')} backTo="/waiter" />
        <p className="p-6 text-center text-muted">{t('common.empty')}</p>
      </div>
    );
  }

  const send = async () => {
    if (draft.count === 0 || sending) return;
    setSending(true);
    try {
      // Snapshot the drink flag onto each line so order/bump logic can tell
      // drinks apart without re-reading the menu later.
      const items = draft
        .toNewItems()
        .map((it) =>
          isDrink(it.menuItemId) ? { ...it, preparedInKitchen: false } : it,
        );
      if (addTarget) {
        await repo.addItemsToOrder(addTarget.id, items);
      } else {
        await repo.createOrder(table.id, items);
      }
      draft.clear();
    } finally {
      setSending(false);
    }
  };

  const openBill = () => {
    void repo.setTableStatus(table.id, 'bill');
    setBillOpen(true);
  };

  const freeTable = async () => {
    await Promise.all(session.map((o) => repo.closeOrder(o.id)));
    await repo.setTableStatus(table.id, 'free');
    navigate('/waiter');
  };

  return (
    <div className="min-h-[100dvh] pb-28">
      <ScreenHeader title={table.name} backTo="/waiter" />

      <main className="space-y-6 p-4">
        {/* Pending (not yet served) */}
        <section className="space-y-2">
          <h2 className="px-1 text-sm font-semibold text-muted">
            {t('waiter.order.current')}
          </h2>
          {pending.length > 0 ? (
            <Card className="divide-y divide-border">
              {pending.map(({ orderId, item }) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <span className="w-7 shrink-0 text-center font-semibold text-primary">
                    {item.qty}×
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{item.name}</p>
                    {item.notes && (
                      <p className="truncate text-sm text-warn">{item.notes}</p>
                    )}
                  </div>
                  {canServe(item.menuItemId, item.status) ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => void repo.serveOrderItem(orderId, item.id)}
                    >
                      {t('waiter.order.markServed')}
                    </Button>
                  ) : (
                    <Pill tone={ORDER_ITEM_TONE[item.status]}>
                      {t(`orderStatus.${item.status}`)}
                    </Pill>
                  )}
                </div>
              ))}
            </Card>
          ) : (
            <p className="px-1 text-sm text-muted">
              {t('waiter.order.noItems')}
            </p>
          )}
        </section>

        {/* Already served (accumulates for the bill) */}
        {bill.lines.length > 0 && (
          <section className="space-y-2">
            <h2 className="px-1 text-sm font-semibold text-muted">
              {t('waiter.order.servedTitle')}
            </h2>
            <Card className="divide-y divide-border">
              {bill.lines.map((line) => (
                <div
                  key={line.name}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <span className="w-7 shrink-0 text-center font-semibold text-success">
                    {line.qty}×
                  </span>
                  <span className="min-w-0 flex-1 truncate">{line.name}</span>
                  <span className="tabular-nums text-muted">
                    {formatEur(line.lineTotal)}
                  </span>
                </div>
              ))}
            </Card>
          </section>
        )}

        {/* Draft (to be sent) */}
        {draft.lines.length > 0 && (
          <section className="space-y-2">
            <h2 className="px-1 text-sm font-semibold text-muted">
              {t('waiter.order.draft')}
            </h2>
            <Card className="divide-y divide-border">
              {draft.lines.map((line) => (
                <div key={line.menuItemId} className="space-y-2 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{line.name}</p>
                      <p className="text-sm text-muted">
                        {formatEur(line.price * line.qty)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={t('common.decrease')}
                        onClick={() => draft.dec(line.menuItemId)}
                        className="flex h-11 w-11 items-center justify-center rounded-lg border border-border text-lg hover:bg-surface-2"
                      >
                        −
                      </button>
                      <span className="w-6 text-center font-semibold tabular-nums">
                        {line.qty}
                      </span>
                      <button
                        type="button"
                        aria-label={t('common.increase')}
                        onClick={() => draft.inc(line.menuItemId)}
                        className="flex h-11 w-11 items-center justify-center rounded-lg border border-border text-lg hover:bg-surface-2"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={line.notes ?? ''}
                    onChange={(e) =>
                      draft.setNote(line.menuItemId, e.target.value)
                    }
                    placeholder={t('waiter.order.notesPlaceholder')}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted focus-visible:border-primary"
                  />
                </div>
              ))}
            </Card>
          </section>
        )}

        <Button
          variant="secondary"
          fullWidth
          onClick={() => setPickerOpen(true)}
        >
          + {t('waiter.order.addItems')}
        </Button>

        <Button variant="ghost" fullWidth onClick={openBill}>
          {t('waiter.order.requestBill')}
        </Button>
      </main>

      {/* Sticky send bar */}
      {draft.count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-bg/95 p-4 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center gap-3">
            <p className="flex-1 text-sm text-muted">
              {draft.count} · {formatEur(draft.total)}
            </p>
            <Button onClick={() => void send()} disabled={sending}>
              {addTarget
                ? t('waiter.order.addToOrder')
                : t('waiter.order.sendToKitchen')}
            </Button>
          </div>
        </div>
      )}

      <MenuPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        menu={menu}
        counts={counts}
        onAdd={draft.add}
        onRemove={draft.dec}
      />

      <BillSheet
        open={billOpen}
        onClose={() => setBillOpen(false)}
        lines={bill.lines}
        total={bill.total}
        pendingCount={pending.length}
        onFreeTable={() => void freeTable()}
      />
    </div>
  );
}
