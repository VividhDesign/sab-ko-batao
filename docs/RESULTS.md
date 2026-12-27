# Results

Every message here is made up. The weeks were written by the authors of the project, so read the numbers as a sanity check and not as real-world accuracy.

A *week* is a family of four and one to three messages. In a scam week the sender works through the family. The question is whether the family is warned at the **last** message, the one that usually asks for the money. "Alone" is the same scam rules with no shared memory.

## Weeks the rules had never seen, first run

| Set | Alone | Shared memory | Genuine messages wrongly flagged |
|---|---|---|---|
| `fresh.json`: 10 scam and 10 ordinary weeks | 1/10 | **4/10** | 1/21 |
| `fresh2.json`: 10 scam and 10 ordinary weeks, written after fixing the first set | 3/10 | **5/10** | 1/20 |
| Both | 4/20 (20%) | **9/20 (45%)** | 2/41 |

These first runs used the practice memory in `src/practice-meko.js`, before Meko was installed. They are the honest numbers. Sharing memory roughly doubled what was caught. The misses had one main cause: the word lists that read "who does this caller say they are" did not know a Samsung service centre, an ashram or a CIBIL score. That is why `src/reader.js` can let a language model fill in that form instead. It has not been measured yet.

The two false alarms: a society guard who holds an Amazon parcel, and two people from one electric shop who use one UPI ID.

## After fixing what they showed, on Meko

Run on 27 December 2026 with Meko 1.20261215.0 on one computer.

| Set | Alone | Shared memory | Genuine wrongly flagged |
|---|---|---|---|
| `weeks.json` (used to write the rules) | 2/14 | 13/14 | 0/25 |
| `fresh.json` | 2/10 | 8/10 | 1/21 |
| `fresh2.json` | 3/10 | 4/10 | 0/20 |

- `fresh2.json` went from 5 to 4 on purpose: a rule that caught one more scam also stopped the electrician, so it was made stricter.
- The false alarm is new on Meko, and Meko is right to show it. Its search finds a doctor nephew's earlier message that the practice memory missed, and the rule then says "be careful" when he collects money for a temple. It is left in: the same rule catches real cases, and the family can press "It is genuine".

## How much context one check needs

All 66 weeks in one busy family, so that the agent has a long past. Tokens are estimated as characters / 4.

| Messages so far | Send the whole history | What Meko's search returns |
|---|---|---|
| 25 | 847 | 1,477 |
| 50 | 1,661 | 1,389 |
| 100 | 3,256 | 1,339 |
| 125 | 4,006 | 1,371 |

For a new family, sending everything is cheaper. From about 45 messages on, search is, and it stays flat while the history grows. One check, with all its searches and saves, took 68 ms in the middle and 96 ms for the slowest twentieth.

## Run it

```bash
meko start
node bench/run.js bench/fresh2.json              # on Meko
node bench/run.js bench/fresh2.json --practice   # no Meko needed
node bench/run.js bench/fresh2.json --model      # a model reads the messages (LLM_API_KEY)
node bench/tokens.js
```
