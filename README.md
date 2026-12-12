# NightShiftCyber

A single-player, browser-based cyber defence career game set in fictional Sydney workplaces. Eight animated colleagues appear in operations briefings and board meetings. Every story, character and employer in the simulation is fictional. Technical product identifiers, regulators, legislation, certification labels, public reference links and third-party licence acknowledgements retain the names needed for study and attribution.

## Play

Choose Beginner, Intermediate, Advanced or Expert to enter at level 1, 2, 3 or 5. Choose a career and a fictional alias. Daily mode spreads a full campaign over 18 shifts, starting one new shift per local calendar day. Self-paced mode removes the wait. You can change this under **Career → Profile**.

- The seven in-house paths cover operations, authorised testing, design, security architecture, enterprise architecture, audit and CISO leadership. Six consulting paths cover strategy, multidisciplinary advisory, major technology delivery, regional practices, small firms and product vendors. A managed security service provider (MSSP) path covers multi-client defence.
- Levels 1 and 2 share foundational material. From level 3 each path has distinct people, process and technology scenarios. A shift combines a voiced decision, four questions and a workplace or personal event. Complete the practical after the third shift. Missed challenges require a retry. Career events are trade-offs.
- **Career → Network** offers professional groups, social events, conferences and speaking opportunities. Relationships, demonstrated competence, experience, job freezes and qualifications affect appointments. The level 3 appointment requires a path-specific practice certificate. Other competition rounds consider credentials alongside the rest of the application. Switch paths with training delays and resume saved roles.
- **Exams** offers four independent practice tracks. CISM, CISSP and SABSA are study labels only. CISP is a separate generalist practice track without a provider affiliation. Each bank has 224 original questions across 56 scenarios and three difficulty tiers. A sitting draws 20 different scenarios, with a game pass mark of 16. Progress saves after each choice. These are fictional training exercises, not copied or official exam items.
- At level 6, research the current Australian legislation and directives linked to each challenge. Technical tracks also include service-specific configuration questions across three cloud providers. The training reference date is 12 December 2026. Statutory triggers, service defaults and thresholds may change. For real incidents use current primary sources, authorised response plans and qualified advice.
- **Mentor** runs locally. A compact classifier derived from a fine-tuned language model ranks 60 topics with lexical support. Confirm the topic to retrieve its reviewed answer. The model can misclassify a question. Browse all topics if necessary. Each topic can be used once per career, with three questions available at each level. Past answers remain available. Free text is not saved in the career record.
- **Career → Documents** generates a current résumé, earned certificates, promotion letters and team or company awards. PDFs explicitly describe simulation records. They have no professional standing.
- **Settings → Level override** opens practice without altering earned progress. Drag to look around, switch camera views or use the interactive monitor during practicals. Press number keys to choose a response, Enter to continue and Esc to close windows. Speech starts automatically when browser settings permit. If the browser requires a gesture, choose **Start with sound** or press Enter to hear the opening line. **Play muted** saves a silent preference. Use the speaker button to turn sound back on. Later interruptions have an inline **Start audio** or **Retry audio** button. The question text stays visible. The stories include job loss, illness, caregiving and bereavement.

## Spoken questions and recall

The game includes local narration for all 896 bank questions, all 36 research prompts and every incident, workplace decision and practical briefing. Questions and introductions play when presented. Select **Stop** to read in silence or **Replay** to listen again. **Settings** saves separate preferences for narration, interface sounds and motion. There is no continuous background soundtrack. The game never requests microphone access.

Desktop team and board views animate the speaker’s facial bones from phoneme timings sampled 25 times per second. The player’s media clock controls the animation. The welcome screen, labs, exams and browsers without WebGL use pre-rendered views of the same characters with the same speech timing. Browsers that report a reduced motion preference start with motion disabled. When replacing a recording, update its matching entry in `visemes.json` using the filename stem. Each character encodes one 40 ms frame. X is rest, A is closed lips, B shows teeth, C is partially open, D is wide open, E and F round the lips, G is lip to teeth, H raises the tongue and I spreads the lips.

**Recall** gives you up to three previously missed questions at a time. Assignment corrections become available after finishing the assignment. Exam corrections are available after the exam ends. The game rechecks successful recalls two assignments later, with shuffled answers. Two successful recalls clear an item. A miss schedules another attempt after the next assignment. Leave a round at any time. Neither scores nor promotion decisions depend on recall practice.

## Privacy and deployment

Use invented details only. The game has no application backend, account system, microphone, remote AI requests, analytics or profile synchronisation. Site hosts may apply their own authentication and access logs. Browser storage is local to an origin and browser profile. Local autosaves and PDFs are not encrypted. Anyone with access to the same browser profile can read or edit a save. Client-side scoring, deadlines and mentor limits are designed for learning and are not tamper-proof. Do not use the results for employee evaluation, identity verification or accreditation.

**Settings → Back up progress** exports an encrypted .nsave file with a player-chosen passphrase. Keep the passphrase separate. There is no recovery service. Restore only your own backups. Restoring requires confirmation and replaces the current local career. Back up before clearing browser data, changing devices or moving to a different origin. Backups use the Web Crypto API with PBKDF2-HMAC-SHA256, 600,000 iterations, a fresh random 16-byte salt, AES-256-GCM and a random 12-byte IV. The browser must offer a secure context.

## Build and test

Use a maintained Node.js release with npm, Web Crypto and JSON import attributes. The test suite has been run on Node 25.8.0. A Python 3 server is shown for local preview.

```sh
npm ci
npm test
npm run build
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open [the development preview](http://127.0.0.1:4173). WebGL 2 enables people and animated environments. The animated portrait and case controls remain available if 3D cannot initialise. Run `node offline.mjs NightShiftCyber.html` after building for a standalone version. Its game assets and speech are embedded. The web build loads individual recordings as needed and has a much smaller initial download. Official source links require internet access.

Publish only the contents of `dist` on a dedicated HTTPS origin. The game provides a restrictive content policy in HTML. Configure the host to send suitable security headers, including a CSP frame-ancestors policy, X-Content-Type-Options and a Permissions-Policy disabling unused device access. Keep deployment credentials, service settings, personal saves, generated documents and model checkpoints outside the repository. Use the lockfile and recheck dependencies before publishing changes.

## GitHub Pages

The public repository has two branches. `main` contains the maintainable source and tests. The root of `gh-pages` contains the contents of `dist/`, including `.nojekyll`. In **Settings → Pages**, use **Deploy from a branch** with **gh-pages** and **/ (root)**. The test site uses the standard GitHub Pages project address with the path `/NightShiftCyber/`. Assets use relative URLs so the game works under that path. There is no custom domain configuration.

To prepare an update, run the tests and build from a clean checkout of `main`, then publish only the built files to `gh-pages`. Updating `main` alone does not redeploy the game. The original local save key remains compatible with previous builds on the same origin. To move a career between the private game, the public test site and the standalone file, use **Settings → Back up progress** and **Settings → Restore progress**. Keep the backup and its passphrase private.

## Content and references

The game includes 174 voiced decisions, six practical exercises, 20 career and life events, 36 advanced research questions and 896 exam items. Answers are visible in the source by design. Choices are shuffled when displayed. Source links are stored with research cases and study banks. The original scenarios draw on [NIST CSF 2.0](https://doi.org/10.6028/NIST.CSWP.29), [NIST incident response](https://csrc.nist.gov/Projects/incident-response), [Australian managed service provider guidance](https://www.cyber.gov.au/publication/how-to-manage-your-security-when-engaging-a-managed-service-provider), [Australian AI data security guidance](https://www.cyber.gov.au/publication/ai-data-security), [OWASP excessive agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/), the [Federal Register of Legislation](https://www.legislation.gov.au/) and [prudential standards](https://www.apra.gov.au/standards/cps-230). Review legal and vendor questions regularly.

Synthetic narration was generated locally using [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M). The opening image is an original generated illustration. Embedded character models and motion data are used under their upstream MIT licence. Keep the notices in the asset module and generated credits. These acknowledgements do not imply endorsement. No licence is granted here for original project material beyond the rights applicable to public repository hosting.

## Optional browser check

With a local preview running on port 4173, use `node test-speech.mjs` to exercise autoplay, blocked autoplay, replay, mouth cues and saved preferences in fresh Chromium profiles. This requires a Playwright Chromium installation or the path to a local Chromium-compatible browser in `CHROME_PATH`. The optional `PORT` variable changes the loopback port.
