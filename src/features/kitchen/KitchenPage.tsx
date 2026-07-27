import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useOrders, useRepository, useTables } from '@/data/hooks';
import type { Order } from '@/data/types';
import { ORDER_ITEM_TONE, minutesSince } from '@/features/shared/status';
import { useNow } from '@/lib/useNow';

import { EightySixSheet } from './EightySixSheet';

export function KitchenPage() {
  const { t } = useTranslation();
  const repo = useRepository();
  const orders = useOrders();
  const tables = useTables();
  const now = useNow(15_000);
  const [stockOpen, setStockOpen] = useState(false);

  const tableName = useMemo(() => {
    const map = new Map(tables.map((tbl) => [tbl.id, tbl.name]));
    return (id: string) => map.get(id) ?? id;
  }, [tables]);

  const active = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'sent' || o.status === 'ready')
        .sort((a, b) => a.createdAt - b.createdAt),
    [orders],
  );

  return (
    <div className="min-h-[100dvh]">
      <ScreenHeader
        title={t('kitchen.title')}
        right={
          <Button size="sm" variant="ghost" onClick={() => setStockOpen(true)}>
            {t('kitchen.manageStock')}
          </Button>
        }
      />
      <main className="p-4">
        {active.length === 0 ? (
          <p className="py-16 text-center text-muted">
            {t('kitchen.noOrders')}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {active.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                elapsed={minutesSince(order.createdAt, now)}
                tableLabel={tableName(order.tableId)}
                onAdvance={(itemId) =>
                  void repo.advanceOrderItem(order.id, itemId)
                }
                onBump={() => void repo.bumpOrder(order.id)}
              />
            ))}
          </div>
        )}
      </main>

      <EightySixSheet open={stockOpen} onClose={() => setStockOpen(false)} />
    </div>
  );
}

interface OrderCardProps {
  order: Order;
  elapsed: number;
  tableLabel: string;
  onAdvance: (itemId: string) => void;
  onBump: () => void;
}

function OrderCard({
  order,
  elapsed,
  tableLabel,
  onAdvance,
  onBump,
}: OrderCardProps) {
  const { t } = useTranslation();
  const elapsedTone =
    elapsed >= 20 ? 'danger' : elapsed >= 10 ? 'warn' : 'neutral';
  const allReady = order.items.every(
    (i) => i.status === 'ready' || i.status === 'served',
  );

  return (
    <Card className="animate-fade-in overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="flex-1 font-semibold">{tableLabel}</span>
        <Pill tone={elapsedTone}>
          {elapsed} {t('kitchen.minutesShort')}
        </Pill>
        <Button
          size="sm"
          variant={allReady ? 'primary' : 'ghost'}
          onClick={onBump}
        >
          {t('kitchen.bump')}
        </Button>
      </div>
      <ul className="divide-y divide-border">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 px-4 py-3">
            <span className="w-7 shrink-0 text-center font-semibold text-primary">
              {item.qty}×
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{item.name}</p>
              {item.notes && (
                <p className="truncate text-sm text-warn">{item.notes}</p>
              )}
              <Pill tone={ORDER_ITEM_TONE[item.status]} className="mt-1">
                {t(`orderStatus.${item.status}`)}
              </Pill>
            </div>
            {item.status !== 'served' && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => onAdvance(item.id)}
              >
                {t('kitchen.advance')}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
