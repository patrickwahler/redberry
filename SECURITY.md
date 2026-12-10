# Security

If you find a security issue, please don't open a public issue. Use GitHub Security Advisories in the Security tab instead so we can fix it before disclosing.

## Note on home network usage

RedBerry starts without a password by default so first-time setup on a home LAN is quick. If you expose your Pi on a shared network or the internet, turn on password protection in Settings and only port-forward the Minecraft server port (e.g. `25565/tcp`), never port `80` of the admin panel.
