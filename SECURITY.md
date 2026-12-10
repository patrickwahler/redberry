# Sicherheitsrichtlinie (Security Policy)

## Unterstützte Versionen

Sicherheitsupdates werden stets für das aktuellste Release über den eingebauten OTA-Updater sowie als neues SD-Karten-Image bereitgestellt.

## Sicherheitslücke melden

Bitte melde Sicherheitslücken **nicht** über öffentliche GitHub Issues. Nutze stattdessen **GitHub Security Advisories** („Report a vulnerability“ im Security-Tab des Repositories).

## Sicherheitshinweis zum Betrieb

RedBerry startet standardmäßig ohne Login für ein einfaches Onboarding im privaten Heimnetz. Wenn dein Raspberry Pi aus dem Internet oder einem geteilten Netzwerk erreichbar ist, aktiviere unbedingt die integrierte Authentifizierung in den RedBerry-Einstellungen und gib im Router ausschließlich die benötigten Minecraft-Ports (z. B. `25565/tcp`) frei — **niemals** Port `80` des Admin-Panels ungeschützt ins Internet.
