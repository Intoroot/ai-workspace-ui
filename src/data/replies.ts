/**
 * Mock answers. The first entry whose `match` fits the message is used.
 * Each extra version is shown when the user regenerates the response.
 */
export const scriptedReplies: { match: RegExp; versions: string[] }[] = [
  {
    match: /search box|old query|stale|race condition/i,
    versions: [
      `This is a race condition. Each keystroke starts a request, and a slow early response can land after a fast later one and overwrite it.

Cancel the previous request whenever the query changes:

\`\`\`tsx
useEffect(() => {
  const controller = new AbortController()

  async function search() {
    try {
      const url = \`/api/search?q=\${encodeURIComponent(query)}\`
      const res = await fetch(url, { signal: controller.signal })
      setResults(await res.json())
    } catch (error) {
      // An aborted request is expected, so ignore it
      if (!controller.signal.aborted) setError(error)
    }
  }

  search()
  return () => controller.abort()
}, [query])
\`\`\`

**Why it works:** React runs the cleanup function before the next effect, so only the newest request can call \`setResults\`.

Two improvements once this is in place:

1. **Debounce the query** by about 250 ms, so you send one request per pause instead of one per letter.
2. **Keep the old results on screen** while loading, so the list doesn't flicker.

Want me to turn this into a reusable \`useSearch\` hook?`,
      `The quickest fix is to ignore any response that is no longer current. It needs only one extra variable:

\`\`\`tsx
useEffect(() => {
  let current = true

  fetchResults(query).then((data) => {
    if (current) setResults(data)
  })

  return () => {
    current = false
  }
}, [query])
\`\`\`

When \`query\` changes, the cleanup sets \`current\` to \`false\` for the older request, so its late response is dropped.

The trade-off is that old requests still run to the end. If your search endpoint is expensive, cancel them with an \`AbortController\` instead.`,
    ],
  },
  {
    match: /signups|activation/i,
    versions: [
      `Start with **where the new signups came from**. When volume rises and activation falls together, the usual cause is a change in who is arriving, not a change in the product.

### Check in this order

| Step | Question | What it would tell you |
| --- | --- | --- |
| 1 | Did one channel drive the growth? | A new campaign brought less qualified people |
| 2 | Did activation fall in every channel? | If yes, the product or onboarding changed |
| 3 | Which onboarding step loses the most people? | Where to focus the fix |
| 4 | Did anything ship last month? | A likely cause to roll back or test |

### How to read the result

- **Only the new channel is low:** your core funnel is healthy. Adjust the campaign's targeting or its landing page.
- **Every channel is low:** compare onboarding completion week by week and look for the date it dropped.

> Look at the number of activated users as well as the rate. If the count still grew, the month may be better than the percentage suggests.

If you paste signups and activations by channel, I can work through the split with you.`,
      `Look at **activation by signup channel** first. One cut of the data separates the two likely stories:

- **The mix changed.** A new source sent many people who were never a good fit.
- **The experience changed.** Something in onboarding got slower, harder or broken.

This query gives you the split:

\`\`\`sql
SELECT
  channel,
  COUNT(*) AS signups,
  COUNT(activated_at) AS activated,
  ROUND(100.0 * COUNT(activated_at) / COUNT(*), 1) AS activation_rate
FROM users
WHERE created_at >= DATE '2026-11-01'
  AND created_at < DATE '2026-12-01'
GROUP BY channel
ORDER BY signups DESC;
\`\`\`

Run it for the month before as well, then compare the two side by side.`,
    ],
  },
  {
    match: /launch plan|two-week|product idea/i,
    versions: [
      `Here is a two-week plan for three people. I assumed one designer, one engineer and one person on marketing and support.

### Week 1: decide and build

1. **Day 1:** Write one sentence that says who it is for and what it replaces. Cut every feature that doesn't serve it.
2. **Day 2:** Talk to five likely users. Show a sketch, not a pitch.
3. **Days 3 to 5:** Build the single most important flow from start to finish.

### Week 2: test and launch

1. **Days 6 and 7:** Give it to ten people and watch three of them use it.
2. **Day 8:** Fix only what stopped someone from finishing.
3. **Day 9:** Prepare the launch post, a one-minute demo and a help page.
4. **Day 10:** Launch in the morning and keep the afternoon free for replies.

### Who owns what

| Person | Week 1 | Week 2 |
| --- | --- | --- |
| Designer | Main flow, sketches | Demo, launch visuals |
| Engineer | Working build | Fixes, analytics |
| Marketing | User interviews | Launch post, support |

**The biggest risk is scope.** If day 5 ends without a working flow, cut a feature and keep the date.`,
    ],
  },
  {
    match: /prices|price|email/i,
    versions: [
      `**Subject:** Our prices are changing on March 1

Hi [First name],

On March 1, the price of your plan will go from **$24 to $29 per month**.

We haven't raised prices since 2023. Since then we've added shared workspaces, faster exports and weekend support, and this change lets us keep improving them.

You don't need to do anything. If you'd like to keep today's price for another year, switch to annual billing before March 1.

If you have questions, reply to this email and a person on our team will answer.

Thank you for being a customer,
The Intoroot Team

---

The prices, dates and features are placeholders, so replace them with your own. I put the new price in the first line because hiding it is what usually upsets people.`,
      `**Subject:** A price change, and how to keep your current rate

Hi [First name],

Starting March 1, your plan will cost **$29 per month**. Today you pay $24.

**Want to stay at $24?** Move to annual billing before March 1 and your rate is locked for a year.

Otherwise there is nothing to do. The new price will appear on your March invoice.

Questions? Just reply.

The Intoroot Team

---

This version is shorter and leads with the option to save. The figures are placeholders.`,
    ],
  },
]

/** Used when no scripted answer matches. */
export const fallbackReplies = [
  `This is a **simulated response**. The template runs entirely in your browser, so no AI model has read your message.

To connect a real one, open \`src/lib/mockAi.ts\` and replace the body of \`streamReply\`:

\`\`\`ts
const res = await fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ prompt, modelId }),
  signal,
})

const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader()
while (true) {
  const { done, value } = await reader.read()
  if (done) break
  yield value
}
\`\`\`

Everything else already works with streamed text:

- The loading state shows until the first piece arrives
- The stop button cancels the request through \`signal\`
- Regenerating keeps earlier versions, so people can compare them

Try one of the suggested prompts in a new chat to see longer sample answers.`,
  `This is another **simulated response**, so you can see how versions work. Use the arrows below to go back to the first one.

Responses support the formatting that models usually return:

1. Headings, lists and tables
2. **Bold**, *italic* and \`inline code\`
3. Code blocks with highlighting and a copy button

> Quotes work too, and long answers scroll with the text as it arrives.`,
]
