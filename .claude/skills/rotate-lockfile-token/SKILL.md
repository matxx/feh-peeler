---
name: rotate-lockfile-token
description: Create or renew LOCKFILE_FIX_TOKEN, the fine-grained PAT the "Fix Dependabot lockfile" workflow uses to push lockfile fixes. Use when the token expired, the workflow fails at the push step with an auth error, follow-up runs wait for approval again, or the user asks to update/rotate/renew the token.
---

# Rotate LOCKFILE_FIX_TOKEN

`.github/workflows/dependabot-lockfile-fix.yml` pushes the regenerated
`package-lock.json` to Dependabot PRs with `secrets.LOCKFILE_FIX_TOKEN`, a
fine-grained PAT of the repo owner. Pushing as the owner means the runs this
push starts (Test, lockfile fix) don't wait for manual approval, as they do
when pushed by `github-actions[bot]`.

The token value must never pass through Claude: don't ask for it, don't
read it, don't put it in a command. The user creates it in the browser and
pastes it into `gh`'s own prompt.

## Steps

1. Diagnose first, if the user reports a problem. Look at the latest runs:

   ```
   gh run list --workflow dependabot-lockfile-fix.yml --limit 5
   ```

   An auth error (`403`, `Authentication failed`, `Invalid username or
   token`) at the "Commit lockfile if changed" step means the token expired
   or was revoked.

2. Tell the user to create a new token at
   https://github.com/settings/personal-access-tokens/new with:
   - Token name: `feh-peeler lockfile fix`
   - Expiration: their choice (longer = fewer rotations)
   - Repository access: Only select repositories → `matxx/feh-peeler`
   - Permissions → Repository → **Contents: Read and write** (nothing else;
     in particular not Workflows)

   Then delete the old token from
   https://github.com/settings/personal-access-tokens once the new one is set.

3. Give the user this command to paste in their own terminal (zsh). It
   prompts for the value, so the token stays out of shell history:

   ```
   gh secret set LOCKFILE_FIX_TOKEN --app dependabot --repo matxx/feh-peeler
   ```

   It must be a **Dependabot** secret (`--app dependabot`), not an Actions
   secret: runs started by Dependabot can only read Dependabot secrets.

   If `gh` answers `HTTP 403: Must have admin rights`, the user runs
   `gh auth refresh -h github.com -s repo` first, or sets it in the browser
   at https://github.com/matxx/feh-peeler/settings/secrets/dependabot.

4. Verify the secret exists and its update date is today:

   ```
   gh secret list --app dependabot --repo matxx/feh-peeler
   ```

   If this fails with a 403, ask the user to check the settings page above
   instead.

5. Tell the user the next Dependabot PR that needs a lockfile fix will
   confirm it: its "fix: regenerate lockfile" commit should be followed by
   runs that start without `action_required`
   (`gh run list --status action_required` stays empty).
