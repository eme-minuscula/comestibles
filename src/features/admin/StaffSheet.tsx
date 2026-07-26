import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/auth/useAuth';
import type { AuthedStaff } from '@/auth/directory';
import { Button } from '@/components/ui/Button';
import { Field, controlClass } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import type { StaffRole } from '@/data/types';

import { DeleteButton } from './DeleteButton';

const ROLES: StaffRole[] = ['waiter', 'kitchen', 'admin'];

export function StaffSheet({
  open,
  onClose,
  staff,
}: {
  open: boolean;
  onClose: () => void;
  staff?: AuthedStaff | undefined;
}) {
  const { t } = useTranslation();
  const { upsertStaff, removeStaff } = useAuth();
  const [name, setName] = useState(staff?.name ?? '');
  const [role, setRole] = useState<StaffRole>(staff?.role ?? 'waiter');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (!name.trim()) {
      setError(t('admin.required'));
      return;
    }
    const creating = !staff;
    if ((creating || pin) && !/^\d{4}$/.test(pin)) {
      setError(t('admin.pinInvalid'));
      return;
    }
    await upsertStaff({
      ...(staff ? { id: staff.id } : {}),
      name: name.trim(),
      role,
      ...(pin ? { pin } : {}),
    });
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={staff ? t('admin.editStaff') : t('admin.newStaff')}
      footer={
        <div className="flex gap-2">
          {staff && (
            <DeleteButton
              onDelete={async () => {
                await removeStaff(staff.id);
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
        <Field label={t('admin.role')}>
          <select
            className={controlClass}
            value={role}
            onChange={(e) => setRole(e.target.value as StaffRole)}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {t(`roles.${r}`)}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label={t('admin.pin')}
          hint={staff ? t('admin.pinKeep') : undefined}
        >
          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            className={controlClass}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          />
        </Field>
        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
      </div>
    </Sheet>
  );
}
