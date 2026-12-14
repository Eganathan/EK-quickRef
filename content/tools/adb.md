---
title: "ADB (Android Debug Bridge)"
date: 2023-01-01T00:00:00Z
lastmod: 2026-12-14T00:00:00Z
draft: false
description: "Command-line tool for interacting with Android devices, essential for multi-device debugging, app installs, and testing."
categories: ["tools"]
tags: ["adb", "android", "debugging", "development", "cli"]
---

## Overview

Android Debug Bridge (ADB) is a versatile command-line tool that lets you communicate with physical Android devices and emulators. It handles app installation, logcat streaming, file transfers, deep-link testing, port forwarding, and direct shell access.

## Installation

```bash
# Ubuntu/Debian
sudo apt install adb

# macOS
brew install --cask android-platform-tools

# CentOS/RHEL
sudo yum install android-tools

# Windows
# Download from https://developer.android.com/tools/releases/platform-tools
```

## Device Discovery & Targeting

When multiple phones or emulators are connected, prefix any ADB command with a target flag (`-s`, `-d`, `-e`, or `-t`) before the subcommand.

### Listing & Server Control
```bash
# List connected devices and emulators
adb devices

# List devices with product/model/transport_id details
adb devices -l

# Start or restart the adb daemon
adb start-server
adb kill-server

# Get device state (device | offline | bootloader)
adb get-state

# Block until a device comes online
adb wait-for-device
```

### Operating on a Specific Device
```bash
# Target a specific device by serial, emulator ID, or IP:port (from `adb devices`)
adb -s R58M12ABCDE install app.apk
adb -s 192.168.1.45:5555 install app.apk
adb -s emulator-5554 shell
adb -s R58M12ABCDE logcat

# Shortcut flags
adb -d install app.apk            # Targets the only connected physical USB device
adb -e install app.apk            # Targets the only running emulator
adb -t <transport_id> install app.apk  # Targets by transport_id (`adb devices -l`) when two devices share a generic serial

# Pin a default device for the current terminal session
export ANDROID_SERIAL=R58M12ABCDE
adb install app.apk               # Runs against R58M12ABCDE without -s
```

### Wireless Debugging (Wi-Fi)
```bash
# Android 11+ wireless pairing (use IP:port and code from Developer Options)
adb pair 192.168.1.50:37099

# Connect over Wi-Fi
adb connect 192.168.1.50:5555

# Switch a USB-connected device to TCP/IP mode (port 5555)
adb -s R58M12ABCDE tcpip 5555

# Disconnect a wireless device or all wireless devices
adb disconnect 192.168.1.50:5555
adb disconnect
```

## App Management

### Installing & Uninstalling APKs
```bash
# Install an APK
adb install app.apk

# Install onto a specific device when multiple are attached
adb -s R58M12ABCDE install -r app.apk

# Reinstall preserving existing app data
adb install -r app.apk

# Reinstall allowing version code downgrade
adb install -r -d app.apk

# Allow test-only APKs (FLAG_TEST_ONLY)
adb install -t app.apk

# Grant all runtime permissions automatically on install
adb install -g app.apk

# Install split APKs together
adb install-multiple base.apk split_config.arm64_v8a.apk

# Uninstall an app
adb uninstall com.example.app

# Uninstall an app while keeping data and cache
adb uninstall -k com.example.app
```

### Package Inspection, Clear Data & Force Stop
```bash
# List all installed packages (or filter by third-party / keyword)
adb shell pm list packages
adb shell pm list packages -3
adb shell pm list packages -3 | grep example

# Show APK installation path on the device
adb shell pm path com.example.app

# Clear app data and cache (resets app to fresh install state)
adb shell pm clear com.example.app

# Force-stop an app process
adb shell am force-stop com.example.app
```

### Permissions Management
```bash
# Grant or revoke a runtime permission
adb shell pm grant com.example.app android.permission.CAMERA
adb shell pm revoke com.example.app android.permission.CAMERA

# Inspect granted/requested permissions for a package
adb shell dumpsys package com.example.app | grep -i permission
```

## Activity Manager, Intents & Deep Links

```bash
# Launch a specific activity
adb shell am start -n com.example.app/.MainActivity

# Test an App Link / deep link URI
adb shell am start -a android.intent.action.VIEW -d "https://example.com/item/123"

# Test a deep link targeting a specific package on a chosen device
adb -s R58M12ABCDE shell am start -a android.intent.action.VIEW -d "myapp://open/42" com.example.app

# Send a custom broadcast intent
adb shell am broadcast -a com.example.app.REFRESH --es source "cli"

# Check the currently focused Activity on screen
adb shell dumpsys activity top | grep -E "ACTIVITY|Resumed"
```

## File Management

```bash
# Push a local file or directory to the device
adb push local.txt /sdcard/Download/remote.txt

# Pull a file from the device to the current directory
adb pull /sdcard/Download/remote.txt ./local.txt

# List files on the device
adb shell ls -la /sdcard/Download/
```

## Debugging & Logs

### Logcat
```bash
# Stream all logs
adb logcat

# Filter logs only for a running app's PID
adb logcat --pid=$(adb shell pidof -s com.example.app)

# Filter by tag (silence everything else)
adb logcat -s "MyTag:D" "*:S"

# Show only Error logs across the device (quotes stop the shell expanding *)
adb logcat "*:E"

# Clear log buffer and stream with timestamps to a file
adb logcat -c
adb -s R58M12ABCDE logcat -v time > device.log
```

### Shell Access & Device Info
```bash
# Open an interactive shell (on default or specific device)
adb shell
adb -s R58M12ABCDE shell

# Run a single command non-interactively
adb shell "getprop ro.build.version.release"   # Android version
adb shell "getprop ro.product.model"           # Device model
adb shell wm size                              # Screen resolution
adb shell wm density                           # Screen density (dpi)
```

## UI Testing, Screenshots & Networking

### Screenshots & Screen Recording
```bash
# Capture a screenshot straight to your computer (no temp file on device)
adb exec-out screencap -p > screenshot.png
adb -s R58M12ABCDE exec-out screencap -p > screenshot.png

# Capture on device then pull
adb shell screencap /sdcard/screenshot.png
adb pull /sdcard/screenshot.png .

# Record the screen (default max 180s; stop early with Ctrl+C)
adb shell screenrecord --time-limit 30 /sdcard/demo.mp4
adb pull /sdcard/demo.mp4 .
```

### Input Simulation & Display Modes
```bash
# Type text (%s represents a space)
adb shell input text "hello%sworld"

# Send key events (3=Home, 4=Back, 26=Power, 66=Enter)
adb shell input keyevent 4

# Tap or swipe by pixel coordinates
adb shell input tap 500 1200
adb shell input swipe 500 1500 500 500 300

# Toggle system Dark Mode
adb shell cmd uimode night yes
adb shell cmd uimode night no
```

### Port Forwarding & Reverse Proxying
```bash
# Expose a device port on your host machine
adb forward tcp:8080 tcp:8080
adb forward --list

# Expose your host server (e.g., local API on 8080) to the Android device
adb reverse tcp:8080 tcp:8080
adb reverse --list

# Reboot device (normal, bootloader, or recovery)
adb reboot
adb reboot bootloader
```

## Quick Reference

| Flag / Command | Purpose |
| --- | --- |
| `adb devices -l` | List devices with model & `transport_id` |
| `adb -s <serial> <cmd>` | Run command on device with matching serial or `IP:port` |
| `adb -d` / `adb -e` / `adb -t <id>` | Target only USB device (`-d`), emulator (`-e`), or `transport_id` (`-t`) |
| `ANDROID_SERIAL=<serial>` | Set default target device for current shell |
| `adb install -r -d <apk>` | Reinstall APK allowing downgrade |
| `adb shell pm clear <pkg>` | Wipe app data and cache |
| `adb logcat --pid=$(adb shell pidof -s <pkg>)` | Stream logs for a single app |
| `adb exec-out screencap -p > out.png` | Save screenshot straight to host |
| `adb reverse tcp:8080 tcp:8080` | Let device hit host `localhost:8080` |

## See Also

- [Official ADB Documentation](https://developer.android.com/tools/adb)
- [Android Developer Documentation](https://developer.android.com/)
