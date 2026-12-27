# Results

Two kinds of test. The first uses **real messages, written and labelled by other people**. The second uses family weeks that we made up, because no public data shows one stranger writing to several people in one home. Trust the first more.

## Real Indian messages

2,272 messages from [scam-ham-india](https://huggingface.co/datasets/carnageiron/scam-ham-india) (Apache 2.0), with the scam, advert and personal labels and the tune and test parts from [AradhayVij/ScamShield](https://github.com/AradhayVij/ScamShield). We read only the tune part while writing rules. The test part was run and never read, except for its totals.

**One message, one agent** (test part)

| | Scam scripts only | Scripts and habits (`src/basics.js`) |
|---|---|---|
| Real scams flagged | 31/57 (54%) | **43/57 (75%)** |
| Real personal messages wrongly flagged | 5/475 (1.1%) | 5/475 (1.1%) |
| Real adverts flagged | 11/257 (4.3%) | 12/257 (4.7%) |

**One stranger, two members, two different real scams** (test part). The words are real, the pairing is ours. Is the second member warned?

| | Agent alone | Shared memory |
|---|---|---|
| First run, before the new habits (practice memory) | 10/23 (43%) | 20/23 (87%) |
| Now, on Meko | 14/23 (61%) | **20/23 (87%)** |
| Two unrelated personal messages, wrongly flagged | 0/100 | 3/100 |

The last row is a hard case on purpose: a real friend would say who they are. The new habits help the lone agent, but not the family's total here: shared memory was already catching those pairs. On the tune part, which the habits were written from, the numbers are higher (112/122 scams, 48/49 pairs) and prove nothing.

**1,000 more real personal messages** from 43 people in Delhi ([Yadav and others, 2011](https://github.com/princebari/-SMS-Spam-Classification-on-Indian-Dataset-A-Crowdsourced-Collection-of-Hindi-and-English-Messages)): 4 were flagged on the first run. Three were jokes written like "w0uld", so swapped letters now count only next to money or a link. 1 is left.

## Made-up family weeks

A *week* is a family of four and one to four messages. In a scam week the sender works through the family. The question is whether the family is warned at the **last** message, the one that usually asks for the money. "Alone" is the same rules with no shared memory.

**The first version, on weeks it had never seen**

| Set | Alone | Shared memory | Genuine wrongly flagged |
|---|---|---|---|
| `fresh.json` | 1/10 | 4/10 | 1/21 |
| `fresh2.json` | 3/10 | 5/10 | 1/20 |
| Both | 4/20 (20%) | **9/20 (45%)** | 2/41 |

These runs used the practice memory, before Meko was installed. The misses had one main cause: the word lists that read "who does this caller say they are" did not know a Samsung service centre, an ashram or a CIBIL score.

**The second version, on Meko.** Two changes. `src/basics.js` looks at how the money, code or link is asked for, whatever the story is. `src/thread.js` asks whether anything ties two messages from one stranger together: a name, a trade, a word about somebody at home. An honest caller says who they are each time, so this needs no list of trades.

| Set | Alone | Shared memory | Genuine wrongly flagged |
|---|---|---|---|
| `weeks.json` (used to write the rules) | 9/14 | 14/14 | 0/25 |
| `fresh.json` (seen before the change) | 6/10 | 10/10 | 0/21 |
| `fresh2.json` (seen before the change) | 6/10 | 10/10 | 0/20 |
| `fresh3.json`, first run | 9/12 | 12/12 | 0/25 |

**Do not read `fresh3.json` as a fair test.** It was saved before the new rules, as the commits show, but the same hands wrote both within the hour, and some of its words ended up in the rules. That is why the real messages above exist.

What still gets through: the harmless first message, always. Nobody can flag "Which college is your grandson in?" on its own, but it is remembered, and it counts when the second message comes. The raw first runs are in `docs/runs/`.

## How much context one check needs

All 66 weeks in one busy family, so that the agent has a long past. Tokens are estimated as characters / 4.

| Messages so far | Send the whole history | What Meko's search returns |
|---|---|---|
| 25 | 847 | 1,612 |
| 50 | 1,661 | 1,597 |
| 100 | 3,256 | 1,461 |
| 125 | 4,006 | 1,490 |

For a new family, sending everything is cheaper. From about 50 messages on, search is, and it stays flat while the history grows. One check, with all its searches and saves, took 72 ms in the middle and 104 ms for the slowest twentieth.

## Run it

```bash
meko start
node bench/run.js bench/fresh2.json              # on Meko
node bench/run.js bench/fresh2.json --practice   # no Meko needed
node bench/run.js bench/fresh2.json --model      # a model reads the messages (LLM_API_KEY)
node bench/tokens.js
node bench/real.js path/to/labeled.csv test       # see the top of the file for the data
```
