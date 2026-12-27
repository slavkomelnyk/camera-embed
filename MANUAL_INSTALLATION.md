## Installation


### Install from Releases

1. Go to the releases page of Camera Embed:
  https://github.com/slavkomelnyk/camera-embed/releases/
2. Download the latest release files:
   - `main.js`
   - `manifest.json`
   - `styles.css`

3. Open your vault folder and navigate to:
   ```
   .obsidian/plugins/
   ```

4. Create a folder named:
   ```
   camera-embed
   ```

5. Copy the downloaded files into the folder:
   ```
   .obsidian/plugins/camera-embed/
     ├── main.js
     ├── manifest.json
     └── styles.css
   ```

6. Restart Obsidian.

7. Enable the plugin in:
   `Settings → Community Plugins`

## Development Installation

1. `npm install`
2. `npm run build`
3. Copy `manifest.json` and `main.js` into `.obsidian/plugins/camera-embed`.

## Publishing

Releases are built by GitHub Actions (`.github/workflows/release.yml`). Pushing a tag builds the plugin and creates a **draft** release with `main.js`, `manifest.json` and `styles.css` attached.

### 1. Prepare

1. In `CHANGELOG.md`, rename `## Unreleased` to the new version number.
2. Check the code, then commit everything. `npm version` refuses to run with uncommitted changes.
   ```bash
   npm run lint
   npm run build
   git add -A
   git commit -m "Describe your changes"
   ```

### 2. Bump the version and create the tag

Run one of these:

```bash
npm version patch   # 2.3.2 -> 2.3.3 (fixes)
npm version minor   # 2.3.2 -> 2.4.0 (new features)
npm version major   # 2.3.2 -> 3.0.0 (breaking changes)
```

This single command:
- updates the version in `package.json`, `package-lock.json`, `manifest.json` and `versions.json`
- commits those files
- creates a tag named after the version, without a `v` prefix (set in `.npmrc`), as Obsidian requires

If you changed `minAppVersion` in `manifest.json`, commit it before this step so `versions.json` gets the right value.

### 3. Push the commit and the tag

```bash
git push --follow-tags origin main
```

### 4. Publish the release

1. Wait for the **Release Obsidian plugin** workflow to finish in the repository's **Actions** tab.
2. Open https://github.com/slavkomelnyk/camera-embed/releases and edit the draft release.
3. Paste the notes for this version from `CHANGELOG.md`.
4. Click **Publish release**.

### Local package (optional)

`npm run dist` builds the plugin and copies `main.js`, `manifest.json` and `styles.css` into `dist/camera-embed/` for manual installation. It is not needed for a GitHub release.
