import { BoxIcon, LogOutIcon, MonitorIcon, MoonIcon, SunIcon } from 'lucide-react';
import { useTheme } from 'next-themes';
import type { MeResponse } from '../../shared/api';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Props {
  me: MeResponse;
  onLogout: () => void;
}

export function AppHeader({ me, onLogout }: Props) {
  const { theme, setTheme } = useTheme();

  return (
    // Durchscheinende Leiste wie die Navigationsleiste in iOS: Inhalt scrollt sichtbar darunter durch
    <header className="sticky top-0 z-20 border-b border-border/70 bg-(--material-bar) backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-13 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <BoxIcon className="size-5 text-primary" strokeWidth={2.25} aria-hidden />
          <span className="text-[1.0625rem] font-semibold tracking-[-0.015em]">Druckwunsch</span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-9 gap-2 rounded-full pr-3 pl-1 text-foreground" aria-label="Konto und Darstellung">
              <Avatar className="size-7">
                <AvatarFallback className="bg-accent text-xs font-semibold text-foreground">{toInitials(me.name)}</AvatarFallback>
              </Avatar>
              <span className="hidden text-sm font-medium sm:inline">{me.name}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>
              <div className="font-medium">{me.name}</div>
              <div className="text-xs font-normal text-muted-foreground">
                {me.role === 'admin' ? 'Admin' : 'Familie'}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Darstellung</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={theme ?? 'system'} onValueChange={setTheme}>
              <DropdownMenuRadioItem value="light">
                <SunIcon /> Hell
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="dark">
                <MoonIcon /> Dunkel
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="system">
                <MonitorIcon /> System
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={onLogout}>
              <LogOutIcon /> Abmelden
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

function toInitials(name: string): string {
  const parts = name.split(' ').filter((part) => part !== '');
  const initials = parts.slice(0, 2).map((part) => [...part][0] ?? '');
  return initials.join('').toLocaleUpperCase('de-DE');
}
