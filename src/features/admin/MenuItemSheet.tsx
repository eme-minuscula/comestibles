import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Field, controlClass } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { useRepository } from '@/data/hooks';
import type { MenuCategory, MenuItem } from '@/data/types';

import { DeleteButton } from './DeleteButton';

export function MenuItemSheet({
  open,
  onClose,
  item,
  categories,
  defaultCategoryId,
}: {
  open: boolean;
  onClose: () => void;
  item?: MenuItem | undefined;
  categories: MenuCategory[];
  defaultCategoryId: string;
}) {
  const { t } = useTranslation();
  const repo = useRepository();
  const [name, setName] = useState(item?.name ?? '');
  const [categoryId, setCategoryId] = useState(
    item?.categoryId ?? defaultCategoryId,
  );
  const [price, setPrice] = useState(String(item?.price ?? ''));
  const [available, setAvailable] = useState(item?.available ?? true);

  const save = async () => {
    if (!name.trim() || !categoryId) return;
    await repo.upsertMenuItem({
      id: item?.id ?? crypto.randomUUID(),
      categoryId,
      name: name.trim(),
      price: Math.max(0, Number(price.replace(',', '.')) || 0),
      available,
      ...(item?.description ? { description: item.description } : {}),
    });
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={item ? t('admin.editItem') : t('admin.newItem')}
      footer={
        <div className="flex gap-2">
          {item && (
            <DeleteButton
              onDelete={async () => {
                await repo.deleteMenuItem(item.id);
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
        <Field label={t('admin.category')}>
          <select
            className={controlClass}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t('admin.price')}>
          <input
            type="text"
            inputMode="decimal"
            className={controlClass}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </Field>
        <label className="flex items-center gap-3 py-1">
          <input
            type="checkbox"
            checked={available}
            onChange={(e) => setAvailable(e.target.checked)}
            className="h-5 w-5 rounded border-border accent-primary"
          />
          <span className="text-[15px]">{t('admin.available')}</span>
        </label>
      </div>
    </Sheet>
  );
}
