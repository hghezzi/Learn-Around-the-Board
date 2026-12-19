# LAB question-writer (Claude Code plugin)

This plugin writes complete, validated question files for [Learn Around the Board](https://hghezzi.github.io/Learn-Around-the-Board/), a free classroom review game. It interviews you about your course, follows your materials, proposes a board layout for your approval, writes and checks every question, and hands you a file that is ready to load.

## Install

```
/plugin marketplace add hghezzi/Learn-Around-the-Board#v1.0.0
/plugin install lab-question-writer@lab
```

The `#v1.0.0` pins a release that can't change, so nothing updates behind your back. To move to a newer release, add the marketplace again with its version number. For claude.ai, ChatGPT or Gemini, download the skill from the [Releases page](https://github.com/hghezzi/Learn-Around-the-Board/releases/latest); the [Instructor Guide](https://hghezzi.github.io/Learn-Around-the-Board/guide/#generating-questions-with-an-ai-assistant-optional) explains each one.

## Privacy

The skill runs in your own conversation. Everything you upload or paste is read by the assistant and handled by its company under your account's terms and privacy settings; Learn Around the Board never receives it.

Before you share materials:

- remove student names, IDs, grades and other personal or confidential data;
- leave out live exams and licensed test banks;
- use your institution's account if it has one.

## For maintainers

The skill's files are a copy of `.claude/skills/lab-question-writer/`. Edit them there, then run `npm run sync-plugin`. The test `tests/plugin.test.js` fails while the two copies differ.

License: free for teaching, learning and other noncommercial use. The skill's instructions (`SKILL.md`, `references/`) are under CC BY-NC-SA 4.0 and its scripts under the PolyForm Noncommercial License 1.0.0; see [LICENSE](https://github.com/hghezzi/Learn-Around-the-Board/blob/main/LICENSE). Question files you make with it are yours.
