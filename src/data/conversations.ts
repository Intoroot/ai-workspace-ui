import { uid } from '../lib/utils'
import type { Conversation, Message } from '../types'

const HOUR = 3_600_000
const DAY = 24 * HOUR

const user = (text: string): Message => ({ id: uid(), role: 'user', versions: [text], current: 0, status: 'done' })
const ai = (text: string, modelId = 'intoroot-pro'): Message => ({
  id: uid(),
  role: 'assistant',
  versions: [text],
  current: 0,
  status: 'done',
  modelId,
})

const chat = (title: string, age: number, messages: Message[], pinned = false): Conversation => ({
  id: uid(),
  title,
  updatedAt: Date.now() - age,
  pinned,
  messages,
})

/** Sample history. Dates are relative to now, so the sidebar always looks current. */
export const seedConversations = (): Conversation[] => [
  chat(
    'Brand voice guide',
    3 * DAY,
    [
      user('Summarize our brand voice in a few rules the whole team can remember.'),
      ai(`Four rules cover most of what you shared:

1. **Say the useful thing first.** Lead with what the reader can do now.
2. **Write like a colleague.** Contractions are fine. Slogans are not.
3. **Be exact.** "Exports in about 10 seconds" beats "lightning fast".
4. **Own mistakes plainly.** Say what broke, who it affected and what happens next.

| Instead of | Write |
| --- | --- |
| Leverage our powerful editor | Edit your notes in one place |
| We apologize for any inconvenience | Sync was down for 40 minutes. Your notes are safe. |`),
    ],
    true,
  ),
  chat('Speed up the orders query', 10 * 60_000, [
    user('This query takes 4 seconds on 6 million rows. Can an index help?\n\nSELECT * FROM orders WHERE customer_id = 812 AND status = \'open\' ORDER BY created_at DESC LIMIT 20'),
    ai(`Yes. Without a matching index, Postgres may read far more rows than it returns and then sort them. One index can cover both filters and the sort:

\`\`\`sql
CREATE INDEX CONCURRENTLY idx_orders_customer_status_created
  ON orders (customer_id, status, created_at DESC);
\`\`\`

**The column order matters.** The two equality filters come first, so the matching rows sit together, already sorted by date. Postgres can then read 20 rows and stop.

\`CONCURRENTLY\` lets writes continue while the index builds. It takes longer and can't run inside a transaction.

Check the result with:

\`\`\`sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders
WHERE customer_id = 812 AND status = 'open'
ORDER BY created_at DESC
LIMIT 20;
\`\`\`

You want to see an \`Index Scan\` and no separate \`Sort\` step.`),
    user('Most orders are closed. Does that change anything?'),
    ai(`It does. If you mainly query open orders, use a **partial index** that stores only those rows:

\`\`\`sql
CREATE INDEX CONCURRENTLY idx_orders_open
  ON orders (customer_id, created_at DESC)
  WHERE status = 'open';
\`\`\`

It is much smaller, so it stays in memory more easily and adds less work to each write. The limit is that queries for other statuses can't use it.

- **Only open orders are queried often:** use the partial index.
- **Every status is queried:** keep the first index.`),
  ]),
  chat('Welcome email for trial users', 35 * 60_000, [
    user('Write a welcome email for people who start a free trial. Friendly, under 80 words.'),
    ai(
      `**Subject:** Your first note is one minute away

Hi [First name],

Welcome to Intoroot. The best way to see if it fits is to bring in something real, so start by importing one document you're working on today.

From there you can tag it, share it and find it again in seconds.

Your trial runs for 14 days, and we don't need a card. If you get stuck, reply here and one of us will help.

The Intoroot Team`,
      'intoroot-swift',
    ),
  ]),
  chat('Action items from Monday sync', DAY, [
    user('Pull the action items out of these notes: Priya to finish the export fix by Wed. We agreed to move the beta to the 14th. Tom will email the beta group. Someone needs to update the help page, maybe Lea?'),
    ai(`### Action items

| Task | Owner | Due |
| --- | --- | --- |
| Finish the export fix | Priya | Wednesday |
| Email the beta group about the new date | Tom | Not set |
| Update the help page | Lea, to confirm | Not set |

**Decision:** the beta moves to the 14th.

Two things are still open. Lea hasn't confirmed the help page, and Tom's email needs a deadline before the 14th.`),
  ]),
  chat('Rename photos by date taken', DAY + 2 * HOUR, [
    user('I need a Python script that renames photos to the date they were taken.'),
    ai(`This script reads each photo's EXIF date and renames the file. It needs Pillow, which you can install with \`pip install pillow\`.

\`\`\`python
from datetime import datetime
from pathlib import Path

from PIL import Image

DATE_TAKEN = 36867  # EXIF tag "DateTimeOriginal"
EXIF_IFD = 0x8769


def rename_photos(folder: str, dry_run: bool = True) -> None:
    for path in sorted(Path(folder).glob("*.jpg")):
        with Image.open(path) as image:
            taken = image.getexif().get_ifd(EXIF_IFD).get(DATE_TAKEN)
        if not taken:
            print(f"Skipped {path.name}: no date")
            continue

        date = datetime.strptime(taken, "%Y:%m:%d %H:%M:%S")
        target = path.with_name(f"{date:%Y-%m-%d_%H%M%S}.jpg")
        if target.exists():
            print(f"Skipped {path.name}: {target.name} exists")
            continue

        print(f"{path.name} -> {target.name}")
        if not dry_run:
            path.rename(target)


rename_photos("photos")
\`\`\`

It starts in **dry run** mode, so it only prints what it would do. When the list looks right, pass \`dry_run=False\`.`),
  ]),
  chat('Name ideas for a budgeting app', 3 * DAY + HOUR, [
    user('Give me name ideas for a calm, simple budgeting app.'),
    ai(
      `Here are six, grouped by the feeling they lead with.

**Calm**
- **Stillwater:** steady and unhurried
- **Evenly:** suggests balance without mentioning money

**Clear**
- **Plainsum:** says simple and money in one word
- **Tally:** short and familiar, but probably crowded

**Homely**
- **Larder:** money as something you stock and look after
- **Pocketbook:** warm and a little nostalgic

My pick is **Evenly**. It's easy to say and it describes the result people want. I haven't checked trademarks or domains, so do that before you commit.`,
      'intoroot-swift',
    ),
  ]),
  chat('Explain embeddings simply', 5 * DAY, [
    user('Explain vector embeddings to someone who has never written code.'),
    ai(
      `Think of a huge map where every word, sentence or picture has a place. Things with similar meanings sit close together. "Puppy" is near "dog", and both are far from "invoice".

An **embedding** is the set of coordinates for one of those places. A paper map needs two numbers. These maps use hundreds or thousands, because meaning varies in many ways at once.

This is why a search for *"how do I get my money back"* can find a page titled *"Refund policy"*. The two share almost no words, but they sit close together on the map.`,
      'intoroot-reason',
    ),
  ]),
  chat('Release notes for 2.4', 12 * DAY, [
    user('Turn this into release notes: faster exports, fixed login loop on Safari, new keyboard shortcuts.'),
    ai(`## Version 2.4

**New**
- Keyboard shortcuts for creating, searching and archiving notes. Press \`?\` to see them all.

**Improved**
- Exports finish faster, especially for large workspaces.

**Fixed**
- Safari no longer sends you back to the login page after you sign in.`),
  ]),
]
