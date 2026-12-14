---
title: "Maestro"
date: 2026-12-07T00:00:00Z
lastmod: 2026-12-14T00:00:00Z
draft: false
description: "Maestro CLI and YAML flow cheatsheet: commands, selectors, property assertions, conditionals, loops, scripts, and debugging."
categories: ["tools"]
tags: ["maestro", "testing", "e2e", "android", "yaml", "cli"]
---

## Overview

**Maestro** is a declarative UI testing tool for Android, iOS, and web apps. You write flows in YAML using visible text, resource IDs, relative positions, and element state properties without modifying app source code. For Android emulator setup and project wiring, see [Android Testing with Maestro](/platforms/android-testing/); for the step-by-step release runbook, see the [Android Testing skill](/skills/android-testing/).

## Installation

```bash
# Requires JDK 17+
curl -fsSL "https://get.maestro.mobile.dev" | bash

# Pin a specific version (the variable goes on bash, not on curl)
curl -fsSL "https://get.maestro.mobile.dev" | MAESTRO_VERSION="2.13.0" bash

# Verify installation
maestro --version
```

## CLI Commands

```bash
# Run a single flow or a folder of flows
maestro test flow.yaml
maestro test flows/

# Target a specific Android emulator or device serial
maestro --device emulator-5554 test flows/
maestro --udid emulator-5554 test flows/

# Filter flows by tags
maestro test --include-tags=smoke,p0 --exclude-tags=quarantine flows/

# Pass variables into flows (read as ${VAR_NAME})
maestro test -e APP_ID=com.example.app -e TEST_EMAIL=qa@example.com flows/

# Export JUnit XML or HTML report + custom debug output path
maestro test --format=JUNIT --output=reports/junit.xml --debug-output=reports/debug flows/
maestro test --format=HTML --output=reports/report.html flows/

# Visual inspector & raw view hierarchy dump
maestro --device emulator-5554 studio
maestro --device emulator-5554 hierarchy
```

Shell variables prefixed with `MAESTRO_` (for example `export MAESTRO_TEST_EMAIL="qa@example.com"`) are automatically available in flows under their full name, as `${MAESTRO_TEST_EMAIL}`.

## Flow Structure and Hooks

YAML configuration and lifecycle hooks sit above `---`; flow steps sit below `---`:

```yaml
appId: ${APP_ID}
name: "Checkout - happy path"
tags:
  - smoke
  - p0
env:
  APP_ID: com.example.app
onFlowStart:
  - runFlow: subflows/sign_in.yaml
onFlowComplete:
  - runFlow: subflows/sign_out.yaml
---
- launchApp:
    clearState: true
- assertVisible: "Home"
```

## App and Device Commands

```yaml
# App lifecycle
- launchApp
- launchApp:
    appId: com.example.app
    clearState: true
    stopApp: true
    permissions:
      all: allow
- stopApp
- clearState
- clearKeychain              # clears credential storage (iOS Keychain)

# Deep links, media, location, screenshots
- openLink: "myapp://settings/profile"
- setLocation:
    latitude: 37.7749
    longitude: -122.4194
- addMedia:
    - "./fixtures/avatar.png"
- takeScreenshot:
    path: "home_loaded"
```

## Gestures and Input

```yaml
# Taps (text, id, coordinates, or modifiers)
- tapOn: "Continue"
- tapOn:
    id: "submit_button"
    retryTapIfNoChange: true
- tapOn:
    point: "50%,85%"
- doubleTapOn: "Like"
- longPressOn:
    id: "message_row"

# Text entry and keys
- inputText: "qa@example.com"
- eraseText: 20               # deletes up to N characters (default 50)
- hideKeyboard
- pressKey: ENTER             # ENTER, BACK, HOME, VOLUME_UP, VOLUME_DOWN

# Scrolling and swiping
- scroll
- swipe:
    direction: LEFT           # UP, DOWN, LEFT, RIGHT
    duration: 400
- scrollUntilVisible:
    element:
      id: "terms_checkbox"
    direction: DOWN
    centerElement: true
```

Add `optional: true` to any step (such as dismissing an optional banner) so a missing element logs a warning instead of failing the flow.

## Selectors and Element Properties

Every selector block can combine **identity** (`text`, `id`, `index`), **state properties**, **hierarchy relations**, and **relative position**.

### Identity and Regex

```yaml
# Exact text or regular expression
- tapOn: "Sign In"
- assertVisible: "^Order #[0-9]+$"

# Android resource-id or iOS accessibilityIdentifier (regex over full id)
- tapOn:
    id: ".*_submit_btn"

# Pick one match when multiple elements match (0-based)
- tapOn:
    text: "Delete"
    index: 0
```

### State Properties

Use state properties inside `assertVisible`, `assertNotVisible`, `tapOn`, or `extendedWaitUntil` to assert or filter widget state:

```yaml
# Enabled / disabled button check
- assertVisible:
    id: "submit_button"
    enabled: false
- tapOn:
    id: "submit_button"
    enabled: true

# Checkbox, switch, or radio toggle state
- assertVisible:
    id: "remember_me_checkbox"
    checked: true

# Active text-field focus
- assertVisible:
    id: "email_input"
    focused: true

# Active tab or segmented control
- assertVisible:
    text: "Profile"
    selected: true
- tapOn:
    text: "Settings"
    selected: false

# Platform accessibility traits
- assertVisible:
    text: "Account"
    traits: "header"
```

### Relative and Hierarchy Selectors

```yaml
# Spatial position relative to an anchor (below, above, leftOf, rightOf)
- tapOn:
    id: "edit_icon"
    rightOf: "Display Name"
- assertVisible:
    text: "Required"
    below:
      id: "email_input"

# Direct parent / child / descendant relationships
- tapOn:
    text: "Save"
    childOf:
      id: "footer_container"

- assertVisible:
    id: "form_card"
    containsChild:
      text: "Invalid email"

- tapOn:
    containsDescendants:
      - text: "Weekly Summary"
      - id: "status_badge"
```

## Assertions and Waits

`assertVisible` and `assertNotVisible` automatically poll until the UI settles or times out. Use `extendedWaitUntil` for slow network loads and `assertTrue` for JavaScript expressions:

```yaml
# Visibility and property assertions
- assertVisible: "Dashboard"
- assertNotVisible:
    id: "loading_spinner"

# Custom timeout wait (milliseconds)
- extendedWaitUntil:
    visible:
      id: "results_list"
    timeout: 15000

- extendedWaitUntil:
    notVisible: "Syncing..."
    timeout: 20000

# Wait for screen transitions/animations to settle
- waitForAnimationToEnd:
    timeout: 5000

# Read UI text, transform it in JS, and assert a condition
- copyTextFrom:
    id: "order_total"
- evalScript: ${output.cleanTotal = maestro.copiedText.trim()}
- assertTrue: ${output.cleanTotal == "$24.00"}
```

## Conditionals, Loops, and Scripts

```yaml
# Conditional subflow or inline commands
- runFlow:
    when:
      platform: "Android"
      visible: "Allow notifications?"
    commands:
      - tapOn: "Allow"

- runFlow:
    when:
      true: ${output.isAdmin == true}
    file: subflows/admin_panel.yaml

# Repeat a fixed count or while a condition holds
- repeat:
    times: 5
    while:
      notVisible: "Archive"
    commands:
      - swipe:
          direction: DOWN

# Retry a flaky block automatically
- retry:
    maxRetries: 3
    commands:
      - tapOn: "Refresh"
      - assertVisible: "Updated"

# Run an external JS file with inputs
- runScript:
    file: scripts/prepare_fixture.js
    env:
      PREFIX: "e2e"
```

## Quick Reference

| Area | Key commands & properties |
|---|---|
| CLI | `maestro test`, `--device`, `--include-tags`, `--exclude-tags`, `-e`, `--format=JUNIT\|HTML`, `--output`, `--debug-output`, `studio`, `hierarchy` |
| Lifecycle | `launchApp` (`clearState`, `stopApp`, `permissions`), `stopApp`, `clearState`, `onFlowStart`, `onFlowComplete` |
| Gestures | `tapOn`, `doubleTapOn`, `longPressOn`, `swipe`, `scroll`, `scrollUntilVisible`, `inputText`, `eraseText`, `hideKeyboard`, `pressKey` |
| Selectors | `text` (regex), `id` (regex), `index`, `below`, `above`, `leftOf`, `rightOf`, `childOf`, `containsChild`, `containsDescendants` |
| State props | `enabled`, `checked`, `focused`, `selected`, `traits` (`true` / `false`) |
| Assertions | `assertVisible`, `assertNotVisible`, `extendedWaitUntil`, `waitForAnimationToEnd`, `copyTextFrom`, `evalScript`, `assertTrue` |
| Control flow | `runFlow` (`when`: `platform`, `visible`, `notVisible`, `true`), `repeat`, `retry`, `runScript`, `optional: true` |

## See Also

- [Android Testing with Maestro](/platforms/android-testing/) - Android SDK, AVD setup, headless emulators, JUnit runs, and logcat debugging
- [Android Testing (Skill)](/skills/android-testing/) - Step-by-step release testing runbook
- [ADB (Android Debug Bridge)](/tools/adb/) - Device targeting, APK installs, logcat, and shell commands
- [Maestro documentation](https://docs.maestro.dev) - Official Maestro CLI, commands, and selector reference
