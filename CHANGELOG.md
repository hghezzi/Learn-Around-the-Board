# Changelog

Learn Around the Board was called Science Around the Board until October 2026. Merges to `main` go live once CI passes. The Instructor Guide's *What's new* has the same news for instructors.

## 1.0.0 (December 2026)

The first public release. The game is free for everyone teaching and learning.

- Players sharing a computer get different survey questions, as far as the file allows. After the game, each player answers the same questions again in a new order. Scores and the results file are unchanged.
- The question-writer skill is published with each release, with checksums and a build attestation. It was built and tested with Claude; it follows the open Agent Skills format, so it should also work in ChatGPT, OpenAI Codex and the Gemini command line (untested), and there is a kit for Gemini Gems. The Claude Code plugin installs from a fixed release tag.
- Online play ignores double taps and presses that arrive after the game has moved on.
- **Send results** goes only to a Google Apps Script results sheet, students see where their results go, and the saved game is deleted once results are sent or downloaded. The results sheet script (version 3) records a game sent twice only once.
- Large question files keep Resume working, and the game warns when the browser can't save. A refresh during a survey keeps the answers given so far.
- The file check lists missing columns among the problems when they cause them.
- The Intro Statistics example has 20 survey questions.
- The hosted demo figures are now named `lab_*.png` (they were `sab_*.png`), and the skill download moved from the website to the Releases page.

## Before 1.0 (2026)

- October: renamed Learn Around the Board; solo mode and the bot; online play (beta); the question-writer skill; more checks in the file checker; gameplay rebalanced by simulation.
- Earlier in 2026: results to the instructor (Google Sheet, email, download), game links, password-protected files, autosave, install as an app and offline play, dark mode, the redesigned board, new question formats and the Intro Statistics example. The March 2026 Instructor Guide is archived in `public/archive/`.
- December 2025: first version, built for a microbiology course at UBC.
