import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Locale } from '@/lib/locale';
import { LocaleContext, translator, usePhoneLocale, type PhoneLocale } from './lib/i18n';
import { useNow } from './lib/time';
import { useMenu, MenuHost } from './ui/Menu';
import { NavStack } from './ui/NavStack';
import { SheetHost } from './ui/Sheet';
import { SwipeRowScope } from './ui/SwipeRow';
import { ConfirmHost } from './ui/Confirm';
import { ClubSubscriptionsProvider } from './lib/clubs';
import { GestureScope } from './lib/gesture';
import { StatusBar } from './ui/StatusBar';
import { TabBar, type TabItem } from './ui/TabBar';
import { GlassShown, remeasureGlass } from './ui/glass';
import { AssignmentMarksProvider, HomeScreen, RemindersProvider } from './screens/home/HomeScreen';
import { ClassTableScreen, ShownTableProvider, useTableChoice } from './screens/classtable/ClassTableScreen';
import { MailboxProvider, MailScreen } from './screens/mail/MailScreen';
import { LibraryScreen } from './screens/library/LibraryScreen';
import { MoreScreen } from './screens/more/MoreScreen';

type TabId = 'home' | 'classTable' | 'mail' | 'library' | 'more';

/** The app inside the phone frame; it runs in the phone's own document (see frame.ts). */
export default function PhoneApp({ locale, dark }: { locale: Locale; dark: boolean }) {
  const value = useMemo<PhoneLocale>(() => ({ locale, t: translator(locale) }), [locale]);
  return (
    <LocaleContext.Provider value={value}>
      <div className={dark ? 'td-ph-app td-ph-app--dark' : 'td-ph-app'} lang={locale === 'zh' ? 'zh-Hant' : 'en'}>
        <GestureScope>
          <MenuHost>
            <ConfirmHost>
              <ClubSubscriptionsProvider>
                <ShownTableProvider>
                  <MailboxProvider>
                    <AssignmentMarksProvider>
                      <RemindersProvider>
                        <SwipeRowScope>
                          <Tabs />
                        </SwipeRowScope>
                      </RemindersProvider>
                    </AssignmentMarksProvider>
                  </MailboxProvider>
                </ShownTableProvider>
              </ClubSubscriptionsProvider>
            </ConfirmHost>
          </MenuHost>
        </GestureScope>
      </div>
    </LocaleContext.Provider>
  );
}

function Tabs() {
  const now = useNow();
  const { t, locale } = usePhoneLocale();
  const [tab, setTab] = useState<TabId>('home');
  const openMenu = useMenu();
  const tables = useTableChoice();
  const tabRefs = useRef(new Map<TabId, HTMLDivElement>());
  // A tab shown again pictures the page behind its glass anew: it was hidden while others were in front.
  useEffect(() => remeasureGlass(tabRefs.current.get(tab)), [tab]);
  const tabs: TabItem<TabId>[] = [
    { id: 'home', label: t('feature_home_short'), icon: 'house' },
    { id: 'classTable', label: t('feature_class_table_short'), icon: 'classTable' },
    { id: 'mail', label: t('feature_school_mail_short'), icon: 'envelope' },
    { id: 'library', label: t('feature_library_short'), icon: 'books' },
    { id: 'more', label: t('feature_more_short'), icon: 'more' },
  ];
  const screens: Record<TabId, ReactNode> = {
    home: <HomeScreen />,
    classTable: <ClassTableScreen />,
    mail: <MailScreen />,
    library: <LibraryScreen />,
    more: <MoreScreen />,
  };
  return (
    <>
      {/* Pushed pages and sheets keep the text they opened with, so a language switch returns each
          tab to its root page, as iOS relaunches an app whose language changes. */}
      <SheetHost key={locale}>
        {tabs.map(({ id }) => (
          <div
            key={id}
            ref={(element) => {
              if (element) tabRefs.current.set(id, element);
              else tabRefs.current.delete(id);
            }}
            className="td-ph-tab"
            hidden={id !== tab}
            role="tabpanel"
          >
            <GlassShown.Provider value={id === tab}>
              <NavStack root={screens[id]} />
            </GlassShown.Provider>
          </div>
        ))}
        <TabBar
          tabs={tabs}
          selected={tab}
          onSelect={setTab}
          label={t('tab_editor_section_current_tabs')}
          menuTabs={['classTable']}
          onLongPress={(_, anchor) => openMenu(anchor, tables.menu(() => setTab('classTable')))}
        />
      </SheetHost>
      <StatusBar now={now} />
      <div className="td-ph-home-indicator" data-glass-skip="" />
    </>
  );
}
