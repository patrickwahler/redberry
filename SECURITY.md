# Security Policy

## Supported Versions

Security updates are delivered continuously for the latest release via the built-in OTA updater and as fresh SD card images on GitHub Releases.

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues. Instead, use **GitHub Security Advisories** ("Report a vulnerability" in the Security tab of this repository).

## Operational Security Note

RedBerry starts without authentication by default for zero-friction setup on a private home network. If your Raspberry Pi is reachable from the internet or a shared network, enable authentication in RedBerry Settings and only forward the required Minecraft TCP ports (e.g. `25565/tcp`) on your router — **never** expose port `80` of the admin panel directly to the public internet without protection.
