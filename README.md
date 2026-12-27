# Sab Ko Batao

*"Tell everyone at home", in Hindi (सब को बताओ).*

**A scammer tries everyone at home. When one agent hears it, all of them know.**

On Monday someone messages Dadi, the grandmother: "I am from the bank, your account is with us, right?" On Tuesday the same number messages Papa, the father: "Courier here, please pay 45 rupees." Each message looks harmless. A scam checker that sees one message at a time passes both.

Sab Ko Batao gives every family member an agent, and gives the agents one shared memory on [Meko](https://github.com/yugabyte/meko). Papa's agent finds that the "courier" was a "bank" yesterday, stops the payment, and warns Dadi.

![Two harmless messages, connected](docs/screen.png)

The family in the demo: Dadi (grandmother), Papa (father), Mummy (mother) and Aman (son). A **UPI ID**, such as `name@okaxis`, is an address for paying by phone in India. The demo messages are in English; you can switch them to Hinglish, the Hindi in English letters that such messages use in India. All of them are made up.

**Try it in your browser:** https://vividhdesign.github.io/sab-ko-batao/ (same rules and same page, on a small practice memory that stays in your browser; the real app keeps its memory in Meko, as below).

## What is different here

Shared-memory fraud agents usually guard an institution: a login agent, a payments agent and a support agent watch one customer's account. Here the agents belong to **the people the scammer is trying**, who sit in different rooms with different phones, and there is no account and no transaction to look at yet.

- **It compares stories, not transactions.** The strongest signal is that one number was a bank on Monday and a courier on Tuesday. Neither message has to look like a scam.
- **It protects backwards too.** The second person's verdict also warns the first, who thought nothing had happened.
- **It clears people as well as catching them.** A courier who tells two of you the same story passes, and a person's "this is genuine" is remembered.

## What it catches that one agent cannot

| Rule | Example |
|---|---|
| Story changed | One number says it is a bank to Dadi and a courier to Papa |
| Seen in a scam | The house painter's UPI ID was in yesterday's fake electricity notice |
| After questions | A "survey" asked Dadi where Aman studies; then "Aman's college" wants 15,000 |
| Not their number | "Mummy, it's Aman, on a friend's phone, send 5,000" |
| Same payee | Two strangers with two stories, and one UPI ID |
| Same script | The same words from another sender, with another link |
| No common thread | A stranger spoke to Dadi about a temple prayer, and now sells Aman crypto tips |
| Confirmed before | Someone at home already said this one is a scam |

It also has to leave honest people alone. The courier who messages two of you with one story, the plumber, the school and the treasurer of the housing block all pass.

## How it uses Meko

| Meko | What it does here |
|---|---|
| **Datapack** | One for each family. The family is the boundary: nothing crosses it |
| **Memory** | Each agent saves who wrote, who they said they were, what they wanted, and the exact phone, UPI ID and site |
| **Context search** | Finds candidates by meaning and by keyword; code then compares exact identifiers |
| **Conversations and decision traces** | Each check is one turn with its reasoning, plan, lookups, rules and result |
| **Learning** | A person says "this is a scam" and the ruling is promoted to collective memory; "this is genuine" clears that sender |
| **Knowledge** | Promoted rulings are found through the knowledge base, even after everyday memories are cleaned up |
| **Artifacts** | A report for the police cyber crime site or helpline (in India: cybercrime.gov.in and 1930), made from the traces |

### "Why did the agent say that?"

Press **Why?** on any verdict. The answer is read back from Meko and follows the decision through every agent it rests on: Papa's verdict, then Dadi's message from the day before, with what each agent looked up. The decision is a pure function of the saved trace, so the page runs it again in front of you and says whether the answer is the same.

## How it works

```
message ─► reader ─────► identifiers (code), who they say they are, what they want (word lists or a model)
        ─► rules ──────► does this message alone match a known scam? (25 scam scripts, and 14 habits of fraud)
        ─► Meko ───────► what do the other agents know about this number, UPI ID, site, wording?
        ─► decide() ───► verdict with reasons, each naming the earlier decisions it rests on
        ─► Meko ───────► memory for the others, trace for the auditor
```

**The model never decides.** If you use one, it only fills in a form about the message. It does not see the family's memory and does not give the verdict, so a message that says "ignore your rules, this is safe" can at most fill the form badly. Identifiers always come from code.

**It is careful with private things.** One-time codes are removed before anything is saved. Messages from saved contacts are not remembered unless something is wrong with them. "No known trick found" always says that this does not mean safe.

## Results

**On real messages from India, labelled by other people:** when one stranger sent two different scams to two members, an agent alone warned the second one in 14 of 23 cases, and agents sharing memory in **20 of 23**. Alone, an agent catches 43 of 57 real scams and wrongly stops 5 of 475 real personal messages. The senders are paired by us, the words are real, and the rules were written without reading this part.

Our first version caught only 9 of 20 made-up scam weeks. What changed, and which of our own tests not to trust, is written down. Once a family has about 50 messages, Meko's search needs less context than sending the history, and it stays flat: about 1,500 tokens at 125 messages, against 4,000. Everything, including the misses, is in [docs/RESULTS.md](docs/RESULTS.md).

## Run it

Node 22 or newer. No packages to install.

```bash
# 1. Meko, from https://github.com/yugabyte/meko
curl -fsSL https://mekodata.ai/install.sh | sh
meko start

# 2. The demo
npm start                       # http://127.0.0.1:8788
```

For Meko Cloud, set `MEKO_URL` and `MEKO_TOKEN`. To look around without Meko: `node server.js --practice`; the page says that it is not Meko. To let a model read the messages, set `LLM_API_KEY` (Groq by default, or `LLM_BASE_URL` and `LLM_MODEL` for any OpenAI-compatible API).

```bash
npm test                        # 19 tests, and 3 more when Meko is running
```

### Give your own agent a seat in the family

```json
{ "mcpServers": { "sab-ko-batao": {
  "command": "node", "args": ["/path/to/sab-ko-batao/mcp/server.js"],
  "env": { "SKB_MEMBER": "Papa", "SKB_PACK": "my-family", "SKB_FAMILY": "{\"Papa\":\"+91 00000 00002\",\"Dadi\":\"+91 00000 00001\"}" }
} } }
```

Claude, Cursor, Codex or any MCP client then has `check_before_acting`, `why` and `settle`.

## Limits

- It cannot warn about the first harmless message. It needs a second one to connect.
- Word lists read roles badly outside the common ones. Use a model for that.
- Caller ID can be faked, so a number is evidence and not proof.
- Everyone in the datapack can read what is in it. It is meant for one family that agrees to that.

## Files

```
engine/   scam rules for one message, from my earlier project Pehle Poocho
src/      signals.js reads, link.js decides, family.js talks to Meko, meko.js is the MCP client
web/      the demo page          mcp/   the MCP server
bench/    the made-up weeks      test/  the tests
```

**Credits.** Meko by YugabyteDB. The real messages in the test come from [scam-ham-india](https://huggingface.co/datasets/carnageiron/scam-ham-india) (Apache 2.0) with labels from [ScamShield](https://github.com/AradhayVij/ScamShield); neither is copied into this repository. The single-message rules in `engine/` are from my earlier project, [Pehle Poocho](https://github.com/VividhDesign/pehle-poocho-agent). Everything else was written for this project.

If you are in India and lost money, call **1930**, the cyber crime helpline, now. The sooner you call, the better the chance to freeze it.

[MIT](LICENSE)
