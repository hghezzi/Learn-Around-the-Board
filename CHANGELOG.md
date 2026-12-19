# Changelog

Learn Around the Board was called Science Around the Board until October 2026. Merges to `main` go live once CI passes. Instructors get a plain-language summary in the Instructor Guide's *What's new*.

## 1.0.0 (December 2026)

The first public release. The game is free for everyone teaching and learning.

- **Surveys:** players sharing a computer get different survey questions as far as the pool allows, each in their own order; the post-game survey asks each player's questions again, reshuffled (`buildSurveySets`, `reshuffleSurveySets`). Scoring and CSV columns are unchanged.
- **Question-writer skill:** published as release downloads with SHA-256 checksums and build attestations (`release.yml`), with notes for Claude, ChatGPT, Codex, Gemini CLI and a Gemini Gem kit. The Claude Code plugin is installed from a pinned release tag. The skill states that its scripts are standard-library only and that nothing should be installed to run them.
- **Online play:** each guest action is accepted only in its own dialog step, and stale or repeated presses are ignored (`ACTION_STAGES`, `stepRev`, protocol version 3).
- **Results:** `results_url` must be an Apps Script Web app; students see where results go; the saved game is deleted once results are sent or downloaded. Collector script version 3 records a game once and caps rows per day.
- **Autosave** stores the question file once, so large files keep Resume, and warns when the browser can't save.
- **Housekeeping:** commercial-license wording removed; course material and an old image removed from the repository; demo figures renamed `lab_*.png`; Intro Statistics example has 20 survey questions; workflows run with least privilege; `CODEOWNERS` added.

## Before 1.0 (2026)

- **October:** renamed Learn Around the Board; solo mode and the bot; online play (beta); the question-writer skill and Claude Code plugin; item-quality checks in the file checker; gameplay rebalanced by simulation.
- **Earlier in 2026:** results to the instructor (Google Sheet, email, download), shareable game links, password-protected files, autosave and resume, install as an app and offline play, dark mode, the redesigned board, new question formats and the Intro Statistics example. The March 2026 Instructor Guide is archived in `public/archive/`.
- **December 2025:** first version, built for UBC MICB 475.
