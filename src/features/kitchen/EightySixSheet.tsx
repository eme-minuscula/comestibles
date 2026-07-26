import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { Sheet } from '@/components/ui/Sheet';
import { useMenu, useRepository } from '@/data/hooks';

/**
 * Kitchen stock control: mark menu items as "86" (out of stock). Changes reflect
 * instantly on every waiter's device via the realtime backend.
 */
export function EightySixSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const repo = useRepository();
  const menu = useMenu();

  const grouped = useMemo(
    () =>
      [...menu.categories]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((cat) => ({
          cat,
          items: menu.items.filter((it) => it.categoryId === cat.id),
        }))
        .filter((g) => g.items.length > 0),
    [menu],
  );

  return (
    <Sheet open={open} onClose={onClose} title={t('kitchen.stockTitle')}>
      <div className="space-y-6">
        {grouped.map(({ cat, items }) => (
          <section key={cat.id} className="space-y-2">
            <h3 className="px-1 text-sm font-semibold text-muted">
              {cat.name}
            </h3>
            <div className="space-y-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{item.name}</p>
                    {!item.available && (
                      <Pill tone="danger" className="mt-1">
                        {t('waiter.order.unavailable')}
                      </Pill>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant={item.available ? 'secondary' : 'primary'}
                    onClick={() =>
                      void repo.setMenuItemAvailability(
                        item.id,
                        !item.available,
                      )
                    }
                  >
                    {item.available
                      ? t('kitchen.markUnavailable')
                      : t('kitchen.markAvailable')}
                  </Button>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Sheet>
  );
}
