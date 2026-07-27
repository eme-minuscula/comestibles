import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { Sheet } from '@/components/ui/Sheet';
import type { Menu, MenuItem } from '@/data/types';

import { formatEur } from './orderSelectors';

export function MenuPicker({
  open,
  onClose,
  menu,
  counts,
  onAdd,
  onRemove,
}: {
  open: boolean;
  onClose: () => void;
  menu: Menu;
  /** menuItemId -> quantity currently in the draft, for the stepper. */
  counts: Map<string, number>;
  onAdd: (item: MenuItem) => void;
  onRemove: (menuItemId: string) => void;
}) {
  const { t } = useTranslation();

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

  const stepClass =
    'flex h-11 w-11 items-center justify-center rounded-lg border border-border text-lg hover:bg-surface-2 disabled:opacity-40';

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t('waiter.order.menuTitle')}
      footer={
        <Button fullWidth onClick={onClose}>
          {t('common.save')}
        </Button>
      }
    >
      <div className="space-y-6">
        {grouped.map(({ cat, items }) => (
          <section key={cat.id} className="space-y-2">
            <h3 className="px-1 text-sm font-semibold text-muted">
              {cat.name}
            </h3>
            <div className="space-y-2">
              {items.map((item) => {
                const inDraft = counts.get(item.id) ?? 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 rounded-xl border border-border bg-surface p-3"
                  >
                    <button
                      type="button"
                      disabled={!item.available}
                      onClick={() => onAdd(item)}
                      className="min-w-0 flex-1 text-left disabled:opacity-50"
                    >
                      <p className="truncate font-medium">{item.name}</p>
                      <p className="text-sm text-muted">
                        {formatEur(item.price)}
                      </p>
                    </button>

                    {!item.available ? (
                      <Pill tone="danger">{t('waiter.order.unavailable')}</Pill>
                    ) : inDraft > 0 ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={t('common.decrease')}
                          onClick={() => onRemove(item.id)}
                          className={stepClass}
                        >
                          −
                        </button>
                        <span className="w-6 text-center font-semibold tabular-nums text-primary">
                          {inDraft}
                        </span>
                        <button
                          type="button"
                          aria-label={t('common.increase')}
                          onClick={() => onAdd(item)}
                          className={stepClass}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label={t('common.increase')}
                        onClick={() => onAdd(item)}
                        className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary-soft text-lg font-semibold text-primary"
                      >
                        +
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </Sheet>
  );
}
