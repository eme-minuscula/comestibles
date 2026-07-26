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
}: {
  open: boolean;
  onClose: () => void;
  menu: Menu;
  /** menuItemId -> quantity currently in the draft, for the badge. */
  counts: Map<string, number>;
  onAdd: (item: MenuItem) => void;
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
                  <button
                    key={item.id}
                    type="button"
                    disabled={!item.available}
                    onClick={() => onAdd(item)}
                    className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface p-3 text-left transition enabled:hover:border-primary/40 enabled:active:scale-[0.99] disabled:opacity-50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{item.name}</p>
                      <p className="text-sm text-muted">
                        {formatEur(item.price)}
                      </p>
                    </div>
                    {!item.available ? (
                      <Pill tone="danger">{t('waiter.order.unavailable')}</Pill>
                    ) : inDraft > 0 ? (
                      <Pill tone="primary">{inDraft}</Pill>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-lg font-semibold text-primary"
                      >
                        +
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </Sheet>
  );
}
