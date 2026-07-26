import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useMenu, useTables } from '@/data/hooks';
import { TABLE_STATUS_TONE } from '@/features/shared/status';
import { cn } from '@/lib/cn';

type Tab = 'menu' | 'tables' | 'staff';

export function AdminPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>('menu');

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'menu', label: t('admin.menu') },
    { id: 'tables', label: t('admin.tables') },
    { id: 'staff', label: t('admin.staff') },
  ];

  return (
    <div className="min-h-[100dvh]">
      <ScreenHeader title={t('admin.title')} backTo="/" />
      <div className="px-4 pt-3">
        <div
          role="tablist"
          aria-label={t('admin.title')}
          className="flex gap-1 rounded-xl bg-surface-2 p-1"
        >
          {tabs.map((it) => (
            <button
              key={it.id}
              role="tab"
              aria-selected={tab === it.id}
              onClick={() => setTab(it.id)}
              className={cn(
                'flex-1 rounded-lg px-3 py-2 text-sm font-medium transition',
                tab === it.id
                  ? 'bg-surface text-ink shadow-card'
                  : 'text-muted hover:text-ink',
              )}
            >
              {it.label}
            </button>
          ))}
        </div>
      </div>
      <main className="p-4">
        {tab === 'menu' && <MenuTab />}
        {tab === 'tables' && <TablesTab />}
        {tab === 'staff' && <ComingSoon />}
      </main>
    </div>
  );
}

function MenuTab() {
  const { t } = useTranslation();
  const menu = useMenu();

  const grouped = useMemo(
    () =>
      [...menu.categories]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((cat) => ({
          cat,
          items: menu.items.filter((it) => it.categoryId === cat.id),
        })),
    [menu],
  );

  return (
    <div className="space-y-6">
      {grouped.map(({ cat, items }) => (
        <section key={cat.id} className="space-y-2">
          <h2 className="px-1 text-sm font-semibold text-muted">{cat.name}</h2>
          <Card className="divide-y divide-border">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.name}</p>
                  {!item.available && (
                    <Pill tone="danger" className="mt-1">
                      {t('admin.unavailable')}
                    </Pill>
                  )}
                </div>
                <span className="font-semibold tabular-nums text-muted">
                  {item.price.toFixed(2)} €
                </span>
              </div>
            ))}
          </Card>
        </section>
      ))}
    </div>
  );
}

function TablesTab() {
  const { t } = useTranslation();
  const tables = useTables();
  return (
    <Card className="divide-y divide-border">
      {tables.map((table) => (
        <div key={table.id} className="flex items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="font-medium">{table.name}</p>
            <p className="text-sm text-muted">
              {table.zone} · {t('waiter.seats', { count: table.seats })}
            </p>
          </div>
          <Pill tone={TABLE_STATUS_TONE[table.status]}>
            {t(`table.${table.status}`)}
          </Pill>
        </div>
      ))}
    </Card>
  );
}

function ComingSoon() {
  const { t } = useTranslation();
  return (
    <div className="py-16 text-center text-muted">{t('common.comingSoon')}</div>
  );
}
