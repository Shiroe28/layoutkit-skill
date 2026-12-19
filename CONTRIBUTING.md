# Contributing

## Workflow

1. **Open an issue first**: `gh issue create`. Note the number.
2. **Branch from `main`**: `feat/<short-name>` or `fix/<short-name>`. Never commit to `main` directly.
3. **Small commits**: one logical change per commit. Reference the issue in the body (`Refs #12`).
4. **Co-author trailer**: end every commit message with a blank line, then:

   ```text
   Co-authored-by: Sam Richmond Go <148359120+sdca-sam-richmond-go@users.noreply.github.com>
   ```

5. **Open a pull request** that says `Closes #<issue>` and lists how you checked the change.

## Adding a rule

- A rule bans one thing and names what to do instead. A ban with no replacement just makes agents freeze.
- Keep each file to one topic. `SKILL.md` stays short and points to `rules/`.
- If the pattern can be detected mechanically, add it to `scripts/slop-check.mjs` as well.
- Every rule file costs context when an agent loads it. Say each rule once, in the file that owns it, and run `node scripts/token-budget.mjs` before and after to show the cost in your PR.

## Studio changes

The studio must keep working when opened from `file://`. That means no build step, no ES module imports, and no network calls apart from optional Google Fonts. Check every change in both desktop and mobile preview widths.
