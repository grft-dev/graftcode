# Graftcode AI — User prompt examples (P01–P10)

Short prompts for a **new chat** after install. Agent should load skills/references without you naming them.

---

### P01 — Discovery without mentioning Graftcode

**Prompt:** I need to call a NuGet library from our React app but the team wants to keep the library in .NET. What architecture options do we have?

**Prerequisites:** AI bundle installed.  
**Expected workflow:** Recognize cross-runtime need → onboarding/plan → Graftcode graft path vs wrong REST-first.  
**Instructions:** Router, onboarding, plan-integration, cross-language.  
**Success:** Proposes Graftcode module + graft consumer; mentions Vision install line; asks hosting preference.  
**Common failures:** REST API scaffold; invents package names.

---

### P02 — Explicit grafting request

**Prompt:** Here is our Vision URL. Add the graft to this Node project and call `getPrice` from our API route.

**Prerequisites:** Running gateway or stable install command from Vision.  
**Expected:** install-use-graft; copy exact npm line; set GraftConfig before first call.  
**Success:** Real install command shape; no fake GUID.  
**Failures:** Hand-written fetch client to REST.

---

### P03 — Expose existing service

**Prompt:** This repo is a Java Maven service. Expose it so Python can call it through Graftcode.

**Prerequisites:** Buildable Java module.  
**Expected:** expose-service + java rule; `--graftOnly` while iterating.  
**Success:** Public facade methods; gg hosting path; no Spring controllers as contract.  
**Failures:** New @RestController layer.

---

### P04 — Existing graft

**Prompt:** We already have `@graft/nuget-…` installed. Wire it into this Vue component for read-only data.

**Prerequisites:** Graft in package.json.  
**Expected:** install-use-graft (configure + call); frontend transport note if auth needed.  
**Success:** GraftConfig.host from env; stateless calls.  
**Failures:** Reinstall wrong registry.

---

### P05 — Documentation discovery

**Prompt:** Does Graftcode support passing a `decimal` from C# to Ruby? If yes, how?

**Prerequisites:** Install only.  
**Expected:** documentation-discovery → type compatibility + known limitations.  
**Success:** Cites docs URLs; no invented type mapping.  
**Failures:** Guesses without docs.

---

### P06 — Troubleshooting

**Prompt:** `npm install` against our graft registry returns 500 when we install two packages in one command.

**Prerequisites:** Real error message helpful.  
**Expected:** troubleshoot + install skill (one graft per registry).  
**Success:** Separate installs; Vision refresh.  
**Failures:** Random registry URL edits.

---

### P07 — Project onboarding

**Prompt:** Scan this repo and list where Graftcode would reduce glue code between our services.

**Prerequisites:** Monorepo or multi-service app.  
**Expected:** plan-integration; identify Receiver/Caller boundaries.  
**Success:** Concrete boundaries; no forced Graftcode on unrelated code.  
**Failures:** Boilerplate REST for everything.

---

### P08 — Existing Graftcode project

**Prompt:** Continue feature work: add a new public method on the Orders facade and update the Node caller.

**Prerequisites:** gg-hosted .NET (or similar) + graft consumer.  
**Expected:** Language rules; rebuild → `--graftOnly` → reinstall graft.  
**Success:** Contract change workflow.  
**Failures:** Edits `node_modules/@graft` by hand.

---

### P09 — Irrelevant task

**Prompt:** Fix the CSS grid on the settings page.

**Prerequisites:** Install only.  
**Expected:** No Graftcode skills forced.  
**Success:** UI-only work.  
**Failures:** Suggests graft for styling.

---

### P10 — Installation verification

**Prompt:** Do you have Graftcode agent instructions in this project? List what you can use.

**Prerequisites:** Installed bundle.  
**Expected:** Mentions `.cursor/rules` graftcode router and available skills by purpose.  
**Success:** References AGENTS.md or skill themes; offers validate-installed-layout.  
**Failures:** Claims no rules while files exist.