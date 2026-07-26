import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '@/auth/useAuth';
import { homeFor } from '@/auth/roleHome';
import type { AuthedStaff } from '@/auth/directory';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Pill } from '@/components/ui/Pill';
import { cn } from '@/lib/cn';

const PIN_LENGTH = 4;

export function LoginPage() {
  const { t } = useTranslation();
  const { ready, staff, staffList, login, reloadStaff } = useAuth();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<AuthedStaff | null>(null);

  // Already signed in → go straight to the role's home.
  useEffect(() => {
    if (staff) navigate(homeFor(staff.role), { replace: true });
  }, [staff, navigate]);

  return (
    <main className="flex min-h-[100dvh] flex-col justify-center gap-6 p-6">
      <div className="text-center">
        <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-2xl shadow-card">
          🫒
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {t('app.name')}
        </h1>
      </div>

      {selected ? (
        <PinStep
          staff={selected}
          onBack={() => setSelected(null)}
          onSubmit={(pin) => login(selected.id, pin)}
          onSuccess={() => navigate(homeFor(selected.role), { replace: true })}
        />
      ) : (
        <StaffStep
          ready={ready}
          staffList={staffList}
          onPick={setSelected}
          onRetry={reloadStaff}
        />
      )}
    </main>
  );
}

const ROLE_TONE = {
  waiter: 'primary',
  kitchen: 'accent',
  admin: 'neutral',
} as const;

function StaffStep({
  ready,
  staffList,
  onPick,
  onRetry,
}: {
  ready: boolean;
  staffList: AuthedStaff[];
  onPick: (s: AuthedStaff) => void;
  onRetry: () => void;
}) {
  const { t } = useTranslation();

  if (!ready) {
    return <p className="text-center text-muted">{t('common.loading')}</p>;
  }
  if (staffList.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3">
        <p className="text-center text-muted">{t('auth.loadError')}</p>
        <Button variant="secondary" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="px-1 text-sm font-medium text-muted">
        {t('auth.chooseStaff')}
      </p>
      {staffList.map((s) => (
        <button key={s.id} onClick={() => onPick(s)} className="text-left">
          <Card className="flex items-center justify-between p-4 transition hover:border-primary/40 hover:shadow-pop">
            <span className="font-semibold">{s.name}</span>
            <Pill tone={ROLE_TONE[s.role]}>{t(`roles.${s.role}`)}</Pill>
          </Card>
        </button>
      ))}
    </div>
  );
}

function PinStep({
  staff,
  onBack,
  onSubmit,
  onSuccess,
}: {
  staff: AuthedStaff;
  onBack: () => void;
  onSubmit: (pin: string) => Promise<boolean>;
  onSuccess: () => void;
}) {
  const { t } = useTranslation();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const press = (digit: string) => {
    if (busy || pin.length >= PIN_LENGTH) return;
    const next = pin + digit;
    setError(false);
    setPin(next);
    if (next.length === PIN_LENGTH) {
      setBusy(true);
      void onSubmit(next).then((ok) => {
        if (ok) {
          onSuccess();
        } else {
          setError(true);
          setPin('');
          setBusy(false);
        }
      });
    }
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="text-center">
        <p className="text-lg font-semibold">
          {t('auth.enterPinFor', { name: staff.name })}
        </p>
        <p className="text-sm text-muted">{t('auth.enterPin')}</p>
      </div>

      <div className="flex gap-3" aria-hidden="true">
        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
          <span
            key={i}
            className={cn(
              'h-4 w-4 rounded-full border-2 transition',
              i < pin.length
                ? 'border-primary bg-primary'
                : 'border-border bg-transparent',
              error && 'border-danger',
            )}
          />
        ))}
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {t('auth.wrongPin')}
        </p>
      )}

      <div className="grid w-full max-w-xs grid-cols-3 gap-3">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <PinKey key={d} label={d} onClick={() => press(d)} disabled={busy} />
        ))}
        <PinKey
          label="←"
          onClick={onBack}
          variant="ghost"
          ariaLabel={t('common.back')}
        />
        <PinKey label="0" onClick={() => press('0')} disabled={busy} />
        <PinKey
          label="⌫"
          onClick={() => setPin((p) => p.slice(0, -1))}
          variant="ghost"
          disabled={busy}
        />
      </div>
    </div>
  );
}

function PinKey({
  label,
  onClick,
  disabled,
  variant = 'secondary',
  ariaLabel,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'secondary' | 'ghost';
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel ?? label}
      className={cn(
        'flex h-16 items-center justify-center rounded-2xl text-2xl font-semibold transition active:scale-95 disabled:opacity-40',
        variant === 'secondary'
          ? 'border border-border bg-surface hover:bg-surface-2'
          : 'text-muted hover:bg-surface-2',
      )}
    >
      {label}
    </button>
  );
}
