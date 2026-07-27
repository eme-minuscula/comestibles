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
  const [preparedInKitchen, setPreparedInKitchen] = useState(
    category?.preparedInKitchen ?? true,
  );

  const save = async () => {
    if (!name.trim()) return;
    await repo.upsertCategory({
      id: category?.id ?? crypto.randomUUID(),
      name: name.trim(),
      sortOrder: Number(sortOrder) || nextSortOrder,
      preparedInKitchen,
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
        <label className="flex items-center gap-3 py-1">
          <input
            type="checkbox"
            checked={preparedInKitchen}
            onChange={(e) => setPreparedInKitchen(e.target.checked)}
            className="h-5 w-5 rounded border-border accent-primary"
          />
          <span className="text-[15px]">{t('admin.preparedInKitchen')}</span>
        </label>
        <p className="text-xs text-muted">{t('admin.preparedInKitchenHint')}</p>
      </div>
    </Sheet>
  );
}
