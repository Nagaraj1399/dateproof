# DateProof

[Try the cutoff example](https://nagaraj1399.github.io/dateproof/#time) · [Give feedback in English or Tamil](https://forms.gle/3F7PAz9Mt7MphQPo9) · [Read The Wrong Door (PDF)](The-Wrong-Door.pdf)

Feedback is voluntary. The form opens separately and does not receive the message or uploaded file from the checker. Please use fictional examples only.

**23 December 2026 update.** The live checker now includes the review safeguards below. The demo video shows the original submission. Run locally with `python -m http.server 8080 --bind 127.0.0.1` and visit http://127.0.0.1:8080/.

This revision requests manual review for additional English and Tamil denials, postponements, unsupported time zones and out-of-cycle years. A result under review does not offer a share button. The batch checker and CSV follow the same rules. Unlabelled AM/PM times are assumed to be Indian Standard Time. These rules cannot cover every phrase or time-zone label.
### Check student deadlines before you forward

[Watch the 2m42s walkthrough](https://www.youtube.com/watch?v=ecQitqEL4rs) · [Try the live checker](https://nagaraj1399.github.io/dateproof/) · [Report a missed case](https://github.com/Nagaraj1399/dateproof/issues/new)

A class group says applications close on 25 March. The date really is in the notice. It belongs to fee payment. A student who waits could be a day late.

DateProof helps class representatives, students and campus volunteers check a forwarded deadline against a schedule. It works with English and Tamil text. Share a correction with the source without copying the private conversation.

![DateProof comparing the application and payment dates](preview.png)

## Try it in one minute

1. Start with the archived CUET example. Open **See evidence** to compare the previous and revised columns.
2. Switch to **தமிழ்** and choose the old-date example. Preview the correction.
3. Try **Unclear**. A date without a task requires review.
4. [Try two cutoffs on the same day](https://nagaraj1399.github.io/dateproof/#time). Compare the [January extension](https://nta.ac.in/Download/Notice/Notice_20260115163131.pdf) with the [March revision](https://nta.ac.in/Download/Notice/Notice_20260325204921.pdf) for NCHM JEE 2026. Registration ended at 5 PM and payment at 11:50 PM on April 1. Switch to **IRYS Prove & Build** to try a different schedule. Check the organizer for changes.
5. Select **Check in bulk** and **Try 4 examples**. Review up to 100 messages for the same schedule and export a CSV without the original text.
6. Choose **Add notice**, enter a name and optionally a public HTTPS source. Paste text or read one PDF page. Select a candidate date for each task after comparing with the original. Confirm the schedule and paste a claim.

## Why this example matters

NTA reported [1,354,699 unique registrations for CUET UG 2025](https://nta.ac.in/Download/Notice/Notice_20250704143213.pdf). That is the scale of one exam, not an estimate of missed deadlines or DateProof users. Its [March 22 revision, page 1](https://nta.ac.in/Download/Notice/Notice_20250322175559.pdf) changed three closing dates. The archived schedule is a manual transcription. The IRYS snapshot comes from the [organizer](https://hack2skill.com/event/irys_hackathon) and [roadmap](https://hack2skill.com/event/irys_hackathon/dashboard/roadmap) on 23 December 2026. The roadmap may require sign-in.

[Read the product analysis and proposed pilot](PRODUCT.md)

## How it works

- PDF.js extracts page text. For image-only pages, Tesseract.js runs an English LSTM OCR model in a browser worker. The software suggests dates. A person chooses which column applies.
- The local parser normalizes Tamil and English month names, ISO and Indian day-first dates. A vocabulary maps tasks. A character trigram nearest-neighbour search suggests possible typos for review only.
- A deterministic comparison separates previous deadlines, dates belonging to another task, conflicting dates and matches. The share preview is generated from the schedule, excluding the pasted message.
- No backend, API key, analytics script or third-party model request. Static hosting receives normal page requests. The browser can cache model assets. Reload to discard custom schedules. Avoid sensitive data in event names and source URLs, which are included in the preview.

## Reproduce

Serve the repository root using a recent Python version. Open [localhost](http://127.0.0.1:8080/). Use a modern Chromium browser for the PDF worker. No dependency install is needed.

    python -m http.server 8080 --bind 127.0.0.1
    node test.cjs
    node batch.test.cjs
    node review.test.cjs

**Review test change** — All 60 original messages are retained. For “Apply on 24 March 2026” against CUET 2025, the expected result is now manual year review instead of a shareable date correction. The new suite covers 33 additional cases in the single checker, bulk results and CSV. These include the five audit cases. The tests do not measure satisfaction or adoption.

**Regression check** — 60 hand-authored cases, including 13 direct matches. A baseline accepting any date present in the current schedule accepts 29 of the 47 cases that call for a warning or review. DateProof returns the expected category for all 60 fixtures. These examples were written alongside the rules. This is a repeatable demonstration of the failure mode, with no claim of field accuracy.

**Scanned page check** — download the NTA revision linked above and read page 1. In our Chromium test, nine distinct dates appeared, including 24, 25 and 28 March 2025. Select the 24th for application and enter “Apply on 24 March 2025”. Compare against the original before relying on any extraction.

## Boundaries and contributions

The checker compares a single task, calendar day and optional explicit AM/PM time (assumed IST) against the selected snapshot. It cannot authenticate a notice, guarantee that it is current, understand every negation or distinguish all event names. Check year, scope, time, eligibility and latest changes with the issuer. English OCR can misread scans and tables. Tamil works for pasted text. PDF input is limited to 12 MB and one page per read. Manually added schedules have one date per task. No IRYS API or live search is used. Development was AI-assisted.

For a bug report, use a made-up sentence, the expected task and a public source if available. Never post private chat screenshots or personal details. Useful next tests include different word orders, Tamil variants and multi-column notices.

## Licensing

Original project code is MIT licensed. Vendored PDF.js 5.4.624, Tesseract.js 6.0.1 and Tesseract.js-core 6.1.2 carry their own Apache 2.0 notices in [vendor](vendor/). The [English data](https://github.com/naptha/tessdata) comes from @tesseract.js-data/eng 1.0.0, 4.0.0_best_int (MIT package, Balearica). See [Tesseract trained data](https://github.com/tesseract-ocr/tessdata_best) for upstream attribution. External notices remain with their respective issuers.



