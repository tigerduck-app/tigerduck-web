# Phone mock icons

The phone mock (`src/components/phone`) draws the TigerDuck iOS app's own **SF Symbols**.
xinshou approved using SF Symbols in the mock on **2026-12-12**, under Apple's SF Symbols license
(the mock shows mockups of the app's own UI). They are not used anywhere else on the site.

## How they are made

- `src/components/phone/ui/sf-symbols.json` maps each mock icon name to an SF Symbol and a weight,
  at one point size (60).
- `swift scripts/render-sf-symbols.swift` (macOS, uses the symbols installed with the system;
  nothing to install) renders each symbol to `src/components/phone/assets/sf/<symbol>.png`, white
  on clear (gray + alpha), and writes each symbol's size in points to `ui/sf-sizes.json`.
- `ui/Icon.tsx` draws an icon as an inline SVG: a rect in the text colour, masked by the symbol
  (embedded). Its box is the symbol's own size at the element's font size, so a `font-size` of
  20px draws the symbol as SF would at 20 pt and icons line up with each other as in the app.
  Inline SVG (not a CSS mask) because the liquid glass pictures inline SVG: a lens over an icon
  shows the icon.
- Point sizes in the mock, measured from the app's iPhone screenshots: tab bar 20, back and close
  18, menu buttons (⋯) and the mail filter 15 (accent colour), compose 20, swipe actions 20.

To change an icon: edit `sf-symbols.json`, run the script, commit the PNGs and `sf-sizes.json`.
63 symbols, about 75 KB of PNG in all (about 100 KB as base64), embedded in the phone page's script.

## Icons

| Mock icon | SF Symbol | Weight | Asset (points at 60) | Used in the mock | Where the iOS app uses it |
| --- | --- | --- | --- | --- | --- |
| `archive` | `archivebox.fill` | semibold | `assets/sf/archivebox.fill.png` (75 × 66) | home/HomeScreen | UpcomingAssignmentsView (ignore swipe) |
| `download` | `arrow.down.circle` | regular | `assets/sf/arrow.down.circle.png` (70 × 70) | moodle/FileRows | MoodleFileRow (download mark) |
| `swap` | `arrow.left.arrow.right` | semibold | `assets/sf/arrow.left.arrow.right.png` (73 × 81) | classtable/ClassTableScreen, home/TimeMachine | TimetableSoloCell (room changed) |
| `external` | `arrow.up.right` | semibold | `assets/sf/arrow.up.right.png` (60 × 56) | more/InfoSystemPage | InformationSystemView rows |
| `undo` | `arrow.uturn.backward` | semibold | `assets/sf/arrow.uturn.backward.png` (72 × 67) | home/HomeScreen | UpcomingAssignmentsView (undo swipes) |
| `reply` | `arrowshape.turn.up.left` | regular | `assets/sf/arrowshape.turn.up.left.png` (75 × 64) | mail/ComposeSheet, mail/MailMessagePage, mail/MailScreen | MailRowActions / MailMessageToolbar (reply) |
| `forward` | `arrowshape.turn.up.right` | regular | `assets/sf/arrowshape.turn.up.right.png` (75 × 64) | mail/ComposeSheet, mail/MailMessagePage, mail/MailScreen | MailRowActions (forward) |
| `books` | `books.vertical.fill` | regular | `assets/sf/books.vertical.fill.png` (86 × 76) | PhoneApp, more/InfoSystemPage, more/MoreScreen | AppFeature.library (tab, More); LibraryView |
| `chats` | `bubble.left.and.bubble.right` | regular | `assets/sf/bubble.left.and.bubble.right.png` (100 × 77) | course/CourseSheet, moodle/MoodlePeople | MoodleCourseSection / MoodleForumsView (forums) |
| `bubble` | `bubble.left.fill` | regular | `assets/sf/bubble.left.fill.png` (80 × 71) | classtable/ClassTableScreen | TimetableSoloCell (note) |
| `buildings` | `building.2.fill` | regular | `assets/sf/building.2.fill.png` (72 × 87) | more/EmptyClassroomPage, more/InfoSystemPage, more/MoreScreen | AppFeature.emptyClassroom |
| `bank` | `building.columns.fill` | regular | `assets/sf/building.columns.fill.png` (81 × 73) | more/InfoSystemPage, more/MoreScreen | AppFeature.informationSystem |
| `calendar` | `calendar` | regular | `assets/sf/calendar.png` (74 × 64) | classtable/ClassTableScreen, more/MoreScreen | AppFeature.calendar; ClassTableHeaderMenu (export .ics) |
| `classTable` | `calendar.day.timeline.left` | regular | `assets/sf/calendar.day.timeline.left.png` (89 × 65) | PhoneApp, classtable/ClassTableScreen, more/MoreScreen | AppFeature.classTable (tab, More) |
| `chartLine` | `chart.bar` | regular | `assets/sf/chart.bar.png` (90 × 66) | course/CourseSheet, more/ScoresPage | MoodleCourseSection (grades); SemesterSection |
| `chart` | `chart.bar.fill` | regular | `assets/sf/chart.bar.fill.png` (89 × 65) | more/MoreScreen | AppFeature.gpa |
| `check` | `checkmark` | semibold | `assets/sf/checkmark.png` (68 × 62) | more/ScoresPage, ui/Menu | menu check (system) |
| `checkCircle` | `checkmark.circle.fill` | semibold | `assets/sf/checkmark.circle.fill.png` (72 × 72) | classtable/ClubsSheet, home/HomeScreen, home/TimeMachine | UpcomingAssignmentsView (mark complete swipe) |
| `chevronDown` | `chevron.down` | semibold | `assets/sf/chevron.down.png` (68 × 41) | more/ScoresPage | SemesterSection; MoodleCourseSection |
| `back` | `chevron.left` | semibold | `assets/sf/chevron.left.png` (46 × 63) | more/CalendarPage, ui/Page | system back button; MonthCalendarView |
| `chevron` | `chevron.right` | semibold | `assets/sf/chevron.right.png` (46 × 63) | course/CourseSheet, moodle/MoodlePeople, more/CalendarPage, ui/controls | list disclosure (system); MonthCalendarView |
| `chevronUpDown` | `chevron.up.chevron.down` | semibold | `assets/sf/chevron.up.chevron.down.png` (58 × 71) | classtable/ClassTableScreen | ClassTableSemesterBar (semester and owner pickers) |
| `fileOther` | `doc.fill` | regular | `assets/sf/doc.fill.png` (65 × 73) | moodle/FileRows | MoodleFileKind.other |
| `copy` | `doc.on.doc` | regular | `assets/sf/doc.on.doc.png` (75 × 84) | classtable/ClassTableScreen, course/CourseSheet | BrowserBar (copy); the mock's course code copy |
| `filePdf` | `doc.richtext.fill` | regular | `assets/sf/doc.richtext.fill.png` (65 × 73) | moodle/FileRows | MoodleFileRow (PDF) |
| `doc` | `doc.text` | regular | `assets/sf/doc.text.png` (65 × 73) | course/CourseSheet, moodle/FileRows, moodle/MoodlePages, more/InfoSystemPage | MoodleCourseSection (materials) |
| `fileDoc` | `doc.text.fill` | regular | `assets/sf/doc.text.fill.png` (65 × 73) | moodle/FileRows | MoodleFileRow / CourseDetailSheet |
| `fileZip` | `doc.zipper` | regular | `assets/sf/doc.zipper.png` (65 × 78) | moodle/FileRows | MoodleFileRow (archive) |
| `dots` | `ellipsis` | medium | `assets/sf/ellipsis.png` (66 × 22) | classtable/ClassTableScreen, home/HomeScreen, library/LibraryScreen, mail/MailScreen | HeaderMenuButton (every page's ⋯ menu) |
| `dotsCircle` | `ellipsis.circle` | semibold | `assets/sf/ellipsis.circle.png` (72 × 72) | mail/MailScreen | MailRowActions.more; MailMessageToolbar |
| `more` | `ellipsis.circle.fill` | regular | `assets/sf/ellipsis.circle.fill.png` (70 × 70) | PhoneApp | AppFeature.more (tab) |
| `envelopeBadge` | `envelope.badge` | regular | `assets/sf/envelope.badge.png` (91 × 70) | mail/MailScreen | MailRowActions (mark unread) |
| `envelope` | `envelope.fill` | regular | `assets/sf/envelope.fill.png` (86 × 61) | PhoneApp, more/MoreScreen | AppFeature.schoolMail (tab, More); MailListHeader |
| `envelopeOpen` | `envelope.open` | regular | `assets/sf/envelope.open.png` (86 × 78) | mail/MailScreen | MailRowActions (mark read); BulletinRows |
| `eyeSlash` | `eye.slash.fill` | regular | `assets/sf/eye.slash.fill.png` (92 × 72) | mail/MailMessagePage | (none in the app: the mock's password warning) |
| `flag` | `flag.fill` | regular | `assets/sf/flag.fill.png` (68 × 68) | mail/MailScreen | MailRowView; MailRowActions (flag) |
| `folder` | `folder` | regular | `assets/sf/folder.png` (82 × 64) | course/CourseSheet, mail/MailMessagePage, moodle/MoodlePages | MailRowActions.move; MoodleCourseSection |
| `gear` | `gearshape.fill` | medium | `assets/sf/gearshape.fill.png` (73 × 73) | more/MoreScreen | MoreView (settings) |
| `graduation` | `graduationcap.fill` | regular | `assets/sf/graduationcap.fill.png` (94 × 81) | more/ScoresPage | StudentHeaderCard |
| `house` | `house.fill` | regular | `assets/sf/house.fill.png` (85 × 72) | PhoneApp, more/MoreScreen | AppFeature.home (tab, More) |
| `filter` | `line.3.horizontal.decrease.circle` | medium | `assets/sf/line.3.horizontal.decrease.circle.png` (71 × 71) | mail/MailScreen | UnreadFilterButton (off) |
| `filterOn` | `line.3.horizontal.decrease.circle.fill` | medium | `assets/sf/line.3.horizontal.decrease.circle.fill.png` (71 × 71) | mail/MailScreen | UnreadFilterButton (on) |
| `link` | `link` | regular | `assets/sf/link.png` (76 × 76) | moodle/MoodlePages | MoodleFileRow (link) |
| `megaphoneLine` | `megaphone` | regular | `assets/sf/megaphone.png` (81 × 73) | course/CourseSheet | MoodleCourseSection (announcements) |
| `megaphone` | `megaphone.fill` | regular | `assets/sf/megaphone.fill.png` (81 × 73) | more/BulletinsPage, more/MoreScreen | AppFeature.announcements |
| `minusCircle` | `minus.circle` | regular | `assets/sf/minus.circle.png` (70 × 70) | classtable/ClubsSheet | ClubSubscribeSheet (unsubscribe) |
| `hash` | `number` | regular | `assets/sf/number.png` (68 × 68) | more/ScoresPage | SemesterSection (credits pill) |
| `paperclip` | `paperclip` | regular | `assets/sf/paperclip.png` (70 × 77) | mail/MailMessagePage, mail/MailScreen, moodle/MoodlePages | MailRowView; MoodleDiscussionCard |
| `send` | `paperplane.fill` | medium | `assets/sf/paperplane.fill.png` (74 × 73) | mail/ComposeSheet | MailSendHoldBar (send) |
| `pencil` | `pencil` | regular | `assets/sf/pencil.png` (61 × 58) | home/HomeScreen | HomeTitleBar (Edit Home) |
| `people` | `person.2` | regular | `assets/sf/person.2.png` (97 × 69) | classtable/ClassTableScreen, course/CourseSheet, more/ScoresPage | ClassTableHeaderMenu (clubs); MoodleCourseSection (members) |
| `person` | `person.crop.circle.fill` | regular | `assets/sf/person.crop.circle.fill.png` (70 × 70) | more/InfoSystemPage | (none in the app: the mock's information-system tile) |
| `pin` | `pin.fill` | regular | `assets/sf/pin.fill.png` (69 × 79) | moodle/MoodlePages, moodle/MoodlePeople | MoodleDiscussionCard (pinned) |
| `fileSlides` | `play.rectangle.on.rectangle.fill` | regular | `assets/sf/play.rectangle.on.rectangle.fill.png` (88 × 74) | moodle/FileRows | MoodleFileKind.presentation |
| `plus` | `plus` | regular | `assets/sf/plus.png` (64 × 59) | classtable/ClassTableScreen | ClassTableHeaderMenu (add course) |
| `plusCircle` | `plus.circle` | regular | `assets/sf/plus.circle.png` (70 × 70) | classtable/ClubsSheet | AddCourseSheet |
| `qr` | `qrcode` | regular | `assets/sf/qrcode.png` (69 × 64) | classtable/ClassTableScreen, library/LibraryScreen | ClassTableHeaderMenu / ClassTableSwitcher (share) |
| `sparkle` | `sparkles` | regular | `assets/sf/sparkles.png` (67 × 77) | more/InfoSystemPage | (none in the app: the mock's information-system tile) |
| `compose` | `square.and.pencil` | medium | `assets/sf/square.and.pencil.png` (75 × 74) | mail/MailScreen | MailListHeader (compose) |
| `fileSheet` | `tablecells.fill` | regular | `assets/sf/tablecells.fill.png` (85 × 64) | moodle/FileRows | MoodleFileKind.spreadsheet |
| `trash` | `trash` | regular | `assets/sf/trash.png` (66 × 76) | mail/MailMessagePage, mail/MailScreen | MailRowActions.trash |
| `trashFill` | `trash.fill` | semibold | `assets/sf/trash.fill.png` (68 × 77) | mail/MailScreen | mail row swipe (delete) |
| `close` | `xmark` | medium | `assets/sf/xmark.png` (62 × 58) | more/ScoresPage, ui/Page | sheet close (system) |

The three marked "none in the app" are on the mock's information-system page, whose tiles the
app does not have (the app lists the portal's links in chips and rows); they are the closest SF
Symbols to the tiles' meaning.

## Other details matched to the app's screenshots

- The ⋯ menu buttons (Home, Class table, Library, Mail) and the mail filter are accent-coloured,
  as in the app; back and close stay the label colour.
- School Mail's header is two glass circles, the unread filter (it fills while on) and the list's
  ⋯ menu, as the app's `MailListHeader`; search is no longer a header button (the app reveals it
  by pulling the list).
- The class table's semester and owner pickers use `chevron.up.chevron.down`, and the owner
  picker names whose table it is (student ID · credits), as the app's `ClassTableSemesterBar`.
- The time machine's cards show the time range with an en dash (`09:10–12:10`) and another day
  as the app's `M/d (EEEEE)` (`11/23 (M)`, `11/23 (一)`).
- The tab bar's symbols sit in one fixed-height slot, so the labels share a line.
- A Moodle assignment is laid out as the app's `MoodleAssignmentView`: the course over the title,
  a card with the due day on a calendar tile (`Nov` / `24`), `Tue 23:59` and the time left (orange
  while it is not handed in, red once overdue), the description without a card, the attachments,
  a rule, the submission under its badge (`○ Not submitted yet`, `✓ Submitted 2 days early`), its
  `Draft · Fri, Nov 20 at 21:40` line and text, and "Submit on Moodle" floating over the tab bar.
- Moodle files are the app's `MoodleFileRow`: the kind's symbol in its colour (PDF red, slides
  orange, sheets green, archives grey), the name, `MM/dd · 2 KB · PDF` under it, and the
  `arrow.down.circle` download mark. Sizes are written as `ByteCountFormatter` does (`2 KB`,
  `284 bytes`).

Not changed (noted for later): the app's class-table blocks carry a small Moodle `book` badge;
the information-system page's layout differs from the app's; demo data (dates, names) differ.
