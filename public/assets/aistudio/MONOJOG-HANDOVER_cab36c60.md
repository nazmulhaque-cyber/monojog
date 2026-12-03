# MONOJOG — Complete Handover Brief

**Read this whole file first. It contains everything needed to finish the remaining work without asking the owner anything.**

## 1. Who and what

- **Owner:** Nazmul HaQue (Bogura, Bangladesh) — founder of AEUN (AI Engineering & Utility Network). He is not highly technical; report to him in simple Bengali, in plain words, and be honest about failures.
- **Product:** **Monojog** (মনোযোগ) — a premium personal productivity app: tasks, focus timer (Pomodoro-style), and habit tracking in one app. It is a **standalone brand** (not "by AEUN"). Bengali-first UI with an English option.
- **Tech:** a real **Flet** app (Python → Flutter). Python package `flet==0.24.1`. Single codebase in `app/` (see §3).
- **Status:** the app code is **complete and logic-tested (all tests pass)**. The ONLY unfinished job is **building the Android APK**. After the APK: an install test on the owner's phone (Redmi Note 8). Later, at the owner's word only: marketplace packaging (planned price $29–49) and Play Store release (the $25 Play Console fee is the owner's own step — never pay anything on his behalf).

## 2. What is already done (do NOT rebuild)

- v1 complete: task list (add / complete / delete), focus timer linked to tasks, habit tracker with daily check-ins and streaks, local data storage (`monojog/store.py`), Bengali + English strings (`monojog/i18n.py`).
- Round 2 complete: task editing (tap a task → prefilled edit card), focus-timer task picker, habit un-mark (undo a check-in), app icon (`app/assets/icon.png`).
- `app/test_logic.py` — logic test suite; **all tests pass**. Run it after any code change: `python test_logic.py`.
- Desktop run works: `pip install -r requirements.txt` then `python main.py`. On Windows the owner double-clicks `RUN-MONOJOG.bat` (needs Python from python.org installed once).

## 3. File map (folder `app/`)

| File | Purpose |
|---|---|
| `main.py` | The whole Flet UI (563 lines) — screens, timer, habits UI |
| `monojog/store.py` | Local data storage layer |
| `monojog/i18n.py` | Bengali/English strings |
| `monojog/__init__.py` | Package marker |
| `assets/icon.png` | App icon (used by the APK build via flutter_launcher_icons) |
| `requirements.txt` | `flet==0.24.1` — do not upgrade Flet casually; the build template matches 0.24.1 |
| `PROJECT.md` | Owner-facing project notes and decisions |
| `README.md` | Short readme |
| `test_logic.py` | Logic tests (must stay green) |
| `RUN-MONOJOG.bat` | Windows double-click runner for the owner |

## 4. THE REMAINING JOB — build the Android APK

### Toolchain (exact versions that the project was prepared with)
- Temurin **JDK 17**
- **Flutter 3.24.3**
- **Android SDK 34** (platforms;android-34, build-tools, cmdline-tools, platform-tools; accept licences)
- Python venv with **flet 0.24.1** (`pip install flet==0.24.1`)
- Flet build template **0.24.1** (flet downloads it, or supply a local copy with `--template <path>`)

### Build command
From the app folder, with the venv active:

```
flet build apk --template <flet-build-template-0.24.1> --verbose
```

Success = `build/apk/app-release.apk` exists. Report its exact size and path. Then the owner installs it on his phone — that install test is his step; ask him for the result, do not claim it works until he confirms.

### Build script (folder `build/`)
`build/run-apk-build-dec3m.sh` is the latest working build script from the previous environment (Linux VM). Read it before writing your own: it shows the exact env vars, the gradle.properties regeneration, and the low-memory settings. Adapt paths to your machine.

## 5. Failure history — read carefully, these cost many attempts

The previous agent (Muse) attempted the APK build ~10 times on a small shared VM (6 GB RAM). The app code was never the problem. The three real causes, in the order they were found:

1. **Gradle re-download loop.** The build script pointed `GRADLE_USER_HOME` at an empty folder, so the Gradle wrapper tried to re-download Gradle 8.7 on every run and died on the network/proxy. **Fix:** point `GRADLE_USER_HOME` at the folder that actually contains the complete seeded Gradle 8.7 distribution (`wrapper/dists/gradle-8.7-bin/<hash>/` with the `.ok` marker file). On your machine: either let the wrapper download Gradle 8.7 once with a working network, or pre-seed it the same way — and make sure the script and the build use the SAME gradle home.
2. **Background sessions can't reach pub.dev.** On Muse's VM, detached/background shells got proxy 403 from pub.dev, so builds only worked when launched from the interactive session. This is specific to that VM — if your environment differs, ignore it; if your builds fail at `pub get` only when detached, run them interactively.
3. **Out of memory at `assembleRelease` (the current blocker).** With Gradle's download fixed, the build reached `Running Gradle task 'assembleRelease'...` and then failed with: *"The first result from the daemon was empty. The daemon process may have died"* — the Gradle/Kotlin compile processes were OOM-killed (only ~400–700 MB RAM free on that VM). Settings that got it furthest (already in the dec3m script):
   - `org.gradle.jvmargs=-Xmx384m`, `GRADLE_OPTS="-Xmx384m -Dorg.gradle.workers.max=1"`
   - `org.gradle.daemon=false`, `org.gradle.workers.max=1`
   - `kotlin.daemon.jvm.options=-Xmx384m`
   - `kotlin.compiler.execution.strategy=in-process` (avoids a separate Kotlin daemon process)
   - Clean stale daemons before building (`gradle --stop` / kill leftover java).
   **On a machine with ≥8 GB free RAM this will very likely just work** with normal settings. If you are also on a small machine: free as much memory as possible before building, keep the settings above, and consider building at a quiet moment. A swap file was tried on the VM and was not permitted there.

Latest full build log for reference (ask the owner if you need it): `apk-build-run-dec3m.log` in the original project — its tail shows failure at assembleRelease after the Flutter doctor checks passed.

## 6. Rules from the owner (binding)

- **Do not change features, UI, texts, or branding** without the owner's explicit approval. Your job is the APK build and any bug he reports — not a redesign.
- Bengali-first UI stays. Brand name is **Monojog** alone (no "by AEUN").
- Never promise the owner something is done until you have verified it yourself (APK file exists / tests pass).
- Report progress and failures honestly, in simple Bengali, short and consolidated.
- Do not spend money, create paid accounts, or sign agreements on his behalf. Play Store ($25) and any signing decisions are his.
- The signing key: the build's default debug-style signing is fine for a first install test; a release keystore decision belongs to the owner before any store submission.

## 7. Definition of done (this handover)

1. `app-release.apk` built successfully; report file size + Flutter/Flet versions used.
2. `python test_logic.py` still all-pass.
3. Owner installs the APK on his Redmi Note 8 and confirms the app opens and data saves.
4. Short final report to the owner in simple Bengali: what was built, what was tested, what remains (packaging/store — only when he says).
