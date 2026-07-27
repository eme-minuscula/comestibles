import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useMenu, useOrders, useRepository, useTables } from '@/data/hooks';
import type { OrderItem } from '@/data/types';
import { ORDER_ITEM_TONE, minutesSince } from '@/features/shared/status';
import { useNow } from '@/lib/useNow';

import { EightySixSheet } from './EightySixSheet';

export function KitchenPage() {
  const { t } = useTranslation();
  const repo = useRepository();
  const orders = useOrders();
  const tables = useTables();
  const menu = useMenu();
  const now = useNow(15_000);
  const [stockOpen, setStockOpen] = useState(false);

  const tableName = useMemo(() => {
    const map = new Map(tables.map((tbl) => [tbl.id, tbl.name]));
    return (id: string) => map.get(id) ?? id;
  }, [tables]);

  // Only kitchen-prepared items belong on the board; drinks are served by the
  // waiter directly. Absent flag → treat as kitchen-prepared (legacy safety).
  const isKitchenItem = useMemo(() => {
    const catPrepared = new Map(
      menu.categories.map((c) => [c.id, c.preparedInKitchen]),
    );
    const itemCategory = new Map(menu.items.map((i) => [i.id, i.categoryId]));
    return (menuItemId: string) => {
      const categoryId = itemCategory.get(menuItemId);
      return categoryId ? (catPrepared.get(categoryId) ?? true) : true;
    };
  }, [menu]);

  const active = useMemo(
    () =>
      orders
        .filter(
          (o) =>
            o.status !== 'closed' &&
            o.items.some(
              (i) => isKitchenItem(i.menuItemId) && i.status !== 'served',
            ),
        )
        .map((o) => ({
          order: o,
          items: o.items.filter((i) => isKitchenItem(i.menuItemId)),
        }))
        .sort((a, b) => a.order.createdAt - b.order.createdAt),
    [orders, isKitchenItem],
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
            {active.map(({ order, items }) => (
              <OrderCard
                key={order.id}
                items={items}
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
  /** Only the kitchen-prepared items of the order. */
  items: OrderItem[];
  elapsed: number;
  tableLabel: string;
  onAdvance: (itemId: string) => void;
  onBump: () => void;
}

function OrderCard({
  items,
  elapsed,
  tableLabel,
  onAdvance,
  onBump,
}: OrderCardProps) {
  const { t } = useTranslation();
  const elapsedTone =
    elapsed >= 20 ? 'danger' : elapsed >= 10 ? 'warn' : 'neutral';
  const allReady = items.every(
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
        {items.map((item) => (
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
