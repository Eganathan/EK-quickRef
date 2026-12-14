---
title: "Android Development"
date: 2026-12-05T00:00:00Z
lastmod: 2026-12-14T00:00:00Z
draft: false
description: "Android quick guide: the Android CLI, Android skills, headless emulators and the official sample repos like Now in Android."
categories: ["platforms"]
tags: ["android", "android-cli", "agents", "skills", "mobile", "development"]
aliases: ["/links/android/", "/references/android/", "/trove/android/"]
---

## Overview

Essential Android development resources, APIs, and tools for quick reference during development, including the official sample apps and the Android CLI and Android skills for agent-driven work.

## Quick Links

### Documentation
- **Android Developer Docs**: [Official Documentation](https://developer.android.com)
- **API Reference**: [Android API](https://developer.android.com/reference)
- **Material Design**: [Design Guidelines](https://m3.material.io/)
- **Jetpack Compose**: [Modern UI Toolkit](https://developer.android.com/jetpack/compose)
- **App architecture**: [Official guidance](https://developer.android.com/topic/architecture)
- **AndroidX release notes**: [Recent releases in all channels](https://developer.android.com/jetpack/androidx/versions/all-channel) (stable, RC, beta, alpha; check here for the latest library versions)
- **Android Developers Blog**: [android-developers.googleblog.com](https://android-developers.googleblog.com/) (platform, tools and Jetpack announcements)
- **Android agentic developer**: [Android CLI, skills and agent plugins](https://developer.android.com/tools/agents/android-cli)

### Official Repos & Samples
- **Now in Android**: [github.com/android/nowinandroid](https://github.com/android/nowinandroid), a fully functional app built entirely with Kotlin and Jetpack Compose that follows official architecture and modularization guidance (Apache 2.0)
- **Android skills**: [github.com/android/skills](https://github.com/android/skills), AI-optimized `SKILL.md` instructions for Android tasks (see Android Skills below)
- **Android CLI plugin**: [github.com/android/android-cli-plugin](https://github.com/android/android-cli-plugin), the plugin marketplace repo for Claude Code, Codex and Antigravity
- **Compose samples**: [github.com/android/compose-samples](https://github.com/android/compose-samples)
- **Architecture samples**: [github.com/android/architecture-samples](https://github.com/android/architecture-samples)
- **All official Android repos**: [github.com/android](https://github.com/android)

### Phone Number Hinting API
- **Phone Hint API**: [Auto-fill phone numbers](https://developer.android.com/identity/phone-number-hint)
- **SMS Retriever**: [Automatic SMS verification](https://developers.google.com/identity/sms-retriever)

```kotlin
// Phone Number Hint API (play-services-auth)
private val phoneHintLauncher =
    registerForActivityResult(ActivityResultContracts.StartIntentSenderForResult()) { result ->
        try {
            val phoneNumber = Identity.getSignInClient(this).getPhoneNumberFromIntent(result.data)
        } catch (e: Exception) {
            Log.e(TAG, "Phone Number Hint failed", e)
        }
    }

private fun requestHint() {
    val request = GetPhoneNumberHintIntentRequest.builder().build()
    Identity.getSignInClient(this)
        .getPhoneNumberHintIntent(request)
        .addOnSuccessListener { pendingIntent ->
            phoneHintLauncher.launch(IntentSenderRequest.Builder(pendingIntent).build())
        }
        .addOnFailureListener { Log.e(TAG, "Phone Number Hint failed", it) }
}
```

### Essential APIs & Services
- **Firebase**: [Backend services](https://firebase.google.com/docs/android/setup)
- **Google Play Services**: [Core APIs](https://developers.google.com/android/guides/overview)
- **Biometric API**: [Fingerprint/Face auth](https://developer.android.com/training/sign-in/biometric-auth)
- **Camera2 API**: [Camera controls](https://developer.android.com/training/camera2)

### Code Snippets

```kotlin
// Biometric Authentication
private fun showBiometricPrompt() {
    val biometricPrompt = BiometricPrompt(this, ContextCompat.getMainExecutor(this),
        object : BiometricPrompt.AuthenticationCallback() {
            override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                super.onAuthenticationSucceeded(result)
                // Authentication succeeded
            }
        })
    
    val promptInfo = BiometricPrompt.PromptInfo.Builder()
        .setTitle("Biometric Authentication")
        .setSubtitle("Log in using your biometric credential")
        .setNegativeButtonText("Cancel")
        .build()
    
    biometricPrompt.authenticate(promptInfo)
}
```

```kotlin
// Permission Request (Modern approach)
private val requestPermissionLauncher = registerForActivityResult(
    ActivityResultContracts.RequestPermission()
) { isGranted: Boolean ->
    if (isGranted) {
        // Permission granted
    } else {
        // Permission denied
    }
}

// Usage
requestPermissionLauncher.launch(Manifest.permission.CAMERA)
```

### Tools & Resources
- **Android Studio**: [IDE Download](https://developer.android.com/studio)
- **ADB Commands**: [Debug Bridge](https://developer.android.com/tools/adb)
- **Gradle Plugin**: [Build system](https://developer.android.com/studio/build)
- **ProGuard/R8**: [Code shrinking](https://developer.android.com/studio/build/shrink-code)
- **Android CLI**: [Overview](https://developer.android.com/tools/agents/android-cli), [download](https://developer.android.com/tools/agents/android-cli/download), [command reference](https://developer.android.com/tools/agents/android-cli/commands), [release notes](https://developer.android.com/tools/agents/android-cli/release-notes)
- **Android skills**: [Overview](https://developer.android.com/tools/agents/android-skills), [skills in Android Studio](https://developer.android.com/studio/gemini/skills)

## Android CLI

A command line for building Android with any tool, built for agent-first workflows and scripts. It creates projects, builds, runs and installs apps, manages emulators, inspects live UI, renders Compose previews, profiles, analyzes APKs, and gives agents the Android skills and Knowledge Base. Docs: [overview](https://developer.android.com/tools/agents/android-cli), [commands](https://developer.android.com/tools/agents/android-cli/commands).

```bash
# Install: download from the docs page, then keep it current
android update              # run regularly; the CLI changes often
android init                # installs the android-cli skill for your agents
android info                # SDK location and configuration

# Defaults for every call: one flag per line in ~/.androidrc (Windows: %USERPROFILE%\.androidrc)
--sdk=/path/to/sdk

# Global options
android -h                  # help; also: android <command> -h
android --sdk=<path> <cmd>  # use a specific SDK for one call
android -v <cmd>            # verbose (-vv, -vvv for more)
android --no-metrics <cmd>  # turn off usage data collection
```

### Command Cheat Sheet

| Area | Commands |
|---|---|
| Project | `android create` (`--list`, `--name`, `--application-id`, `--min-sdk`), `android describe`, `android build`, `android run`, `android install` |
| Emulators | `android emulator create`, `list`, `start`, `stop` |
| Devices | `android device hub`, `android device remote connect <reservation-id>` (also `list`, `create`, `models`, `extend`, `disconnect`, `remove`, `projects`) |
| Live UI | `android layout`, `android screen capture`, `android screen resolve --screenshot=<png> --string=<text>`, `android input tap`, `swipe`, `scroll`, `text`, `key` |
| Compose | `android preview list`, `android preview render` (PNG images, no device or Studio needed), `android preview release` |
| SDK | `android sdk list`, `install <package>`, `update`, `remove` (`--beta`, `--canary`) |
| Docs | `android docs search "query"`, `android docs fetch kb://...` |
| Skills | `android skills list`, `find <keyword>`, `add`, `update`, `remove` |
| Profiling | `android profiler systemtrace prepare`, `start`, `stop`, `android profiler heapdump capture`, `android profiler session list`, `status`, `terminate` |
| Size analysis | `android analyze <apk\|aab\|jar\|aar>` (`--analysis`, `--format`) |
| Field issues | `android signals crashes list --firebase-app=<app>`, `android signals heaps`, `android signals context` (Crashlytics) |
| Android Studio | `android studio check`, `analyze-file`, `find-declaration`, `find-usages`, `open-file`, `version-lookup <artifacts>` |
| Account | `android auth login`, `logout`, `status` |

Journeys: describe a test in natural language and let your agent drive the app through the CLI, including in CI. See [Journeys](https://developer.android.com/tools/agents/android-cli/journeys).

### Headless Emulators & Device Hub

Run a virtual device with no window, then look at it only when you need to.

```bash
android emulator list --long                    # virtual devices (AVDs)
android emulator create --list-profiles         # profiles you can create from
android emulator start --headless medium_phone  # no emulator window (add --cold for a cold boot)
android device hub                              # desktop window: mirror and control a device or emulator
android device hub --device=medium_phone        # starts that AVD headless first if it is not running
android device hub --device=localhost:44767 --codec=vp9   # remote device, video codec (avc, hevc, vp8, vp9, av01)
android emulator stop medium_phone              # closing the hub window does NOT stop the emulator
```

Device Hub mirrors live display and audio, forwards touch, rotation and keyboard, and adds emulator controls (battery, cellular, microphone, fingerprint, multi-display). Remote devices connected with `android device remote connect` appear too. Log: `~/.android/device-hub.log`. Docs: [android device hub](https://developer.android.com/tools/agents/android-cli/commands/device_hub).

### Agent Plugins

The CLI ships as an official plugin that adds the `android-cli` skill. In Antigravity it also shows Compose Previews and Device Hub inside the agent window. Docs: [agent plugins](https://developer.android.com/tools/agents/android-cli/agent-plugins).

```bash
# Claude Code
claude plugin marketplace add android/android-cli-plugin
claude plugin install android-cli@android-cli-plugin

# Codex
codex plugin marketplace add android/android-cli-plugin
codex plugin add android-cli@android-cli-plugin

# Antigravity
agy plugin install android-cli-plugin@antigravity-plugins-official
```

## Android Skills

[github.com/android/skills](https://github.com/android/skills) holds AI-optimized, modular `SKILL.md` instructions that ground agents on Android tasks where models tend to underperform (newer frameworks, migrations, performance). They follow the open [agent skills](https://agentskills.io/home) standard, so any tool that supports skills can use them. Docs: [Android skills](https://developer.android.com/tools/agents/android-skills).

```bash
android skills list                          # available and installed skills
android skills find compose                  # search by keyword
android skills add r8-analyzer --project=.   # one skill into this project
android skills add --all                     # every skill, for all detected agents
android skills add navigation-3 --agent=<agent>   # limit to specific agents (comma-separated)
android skills update --all                  # update all (or name one: wear-compose-m3)

# As a plugin
/plugin marketplace add android/skills        # Claude Code
/plugin install android-skills@android-skills
codex plugin marketplace add android/skills   # Codex
codex plugin add android-skills@android-skills
```

Without `--all`, only the `android-cli` skill is installed. With no agent directories present, skills go to `~/.gemini/antigravity/skills`. Agents activate a skill on their own when the task matches, for example "Make my app UI edge-to-edge." If you customize a skill, rename it so updates do not overwrite your changes.

### Skills in the Repo

| Area | Skills |
|---|---|
| Build | `agp-9-upgrade` |
| Compose | `adaptive`, `jetpack-compose-performance`, `migrate-xml-views-to-jetpack-compose`, `ink-app-builder`, `ink-custom-brush-builder` |
| Navigation | `navigation-3`, `navigation-event` |
| System | `edge-to-edge`, `glance-appwidget-updates-and-memory`, `glance-canonical-layouts` |
| Performance | `r8-analyzer`, `anr-audit-and-fix`, `android-profiler` |
| Security | `android-intent-security`, `android-jni-security`, `android-permissions-security` |
| Identity | `credential-holder`, `credential-issuer`, `credential-verifier`, `phone-number-verification`, `restore-credentials`, `verified-email` |
| On-device AI | `appfunctions`, `litert-lm`, `litert-runtime`, `ml-kit-genai-decision`, `ml-kit-genai-embedding`, `ml-kit-genai-prompt-api`, `mlkit-agent-api` |
| Play | `play-billing-library-version-upgrade`, `play-policy-insights`, `engage-sdk-integration` |
| Media and camera | `camerax`, `media3-cast-integration` |
| Form factors | `wear-compose-m3`, `wear-widgets`, `leanback-to-compose-tv-migration`, `android-for-cars-parked-apps`, `display-glasses-with-jetpack-compose-glimmer`, `projected-hardware` |
| Testing and tooling | `testing-setup`, `android-cli` |
| Migration | `ios-to-android` |

44 skills as of 2026-12-14. The list grows; use `android skills list` for the current set.

### Now in Android (reference app)

[github.com/android/nowinandroid](https://github.com/android/nowinandroid) is the app to read when you want to see current Android practice end to end: Kotlin and Jetpack Compose only, fully modularized, following the official architecture guidance.

```text
Open in Android Studio, run configuration "app"
Build variants that run: demoDebug, demoRelease   (the prod variants need a backend that is not public)
Read next: docs/ArchitectureLearningJourney.md, docs/ModularizationLearningJourney.md
Content shown: the Now in Android series (developer.android.com/series/now-in-android)
```

## Key Points

- Use Jetpack Compose for modern UI development
- Implement proper permission handling for API 23+
- Follow Material Design guidelines
- In View-based screens, use View Binding for view references
- Implement proper lifecycle management
- Read Now in Android for current architecture and modularization practice
- Install Android skills and the Android CLI plugin so agents follow Android-recommended patterns
- Run emulators headless (`android emulator start --headless`) in scripts and CI, open Device Hub only when you need to look

## See Also

- [Maestro](/tools/maestro/) - YAML commands, selectors, state property assertions, and CLI flags
- [Android Testing with Maestro](/platforms/android-testing/) - Maestro setup, emulators, flows, and Android debugging
- [Android Testing (Skill)](/skills/android-testing/) - Step-by-step emulator test runbook
- [Kotlin Programming](/programming/kotlin)
- [ADB Tools](/tools/adb)
- [Android CLI documentation](https://developer.android.com/tools/agents/android-cli)
- [Android skills repository](https://github.com/android/skills)
- [Now in Android](https://github.com/android/nowinandroid)
- [Android Developers Blog](https://android-developers.googleblog.com/)