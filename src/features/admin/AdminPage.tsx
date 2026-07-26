import { useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/auth/useAuth';
import type { AuthedStaff } from '@/auth/directory';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useMenu, useTables } from '@/data/hooks';
import type { MenuCategory, MenuItem, Table } from '@/data/types';
import { formatEur } from '@/features/waiter/orderSelectors';
import { TABLE_STATUS_TONE } from '@/features/shared/status';
import { cn } from '@/lib/cn';

import { CategorySheet } from './CategorySheet';
import { MenuItemSheet } from './MenuItemSheet';
import { StaffSheet } from './StaffSheet';
import { TableSheet } from './TableSheet';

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
      <ScreenHeader title={t('admin.title')} />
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
        {tab === 'staff' && <StaffTab />}
      </main>
    </div>
  );
}

/** Small right-aligned edit affordance for a list row. */
function RowButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-surface-2"
    >
      {children}
    </button>
  );
}

function MenuTab() {
  const { t } = useTranslation();
  const menu = useMenu();
  const [catSheet, setCatSheet] = useState<{ category?: MenuCategory } | null>(
    null,
  );
  const [itemSheet, setItemSheet] = useState<{
    item?: MenuItem;
    categoryId: string;
  } | null>(null);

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
  const nextSortOrder =
    Math.max(0, ...menu.categories.map((c) => c.sortOrder)) + 1;

  return (
    <div className="space-y-6">
      <Button variant="secondary" fullWidth onClick={() => setCatSheet({})}>
        + {t('admin.addCategory')}
      </Button>

      {grouped.map(({ cat, items }) => (
        <section key={cat.id} className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => setCatSheet({ category: cat })}
              className="text-sm font-semibold text-muted hover:text-ink"
            >
              {cat.name}
            </button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setItemSheet({ categoryId: cat.id })}
            >
              + {t('admin.addItem')}
            </Button>
          </div>
          <Card className="divide-y divide-border">
            {items.map((item) => (
              <RowButton
                key={item.id}
                onClick={() =>
                  setItemSheet({ item, categoryId: item.categoryId })
                }
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.name}</p>
                  {!item.available && (
                    <Pill tone="danger" className="mt-1">
                      {t('admin.unavailable')}
                    </Pill>
                  )}
                </div>
                <span className="font-semibold tabular-nums text-muted">
                  {formatEur(item.price)}
                </span>
              </RowButton>
            ))}
            {items.length === 0 && (
              <p className="px-4 py-3 text-sm text-muted">
                {t('common.empty')}
              </p>
            )}
          </Card>
        </section>
      ))}

      {catSheet && (
        <CategorySheet
          key={catSheet.category?.id ?? 'new'}
          open
          onClose={() => setCatSheet(null)}
          category={catSheet.category}
          itemCount={
            catSheet.category
              ? menu.items.filter((i) => i.categoryId === catSheet.category?.id)
                  .length
              : 0
          }
          nextSortOrder={nextSortOrder}
        />
      )}
      {itemSheet && (
        <MenuItemSheet
          key={itemSheet.item?.id ?? 'new'}
          open
          onClose={() => setItemSheet(null)}
          item={itemSheet.item}
          categories={menu.categories}
          defaultCategoryId={itemSheet.categoryId}
        />
      )}
    </div>
  );
}

function TablesTab() {
  const { t } = useTranslation();
  const tables = useTables();
  const [sheet, setSheet] = useState<{ table?: Table } | null>(null);

  return (
    <div className="space-y-4">
      <Button variant="secondary" fullWidth onClick={() => setSheet({})}>
        + {t('admin.addTable')}
      </Button>
      <Card className="divide-y divide-border">
        {tables.map((table) => (
          <RowButton key={table.id} onClick={() => setSheet({ table })}>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{table.name}</p>
              <p className="text-sm text-muted">
                {table.zone} · {t('waiter.seats', { count: table.seats })}
              </p>
            </div>
            <Pill tone={TABLE_STATUS_TONE[table.status]}>
              {t(`table.${table.status}`)}
            </Pill>
          </RowButton>
        ))}
      </Card>

      {sheet && (
        <TableSheet
          key={sheet.table?.id ?? 'new'}
          open
          onClose={() => setSheet(null)}
          table={sheet.table}
        />
      )}
    </div>
  );
}

function StaffTab() {
  const { t } = useTranslation();
  const { staffList } = useAuth();
  const [sheet, setSheet] = useState<{ staff?: AuthedStaff } | null>(null);

  return (
    <div className="space-y-4">
      <Button variant="secondary" fullWidth onClick={() => setSheet({})}>
        + {t('admin.addStaff')}
      </Button>
      <Card className="divide-y divide-border">
        {staffList.map((member) => (
          <RowButton
            key={member.id}
            onClick={() => setSheet({ staff: member })}
          >
            <span className="flex-1 font-medium">{member.name}</span>
            <Pill tone="neutral">{t(`roles.${member.role}`)}</Pill>
          </RowButton>
        ))}
      </Card>

      {sheet && (
        <StaffSheet
          key={sheet.staff?.id ?? 'new'}
          open
          onClose={() => setSheet(null)}
          staff={sheet.staff}
        />
      )}
    </div>
  );
}
