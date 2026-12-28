import { useState, type FormEvent } from 'react';
import { AlertCircleIcon, BoxIcon, Loader2Icon } from 'lucide-react';
import type { MeResponse } from '../../shared/api';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { login } from '../apiClient';

/** Schlüssel für den zuletzt verwendeten Namen im localStorage */
const LAST_NAME_KEY = 'druckwunsch:lastName';

interface Props {
  onLoggedIn: (me: MeResponse) => void;
}

export function LoginPage({ onLoggedIn }: Props) {
  const [name, setName] = useState(() => readLastName());
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const me = await login({ name, code });
      writeLastName(name);
      onLoggedIn(me);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Anmeldung fehlgeschlagen');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-16 items-center justify-center rounded-[1.125rem] bg-primary text-primary-foreground shadow-floating">
            <BoxIcon className="size-8" strokeWidth={1.75} />
          </div>
          <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.022em]">Druckwunsch</h1>
          <p className="max-w-xs text-[0.9375rem] text-muted-foreground">
            Wünsch dir ein Modell von MakerWorld, ich drucke es für dich.
          </p>
        </div>
        <Card className="py-5">
          <CardContent className="px-5">
            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <div className="grid gap-2">
                <Label htmlFor="login-name">Dein Name</Label>
                <Input
                  id="login-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="nickname"
                  placeholder="z.B. Oma"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="login-code">Familien-Code</Label>
                <Input
                  id="login-code"
                  type="password"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              {error !== null && (
                <Alert variant="destructive">
                  <AlertCircleIcon />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader2Icon className="animate-spin" />}
                Anmelden
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function readLastName(): string {
  try {
    return localStorage.getItem(LAST_NAME_KEY) ?? '';
  } catch {
    return '';
  }
}

function writeLastName(name: string): void {
  try {
    localStorage.setItem(LAST_NAME_KEY, name.trim());
  } catch {
    // Ohne localStorage muss der Name beim nächsten Mal eben neu eingegeben werden.
  }
}
