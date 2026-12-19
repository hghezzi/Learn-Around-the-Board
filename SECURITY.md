# Security policy

Learn Around the Board is a static web app with no server and no accounts. It runs in the browser from GitHub Pages.

## Reporting a vulnerability

Please **don't open a public issue** for a security problem. Use GitHub's private reporting instead: on the repository page, go to **Security → Report a vulnerability**. Include the steps to reproduce, the affected page or file, and what an attacker could do with it.

You should get a reply within a week. Fixes are deployed to the live site as soon as they are ready. The app updates itself on each player's next visit, and an open page shows a "new version" notice.

## Supported versions

The live site (https://hghezzi.github.io/Learn-Around-the-Board/), the latest release and the current `main` branch. Instructors who copied the results collector (`public/tools/lab-results-collector.gs`) into their own Sheet should paste in the latest version when an advisory says so.

## Verifying the question-writer download

Download the skill only from the [Releases page](https://github.com/hghezzi/Learn-Around-the-Board/releases). Each release lists SHA-256 checksums in `SHA256SUMS.txt`. To check a download, put it next to that file and run:

- Linux: `sha256sum -c --ignore-missing SHA256SUMS.txt`
- macOS: `shasum -a 256 -c --ignore-missing SHA256SUMS.txt`
- Windows (PowerShell): `Get-FileHash lab-question-writer.zip` and compare with the file.

If you use the GitHub command line, you can also confirm where the zip was built: `gh attestation verify lab-question-writer.zip -R hghezzi/Learn-Around-the-Board`.

The skill's two scripts use only the Python standard library and make no network calls. Treat any copy that installs packages or downloads code as tampered with.

## What's in scope

- Script injection from question-file content, images or share links (`?deck=`, `?images=`).
- Leaks of student data (answers, names, survey responses) to anyone other than the instructor's chosen destination.
- Analytics loading without consent.
- Formula injection in exported CSV files or in the results Sheet.
- Abuse of the results collector (oversized or malformed submissions).
- The `.lock` encryption (`src/lockFile.js`) not working as documented.

## Known limits (by design)

- **`.lock` files hide the answer key from casual viewing only.** Anyone with the class password can open the file, and the game shows each answer after it is played.
- The current `.lock` format uses PBKDF2-SHA256 (600,000 rounds) and AES-256-GCM. Files made before October 2026 use a weaker key derivation; re-encrypt them with the current encryptor.
- **Anyone with a collector URL can send data to that Sheet.** The URL is in the question file. The collector accepts only well-formed game submissions within size and rate limits, and only the Sheet's owner can read the Sheet.
- **A question file is trusted content from the instructor.** Its `results_url` decides where "Send results" posts, so students should only open game links from their instructor.
- GitHub Pages can't send security headers, so the Content-Security-Policy is a `<meta>` tag. Clickjacking protection (`frame-ancestors`) isn't available this way.
