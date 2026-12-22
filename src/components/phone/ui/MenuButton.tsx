import type { ReactNode } from 'react';
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from '@/components/liquid-glass/glass-dropdown-menu';
import { GlassMenuCheckboxItem, GlassMenuRadioGroup, GlassMenuRadioItem } from '@/components/liquid-glass/glass-menu';
import { Icon } from './Icon';
import type { MenuEntry } from './Menu';

type Action = Exclude<MenuEntry, 'divider'>;

/**
 * A button that opens a menu, as the kit's GlassDropdownMenu does it ("A list that stretches out
 * of its button", liquidglass.onemorethink.dev/docs/dropdown-menu): the list swells out of the
 * whole button, holds on by a neck that stretches and snaps, the items arrive one after another,
 * and closing plays it backwards. Used as documented, with no `over`. The list lines up with the
 * button's end (`align`): out of a button at the top right it stretches down and to the left.
 *
 * At the kit's `quick` tempo, the same motion played faster, as an iOS menu: the list is out by
 * about 250 ms and its last item in by about 370 (450 and 780 at the default tempo), and a tap
 * outside has it gone in under 300.
 *
 * Entries are the mock's own (`MenuEntry`): an icon leads an action's label, as in the kit's
 * menus. A `checked` entry is the kit's checkbox item (a setting turned on or off,
 * `menuitemcheckbox`), or with `checks="radio"` its radio item (one choice among the menu's, as
 * whose table is shown, `menuitemradio`): each shows its state with the kit's own mark, and a
 * choice closes the menu, as on iOS.
 */
export function MenuButton({
  label,
  entries,
  children,
  align = 'end',
  checks = 'checkbox',
  className,
}: {
  /** What the button does, for a screen reader (its face is a symbol). */
  label?: string;
  entries: MenuEntry[];
  /** The button's face: the ⋯ symbol by default. */
  children?: ReactNode;
  align?: 'start' | 'center' | 'end';
  checks?: 'checkbox' | 'radio';
  className?: string;
}) {
  const action = (entry: Action, key: number) => (
    <GlassDropdownMenuItem key={key} destructive={entry.destructive} onSelect={entry.onSelect}>
      {entry.icon ? <Icon name={entry.icon} /> : null}
      <span className="td-ph-kit-menu-label">{entry.label}</span>
    </GlassDropdownMenuItem>
  );
  const checkbox = (entry: Action, key: number) => (
    <GlassMenuCheckboxItem key={key} value={String(key)} checked={entry.checked} onCheckedChange={() => entry.onSelect()} closeOnSelect>
      <span className="td-ph-kit-menu-label">{entry.label}</span>
    </GlassMenuCheckboxItem>
  );

  const items: ReactNode[] = [];
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index];
    if (entry === 'divider') {
      items.push(<GlassDropdownMenuSeparator key={index} />);
    } else if (entry.checked === undefined) {
      items.push(action(entry, index));
    } else if (checks === 'checkbox') {
      items.push(checkbox(entry, index));
    } else {
      // The run of choices that share one value.
      const first = index;
      const run: { entry: Action; at: number }[] = [];
      while (index < entries.length) {
        const next = entries[index];
        if (next === 'divider' || next.checked === undefined) break;
        run.push({ entry: next, at: index });
        index++;
      }
      index--;
      const chosen = run.find(({ entry: choice }) => choice.checked);
      items.push(
        <GlassMenuRadioGroup
          key={first}
          value={chosen ? String(chosen.at) : ''}
          onValueChange={(value: string) => run.find(({ at }) => String(at) === value)?.entry.onSelect()}
        >
          {run.map(({ entry: choice, at }) => (
            <GlassMenuRadioItem key={at} value={String(at)} closeOnSelect>
              <span className="td-ph-kit-menu-label">{choice.label}</span>
            </GlassMenuRadioItem>
          ))}
        </GlassMenuRadioGroup>
      );
    }
  }

  return (
    <GlassDropdownMenu tempo="quick">
      <GlassDropdownMenuTrigger aria-label={label} className={['td-ph-menu-button', className ?? ''].filter(Boolean).join(' ')}>
        {children ?? <Icon name="dots" />}
      </GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent align={align} className="td-ph-kit-menu">
        {items}
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  );
}
