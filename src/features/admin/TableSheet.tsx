import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Field, controlClass } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { useRepository } from '@/data/hooks';
import type { Table } from '@/data/types';

import { DeleteButton } from './DeleteButton';

export function TableSheet({
  open,
  onClose,
  table,
}: {
  open: boolean;
  onClose: () => void;
  table?: Table | undefined;
}) {
  const { t } = useTranslation();
  const repo = useRepository();
  const [name, setName] = useState(table?.name ?? '');
  const [seats, setSeats] = useState(String(table?.seats ?? 2));
  const [zone, setZone] = useState(table?.zone ?? 'Sala');

  const save = async () => {
    if (!name.trim()) return;
    await repo.upsertTable({
      id: table?.id ?? crypto.randomUUID(),
      name: name.trim(),
      seats: Math.max(1, Number(seats) || 1),
      zone: zone.trim() || 'Sala',
      status: table?.status ?? 'free',
    });
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={table ? t('admin.editTable') : t('admin.newTable')}
      footer={
        <div className="flex gap-2">
          {table && (
            <DeleteButton
              onDelete={async () => {
                await repo.deleteTable(table.id);
                onClose();
              }}
            />
          )}
          <Button fullWidth onClick={() => void save()}>
            {t('common.save')}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <Field label={t('admin.name')}>
          <input
            className={controlClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label={t('admin.seats')}>
          <input
            type="number"
            min={1}
            inputMode="numeric"
            className={controlClass}
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
          />
        </Field>
        <Field label={t('admin.zone')}>
          <input
            className={controlClass}
            value={zone}
            onChange={(e) => setZone(e.target.value)}
          />
        </Field>
      </div>
    </Sheet>
  );
}
