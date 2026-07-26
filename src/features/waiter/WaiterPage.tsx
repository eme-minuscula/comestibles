import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useTables } from '@/data/hooks';
import type { Table } from '@/data/types';
import { TABLE_STATUS_TONE } from '@/features/shared/status';

export function WaiterPage() {
  const { t } = useTranslation();
  const tables = useTables();

  const zones = useMemo(() => groupByZone(tables), [tables]);

  return (
    <div className="min-h-[100dvh]">
      <ScreenHeader title={t('waiter.title')} />
      <main className="space-y-6 p-4">
        {zones.map(([zone, zoneTables]) => (
          <section key={zone} className="space-y-2">
            <div className="flex items-baseline justify-between px-1">
              <h2 className="text-sm font-semibold text-muted">{zone}</h2>
              <span className="text-xs text-muted">
                {t('waiter.tablesInZone', { count: zoneTables.length })}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {zoneTables.map((table) => (
                <Link key={table.id} to={`/waiter/${table.id}`}>
                  <Card className="flex h-full flex-col gap-2 p-3 transition hover:border-primary/40 active:scale-[0.98]">
                    <div className="flex items-start justify-between">
                      <span className="font-semibold">{table.name}</span>
                      <span className="text-xs text-muted">
                        {t('waiter.seats', { count: table.seats })}
                      </span>
                    </div>
                    <Pill tone={TABLE_STATUS_TONE[table.status]}>
                      {t(`table.${table.status}`)}
                    </Pill>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}

function groupByZone(tables: Table[]): Array<[string, Table[]]> {
  const map = new Map<string, Table[]>();
  for (const table of tables) {
    const list = map.get(table.zone) ?? [];
    list.push(table);
    map.set(table.zone, list);
  }
  return [...map.entries()];
}
