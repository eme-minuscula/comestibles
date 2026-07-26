import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';

/** Two-tap delete: first tap arms, second confirms. */
export function DeleteButton({
  onDelete,
  disabled,
}: {
  onDelete: () => Promise<void> | void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const [armed, setArmed] = useState(false);

  if (armed) {
    return (
      <Button variant="danger" onClick={() => void onDelete()}>
        {t('admin.confirmDelete')}
      </Button>
    );
  }
  return (
    <Button
      variant="secondary"
      disabled={disabled}
      onClick={() => setArmed(true)}
    >
      {t('admin.delete')}
    </Button>
  );
}
