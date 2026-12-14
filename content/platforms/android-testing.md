---
title: "Android Testing with Maestro"
date: 2026-12-07T00:00:00Z
lastmod: 2026-12-14T00:00:00Z
draft: false
description: "Maestro cheatsheet for Android testing: setup, emulator commands, YAML flows, selectors, tags, JUnit reports and debugging."
categories: ["platforms"]
tags: ["android", "testing", "maestro", "emulator", "adb", "e2e"]
---

## Overview

**Maestro** runs end-to-end UI tests written as YAML flows against an Android emulator or device without adding test tags or instrumentation code to the app. Use this page for Android SDK, emulator, and project setup; use the [Maestro cheatsheet](/tools/maestro/) for all YAML commands, selectors, and property assertions, and the [Android Testing skill](/skills/android-testing/) for the step-by-step release runbook.

## Setup

### Install Tools

Maestro requires **JDK 17+**, Android SDK (`platform-tools` and `emulator`), and the Maestro CLI:

```bash
# macOS: JDK 17 + Android platform-tools (or install Android Studio SDK Manager)
brew install openjdk@17
brew install --cask android-platform-tools

# Install or update Maestro CLI
curl -fsSL "https://get.maestro.mobile.dev" | bash

# Verify PATH and versions
java -version && adb version && maestro --version
```

### Create and Boot an Emulator

Create a reusable Android Virtual Device (AVD) once, then boot it headless in CI or with a window when debugging:

```bash
# Install a system image (use x86_64 on Intel machines)
sdkmanager "system-images;android-37.0;google_apis;arm64-v8a"

# Create an AVD and list available AVDs
avdmanager create avd -n test_phone -k "system-images;android-37.0;google_apis;arm64-v8a" -d pixel_7
emulator -list-avds

# Boot headless or with a window, then wait until ready
emulator -avd test_phone -no-window -no-audio -no-boot-anim &
adb wait-for-device && adb devices
```

Turn off system animations on test emulators so transitions do not cause timing flakes:

```bash
adb -s emulator-5554 shell settings put global window_animation_scale 0
adb -s emulator-5554 shell settings put global transition_animation_scale 0
adb -s emulator-5554 shell settings put global animator_duration_scale 0
```

## Project Layout

Keep Maestro flows and artifacts outside the Android app source tree, and git-ignore credentials and reports:

```text
journeys/
├── flows/              # YAML test flows grouped by tier or feature
├── subflows/           # reusable steps (sign_in.yaml, sign_out.yaml)
├── env/                # test-account.example.sh (tracked), test-account.sh (git-ignored)
└── reports/            # generated JUnit XML and debug artifacts (git-ignored)
```

Shell environment variables prefixed with `MAESTRO_` are automatically available in flows, under their full name (for example, `MAESTRO_TEST_EMAIL` is read as `${MAESTRO_TEST_EMAIL}`).

## Flow Syntax

A flow file has a YAML header above `---` and an ordered list of steps below `---`:

```yaml
appId: com.example.app
name: "Smoke - launch and sign in"
tags:
  - smoke
  - p0
env:
  TARGET_SCREEN: "Home"
---
- launchApp:
    clearState: true
- tapOn: "Sign In"
- inputText: "${TEST_EMAIL}"
- tapOn: "Next"
- extendedWaitUntil:
    visible: "${TARGET_SCREEN}"
    timeout: 15000
- assertVisible: "${TARGET_SCREEN}"
```

### Common Commands

| Command | Purpose | Example |
|---|---|---|
| `launchApp` | Launch app (`clearState`, `stopApp`, `permissions`) | `launchApp: { clearState: true }` |
| `stopApp` | Force-stop the app under test | `- stopApp` |
| `tapOn` | Tap element by text, `id`, or relation | `- tapOn: "Save"` |
| `inputText` | Type into the currently focused field | `- inputText: "hello"` |
| `hideKeyboard` | Dismiss the Android soft keyboard | `- hideKeyboard` |
| `scroll` | Scroll vertically once | `- scroll` |
| `scrollUntilVisible` | Scroll until a target element appears | `element: { id: "row_10" }` |
| `extendedWaitUntil` | Wait with custom `timeout` (ms) for `visible` or `notVisible` | `timeout: 15000` |
| `assertVisible` | Assert element is visible (retries automatically) | `- assertVisible: "Saved"` |
| `assertNotVisible` | Assert element is absent or disappears | `- assertNotVisible: "Loading"` |
| `runFlow` | Run a reusable subflow YAML file | `- runFlow: ../subflows/sign_in.yaml` |
| `back` | Press Android system Back | `- back` |

## Selectors

Maestro matches elements by visible text, regex, Android `resource-id`, or relative screen position:

```yaml
# Visible text or regex
- tapOn: "Continue"
- assertVisible: "^Order #[0-9]+$"

# Android resource-id (treated as regex over the full id)
- tapOn:
    id: "submit_button"

# Relative to an anchor element (below, above, leftOf, rightOf)
- tapOn:
    id: "email_input"
    below: "Account Details"

# Element state and index (0-based when multiple match)
- assertVisible:
    text: "Submit"
    enabled: true
- tapOn:
    text: "Delete"
    index: 0

# Scroll a list until an item becomes visible
- scrollUntilVisible:
    element:
      id: "terms_checkbox"
    direction: DOWN
    centerElement: true
```

## Running Tests

Target a specific emulator or device with `--device` (or `--udid`), filter by tags, pass runtime variables with `-e`, and export CI reports:

```bash
# Run a single flow on a specific emulator
maestro --device emulator-5554 test journeys/flows/smoke_launch.yaml

# Run all flows matching tags while skipping quarantined flows
maestro --device emulator-5554 test \
  --include-tags=smoke,p0 \
  --exclude-tags=quarantine \
  journeys/flows/

# Pass variables and write JUnit XML + debug artifacts
maestro --device emulator-5554 test \
  -e APP_ID=com.example.app \
  -e TEST_EMAIL=qa@example.com \
  --format=JUNIT \
  --output=journeys/reports/latest/junit.xml \
  --debug-output=journeys/reports/latest \
  journeys/flows/

# Generate an HTML report instead of JUnit XML
maestro test --format=HTML --output=journeys/reports/report.html journeys/flows/
```

## Inspecting and Debugging

### Interactive Inspector & View Hierarchy

```bash
# Open Maestro Studio in a browser to inspect selectors and record steps
maestro --device emulator-5554 studio

# Print the current screen's raw view hierarchy to the terminal
maestro --device emulator-5554 hierarchy
```

### Find Slow Commands and Crashes

Maestro saves per-step timings in `commands-*.json` inside the debug output folder (`~/.maestro/tests` by default, or `--debug-output`):

```python
import glob, json

path = sorted(glob.glob("journeys/reports/latest/*/commands-*.json"))[0]
rows = [
    (c["metadata"]["duration"], str(c["command"])[:100])
    for c in json.load(open(path))
    if c.get("metadata", {}).get("duration")
]
for ms, cmd in sorted(rows, reverse=True)[:8]:
    print(f"{round(ms / 1000)}s  {cmd}")
```

Check `logcat` after a failing flow to separate app crashes from selector failures:

```bash
adb -s emulator-5554 logcat -d -s AndroidRuntime:E
```

## Troubleshooting

- **`Android driver unreachable` at start:** Host CPU is overloaded or the emulator is unresponsive. Close heavy apps, restart the emulator, and confirm `adb devices` shows `device`.
- **Element not matched by `id:`:** In Maestro, `id` is matched as a regex against the full `resource-id` or substring pattern. Inspect exact attributes with `maestro hierarchy` or `maestro studio`.
- **Very slow `inputText`:** Gboard autocorrect and suggestions slow character-by-character typing on loaded emulators. Turn off keyboard suggestions on test AVDs or reduce unnecessary text entry.
- **Intermittent animation failures:** Ensure all three `adb shell settings put global ..._scale 0` commands were applied to the running emulator.

## Quick Reference

| Task | Command |
|---|---|
| Run one flow | `maestro --device emulator-5554 test flow.yaml` |
| Filter by tags | `maestro test --include-tags=smoke --exclude-tags=quarantine flows/` |
| Pass env var | `maestro test -e KEY=value flow.yaml` |
| Export JUnit XML | `maestro test --format=JUNIT --output=junit.xml flows/` |
| Save debug files | `maestro test --debug-output=./debug flows/` |
| Inspect UI tree | `maestro hierarchy` |
| Open visual studio | `maestro studio` |
| Wait for emulator | `adb wait-for-device && adb devices` |

## See Also

- [Maestro](/tools/maestro/) - Full CLI, YAML commands, selectors, state property assertions, conditionals, and loops
- [Android Testing (Skill)](/skills/android-testing/) - Step-by-step runbook for release testing, session management, reruns, and reporting
- [Android Development](/platforms/android/) - Android CLI, headless emulators, Device Hub, and Android skills
- [ADB (Android Debug Bridge)](/tools/adb/) - Device targeting, app installation, logcat, and shell commands
- [Maestro documentation](https://docs.maestro.dev) - Official Maestro CLI, commands, and selector reference
