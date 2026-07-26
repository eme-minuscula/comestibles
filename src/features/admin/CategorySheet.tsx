import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Field, controlClass } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { useRepository } from '@/data/hooks';
import type { MenuCategory } from '@/data/types';

import { DeleteButton } from './DeleteButton';

export function CategorySheet({
  open,
  onClose,
  category,
  itemCount,
  nextSortOrder,
}: {
  open: boolean;
  onClose: () => void;
  category?: MenuCategory | undefined;
  /** Items in this category — deletion is blocked while non-empty. */
  itemCount: number;
  nextSortOrder: number;
}) {
  const { t } = useTranslation();
  const repo = useRepository();
  const [name, setName] = useState(category?.name ?? '');
  const [sortOrder, setSortOrder] = useState(
    String(category?.sortOrder ?? nextSortOrder),
  );

  const save = async () => {
    if (!name.trim()) return;
    await repo.upsertCategory({
      id: category?.id ?? crypto.randomUUID(),
      name: name.trim(),
      sortOrder: Number(sortOrder) || nextSortOrder,
    });
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={category ? t('admin.editCategory') : t('admin.newCategory')}
      footer={
        <div className="space-y-2">
          <div className="flex gap-2">
            {category && (
              <DeleteButton
                disabled={itemCount > 0}
                onDelete={async () => {
                  await repo.deleteCategory(category.id);
                  onClose();
                }}
              />
            )}
            <Button fullWidth onClick={() => void save()}>
              {t('common.save')}
            </Button>
          </div>
          {category && itemCount > 0 && (
            <p className="text-xs text-muted">{t('admin.categoryNotEmpty')}</p>
          )}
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
        <Field label={t('admin.sortOrder')}>
          <input
            type="number"
            inputMode="numeric"
            className={controlClass}
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          />
        </Field>
      </div>
    </Sheet>
  );
}
