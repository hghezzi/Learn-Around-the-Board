# Learn Around the Board

A free board game for review sessions. Students roll dice and answer your questions to buy, defend and upgrade tiles, and every answer is followed by your explanation. It runs in the browser, works for any subject, and needs no installs or accounts.

<p align="center">
  <img src="guide/images/06-board.png" width="900" alt="The game board: four coloured sides of question tiles around a centre showing whose turn it is, the dice and the Roll button, with each player's cash on the right">
</p>

<p align="center">
  <a href="https://hghezzi.github.io/Learn-Around-the-Board/"><b>Play it</b></a> ·
  <a href="https://hghezzi.github.io/Learn-Around-the-Board/guide/">Instructor Guide</a> ·
  <a href="https://hghezzi.github.io/Learn-Around-the-Board/guide/students.html">Student Guide</a>
</p>

I built it for a fourth-year microbiology course at UBC, to replace a review session nobody looked forward to. The game itself has no subject vocabulary: everything comes from one spreadsheet of questions that you write.

## Try it

Open the [game](https://hghezzi.github.io/Learn-Around-the-Board/), click **Play the demo** or **Try a different subject**, pick **Solo** and start. A full game with your class takes 45 to 90 minutes.

## Use it with your class

1. Write your questions in a spreadsheet. Start from the [Intro Statistics example](https://hghezzi.github.io/Learn-Around-the-Board/examples/intro_statistics.tsv), or let an AI assistant draft them (below).
2. Load the file in the game. It checks the file and tells you what to fix.
3. Share it with students as a link or a file (optionally password-protected).
4. Play: up to four players per computer, each one student or a small group. Students answer a short quiz before and after, so you can see what they learned.
5. Collect results in your own Google Sheet, by email, or as a CSV file.

The [Instructor Guide](https://hghezzi.github.io/Learn-Around-the-Board/guide/) covers each step, the question file format and the teaching ideas behind the game.

## Make questions with an AI assistant

The question-writer skill interviews you about your course, proposes a board layout, writes the questions with explanations and checks the file. I built and tested it with Claude. It follows the open Agent Skills format, so it should also work in ChatGPT, OpenAI Codex and Gemini, but I haven't tested those.

Download it from the [Releases page](https://github.com/hghezzi/Learn-Around-the-Board/releases/latest). Each release lists checksums so you can confirm a download came from this project ([how](SECURITY.md#verifying-the-question-writer-download)). In Claude Code: `/plugin marketplace add hghezzi/Learn-Around-the-Board#v1.0.0`, then `/plugin install lab-question-writer@lab`.

Remove student names and grades from anything you share with an AI assistant, and review the questions before class.

## Privacy

Everything stays in the players' browser unless a student sends results to the instructor's own Google Sheet or hands in the results file. Analytics load only if a visitor opts in. See the [privacy notice](https://hghezzi.github.io/Learn-Around-the-Board/privacy.html).

## For developers

A React and Vite app with no backend, hosted on GitHub Pages. You need Node.js 20.19 or later.

```bash
npm install
npm run dev      # local server
npm test         # unit tests
npm run smoke    # plays the built game end to end (Playwright)
```

CI runs lint, the unit tests, both question-file validators, the build, the end-to-end game test and a privacy check; merges to `main` go live once it passes. The question-writer skill's source is in `.claude/skills/`, with a copy for the Claude Code plugin in `plugins/`. [CLAUDE.md](CLAUDE.md) has notes on the code for contributors and coding assistants, and [CONTRIBUTING.md](CONTRIBUTING.md) explains how to help. Please report security problems privately ([SECURITY.md](SECURITY.md)).

Questions or ideas? [Open an issue](https://github.com/hghezzi/Learn-Around-the-Board/issues).

## License

Free for teaching, learning, research and other noncommercial use. The code is under [PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.md) and the guides, question files and images under [CC BY-NC-SA 4.0](LICENSES/CC-BY-NC-SA-4.0.txt). Question files you write are yours. Details in [LICENSE](LICENSE).

If you use it in teaching or research, please cite: Ghezzi, H. (2026). *Learn Around the Board* (Version 1.0.0) [Computer software]. https://github.com/hghezzi/Learn-Around-the-Board
