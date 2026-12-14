# Anki Desktop Docker (KasmVNC)

[![Build and Push](https://github.com/SomeonesGon/anki-desktop-docker/actions/workflows/build.yml/badge.svg)](https://github.com/SomeonesGon/anki-desktop-docker/actions/workflows/build.yml)

> Forked from [chrislongros/anki-desktop-docker](https://github.com/chrislongros/anki-desktop-docker), updated for Anki 26.x. This fork uses the [JSchoreels/anki](https://github.com/JSchoreels/anki) build, AnkiConnect Extended, Anki Beacon, and a fork of Local Audio for Yomichan with remote access support. See [Added and Swapped Technologies](#added-and-swapped-technologies).

High-performance browser-accessible Anki Desktop using [LinuxServer's KasmVNC](https://github.com/linuxserver/docker-baseimage-kasmvnc) for optimal streaming performance.

**🆕 Supports Anki 26.x with its self-contained bundle format (no launcher, no system Python required).**

![Anki Desktop Docker Screenshot](https://raw.githubusercontent.com/chrislongros/anki-desktop-docker/main/.github/screenshot.png)

## Features

- 🚀 **High Performance** - KasmVNC provides WebP compression and adaptive encoding for smooth browser experience
- 🆕 **Anki 26.x** - Uses Anki's self-contained bundle (no system Python, no launcher)
- 🌐 **Browser Access** - No VNC client needed, just open your browser
- 🔄 **Custom Sync Server** - Configure your own Anki sync server via environment variable
- 🔌 **AnkiConnect Built-in** - Auto-installed and pre-configured on port 8765
- 📡 **Anki Beacon Built-in** - Auto-installed webhook emitter for event-driven integrations
- 🔊 **Local Audio for Yomichan Built-in** - Auto-installed and pre-configured on port 5050
- 📦 **Multi-arch** - Supports both amd64 and arm64 platforms
- 🔒 **Secure** - Optional HTTPS support on port 3001
- 💾 **Persistent Data** - Volume mount preserves all Anki data
- ❤️ **Healthcheck** - Built-in container health monitoring

## Added and Swapped Technologies

This fork is based on [chrislongros/anki-desktop-docker](https://github.com/chrislongros/anki-desktop-docker). These parts differ from the upstream project:

| Area | Upstream | This fork |
|------|----------|-----------|
| Anki build | Anki from [ankitects/anki](https://github.com/ankitects/anki) | Anki from the [JSchoreels/anki](https://github.com/JSchoreels/anki) fork. `latest` resolves the newest fork release at build time. |
| AnkiConnect addon | FooSoft AnkiConnect (addon `2055492159`) | [AnkiConnect Extended](https://github.com/JSchoreels/anki-connect) (addon `1635024181`) from the JSchoreels fork. The old addon is removed on start. |
| Anki Beacon addon | Not included | [Anki Beacon](https://github.com/bpwhelan/AnkiBeacon) (addon `1577021707`) by bpwhelan |
| Local audio addon | Not included | [Local Audio for Yomichan](https://github.com/SomeonesGon/local-audio-yomichan-remote) (addon `local-audio-yomichan`), a fork of `yomidevs/local-audio-yomichan` with remote access support. The image pulls the fork's `master` branch. |
| Audio playback | Anki audio goes to no sound device | `mpv` is installed and PulseAudio is routed with `PULSE_RUNTIME_PATH=/defaults` and `PULSE_SERVER=unix:/defaults/native`, so Anki and mpv playback reaches the browser. |
| Bundle unpacking | Not needed | `zstd` and `unzstd` unpack the Anki `.tar.zst` release. |
| Browser audio | `kclient` audio starts only after you click the speaker icon | `kclient` is patched with `public/js/audio-autostart.js`. The audio stream starts on the first click, tap or key press. The speaker icon still mutes and unmutes. |

Behavior that this fork adds:

- AnkiConnect listens on `0.0.0.0` with CORS `*`, so remote clients can use it.
- Anki Beacon writes a config file when `ANKIBEACON_URL` is set.
- The Local Audio server binds to `0.0.0.0` and builds audio URLs from the request `Host` header.
- On every start, the Local Audio addon code is refreshed from the image when it differs, and `user_files` and `config.json` are kept.
- The KasmVNC browser client turns its audio stream on by itself, so you hear card audio without extra setup.

## Comparison with Other Projects

| Feature | This Project | Others |
|---------|--------------|--------|
| Anki Version | **26.x (latest)** | Pinned to old versions |
| VNC Technology | **KasmVNC** (high performance) | noVNC (basic) |
| AnkiConnect | **Auto-installed & pre-configured** | Manual setup |
| Anki Beacon | **Auto-installed** | ❌ None |
| Local Audio (Yomichan/Yomitan) | **Auto-installed & pre-configured** | Manual setup |
| System Python | **Not required** (self-contained) | Required |
| Healthcheck | **✅ Built-in** | ❌ None |
| Multi-arch | **✅ amd64 + arm64** | Often amd64 only |

## Quick Start

### Docker Run

```bash
docker run -d \
  --name anki-desktop \
  -p 3000:3000 \
  -p 8765:8765 \
  -p 5050:5050 \
  -v anki_data:/config \
  --security-opt seccomp=unconfined \
  --shm-size=1gb \
  ghcr.io/someonesgon/anki-desktop-docker:latest
```

Then open **http://localhost:3000** in your browser.

### Docker Compose

```yaml
services:
  anki-desktop:
    image: ghcr.io/someonesgon/anki-desktop-docker:latest
    container_name: anki-desktop
    ports:
      - "3000:3000"    # HTTP
      - "3001:3001"    # HTTPS (optional)
      - "8765:8765"    # AnkiConnect API
      - "7275:7275"    # Anki Beacon webhook (optional)
      - "5050:5050"    # Local Audio Server (Yomichan/Yomitan)
    volumes:
      - anki_data:/config
    environment:
      - PUID=1000
      - PGID=1000
      - TZ=Europe/Berlin
      # Optional: Custom sync server
      # - ANKI_SYNC_SERVER=http://your-sync-server:8080
    security_opt:
      - seccomp=unconfined
    shm_size: 1gb
    restart: unless-stopped

volumes:
  anki_data:
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PUID` | `1000` | User ID for file permissions |
| `PGID` | `1000` | Group ID for file permissions |
| `TZ` | `UTC` | Timezone |
| `ANKI_SYNC_SERVER` | - | Custom Anki sync server URL (e.g., `http://192.168.1.100:8080`) |
| `CUSTOM_USER` | `abc` | User name for the optional web password |
| `PASSWORD` | - | Set a password to protect the web UI with basic auth. No password when unset |
| `CUSTOM_PORT` | `3000` | HTTP port |
| `CUSTOM_HTTPS_PORT` | `3001` | HTTPS port |
| `ANKICONNECT_ENABLED` | `true` | Auto-install and configure AnkiConnect |
| `ANKICONNECT_PORT` | `8765` | Port AnkiConnect listens on |
| `ANKIBEACON_ENABLED` | `true` | Auto-install Anki Beacon |
| `ANKIBEACON_URL` | - | Webhook URL Anki Beacon posts events to (uses addon default if unset) |
| `LOCALAUDIO_ENABLED` | `true` | Auto-install Local Audio Server for Yomichan |
| `LOCALAUDIO_PORT` | `5050` | Port Local Audio Server listens on |

## Ports

| Port | Description |
|------|-------------|
| `3000` | HTTP web interface (optional basic auth with `PASSWORD`) |
| `3001` | HTTPS web interface (optional basic auth with `PASSWORD`) |
| `8765` | AnkiConnect API |
| `7275` | Anki Beacon webhook (default; expose only if your receiver is on the host) |
| `5050` | Local Audio Server for Yomichan/Yomitan |

## Volumes

| Path | Description |
|------|-------------|
| `/config` | Anki data and settings - **must be persisted** |

## Upgrading Anki Version

To upgrade to a newer Anki release, rebuild the image with the new version:

```bash
docker build --build-arg ANKI_VERSION=26.09.4 -t anki-desktop .
```

Or set it in `docker-compose.yml`:

```yaml
build:
  context: ./
  args:
    ANKI_VERSION: "26.09.4"
```

## Optional Password Protection

The web UI on ports 3000 and 3001 has no password by default. To protect it, set `CUSTOM_USER` and `PASSWORD`:

```yaml
environment:
  - CUSTOM_USER=admin
  - PASSWORD=change-me
```

Or with `docker run`:

```bash
docker run -d \
  --name anki-desktop \
  -p 3000:3000 \
  -p 8765:8765 \
  -p 5050:5050 \
  -e CUSTOM_USER=admin \
  -e PASSWORD=change-me \
  -v anki_data:/config \
  --security-opt seccomp=unconfined \
  --shm-size=1gb \
  ghcr.io/someonesgon/anki-desktop-docker:latest
```

The browser asks for the user name and password before it shows Anki. Without `PASSWORD`, the page opens with no login.

Notes:

- The password only guards ports 3000 and 3001. AnkiConnect (`8765`), Anki Beacon (`7275`) and the Local Audio server (`5050`) stay open. Use a firewall or bind them to `127.0.0.1` if you need them closed.
- The password does not stop Anki from starting. Anki still starts on boot inside the container.
- If a browser saved the old login, reload the page or clear the saved password for the site.

## Custom Sync Server

To use your own [anki-sync-server](https://github.com/ankitects/anki/tree/main/rslib/sync), set the `ANKI_SYNC_SERVER` environment variable:

```bash
docker run -d \
  --name anki-desktop \
  -p 3000:3000 \
  -v anki_data:/config \
  -e ANKI_SYNC_SERVER=http://192.168.1.100:8080 \
  --security-opt seccomp=unconfined \
  --shm-size=1gb \
  ghcr.io/someonesgon/anki-desktop-docker:latest
```

## CJK Font Support

To add Chinese, Japanese, or Korean font support:

```yaml
environment:
  - DOCKER_MODS=linuxserver/mods:universal-package-install
  - INSTALL_PACKAGES=fonts-noto-cjk
```

## Building Locally

```bash
git clone https://github.com/SomeonesGon/anki-desktop-docker.git
cd anki-desktop-docker
docker build -t anki-desktop .
```

## TrueNAS SCALE Deployment

For TrueNAS SCALE users, create a custom app with these settings:

```yaml
Container Image: ghcr.io/someonesgon/anki-desktop-docker:latest
Security Context:
  - seccomp: unconfined
Resources:
  - Shared Memory Size: 1Gi
Ports:
  - 3000:3000 (Web UI)
  - 8765:8765 (AnkiConnect)
  - 7275:7275 (Anki Beacon, optional)
  - 5050:5050 (Local Audio Server, optional)
Storage:
  - Host Path or PVC → /config
Environment:
  - PUID: 1000
  - PGID: 1000
  - TZ: Europe/Berlin
  - ANKI_SYNC_SERVER: http://your-sync-server:8080 (optional)
```

## Technical Details

### Why KasmVNC?

Traditional noVNC setups suffer from high latency and poor image quality. KasmVNC provides:
- WebP adaptive compression
- Low-latency streaming optimized for web browsers
- Better color reproduction
- Reduced bandwidth usage

### Anki 26.x Bundle Format

Anki 26.x ships as a self-contained tarball with:
- A native ELF binary (`anki`) that embeds its own Python 3.13 launcher
- A bundled `python/` runtime (no system Python needed)
- All app packages included

This project installs the bundle to `/opt/anki/` at build time. No launcher download step, no first-run setup dialog.

### Required Docker Flags

- `--security-opt seccomp=unconfined` - Required for Qt/Chromium sandboxing
- `--shm-size=1gb` - Prevents shared memory issues with Qt WebEngine

## Troubleshooting

### Black screen / Anki won't start
Check container logs: `docker logs anki-desktop`

Common fixes:
- Ensure `--security-opt seccomp=unconfined` is set
- Ensure `--shm-size=1gb` is set
- Try restarting the container

### Slow performance
- Click the gear icon in KasmVNC toolbar to adjust quality settings
- Reduce video quality for slower networks

### A new image does not update the built-in add-ons

The startup script is copied from the image to `/config/.config/openbox/autostart` one time only, when the file does not exist. `/config` is persistent, so your container keeps running the old copy of the script. New logic in a newer image, such as the add-on code refresh, then never runs.

To load the script from the current image and apply the add-on update:

```bash
docker exec anki-desktop cp /defaults/autostart /config/.config/openbox/autostart
docker compose restart anki-desktop
```

Check the log after the restart:

```bash
docker logs anki-desktop 2>&1 | grep -i "yomichan"
```

### No sound in the browser

The browser client starts audio on your first click, tap or key press on the page. If you still hear nothing:

- Click once anywhere on the page. Then start the audio again.
- Check that the browser tab is not muted, and that the site is allowed to play sound.
- Check the volume in the KasmVNC control bar.
- Test PulseAudio in the container:
  ```bash
  docker exec anki-desktop bash -lc 'pactl -s unix:/defaults/native list short sinks'
  ```
  You must see the `auto_null` sink. The browser client records audio from `auto_null.monitor`.

A container made from an older image keeps the old client files. Rebuild the image or pull the new one to get the audio change.

### AnkiConnect

AnkiConnect is **auto-installed and pre-configured**. Port 8765 is already exposed. No manual steps required.

Test it:
```bash
curl http://localhost:8765 -X POST -d '{"action": "version", "version": 6}'
```

To disable AnkiConnect:
```yaml
environment:
  - ANKICONNECT_ENABLED=false
```

### Anki Beacon

[Anki Beacon](https://ankiweb.net/shared/info/1577021707) is **auto-installed**. It emits webhook events (e.g. `note_added`) to configurable HTTP endpoints, so external tools can react to Anki events without polling AnkiConnect.

By default it uses the addon's own built-in config (`http://127.0.0.1:7275/anki/events`). To point it at a different URL, set `ANKIBEACON_URL`:

```yaml
environment:
  - ANKIBEACON_URL=http://my-automation-server:7275/anki/events
```

Anki Beacon POSTs JSON events like:
```json
{"type": "note_added", "note_id": 123456789}
```

For advanced configuration (multiple URLs, heartbeat intervals, custom headers), edit the config directly at `anki_data/.local/share/Anki2/addons21/1577021707/config.json` or via **Tools → Add-ons → Anki Beacon → Config** inside Anki.

To disable Anki Beacon:
```yaml
environment:
  - ANKIBEACON_ENABLED=false
```

### Local Audio Server for Yomichan

[Local Audio Server for Yomichan](https://github.com/SomeonesGon/local-audio-yomichan-remote) is **auto-installed** and configured to bind to `0.0.0.0:5050` so it works with Docker port mapping (`-p 5050:5050`). Returned audio URLs follow the host the client used, so `http://127.0.0.1:5050/...` is used in a local browser and the container's address is used for remote/tailnet access.

The add-on is added into your existing `/config` volume on startup without modifying your profiles, decks, or other add-ons. On every start the entrypoint compares the add-on code with the copy in the image. If they differ, it copies the new code. It keeps `user_files` and `config.json`, so your audio collections and custom keys (such as `sources`) stay, while `port` stays synced to `LOCALAUDIO_PORT`. If the code is the same, it writes nothing and logs `Local Audio for Yomichan is up to date.`

```
[INFO] Local Audio for Yomichan is up to date.
[INFO] Local Audio for Yomichan configured on 0.0.0.0:5050
```

AnkiConnect and Anki Beacon are different: the entrypoint installs them only when their add-on folder is missing. A newer image does not replace their code.

#### Setup

1. **Expose port `5050`** in your `docker run` command or `docker-compose.yml` (`-p 5050:5050`).
2. **Download your audio collections** (e.g., `nhk16_files`, `shinmeikai8_files`, `forvo_files`, `jpod_files`, `jpod_alternate_files`, `ozk5_files`, and optionally `jmdict_forms.json`) following the [local-audio-yomichan-remote](https://github.com/SomeonesGon/local-audio-yomichan-remote#installation) instructions.
3. **Place the extracted folders/files** inside your persistent `/config` volume under:
   ```
   anki_data/.local/share/Anki2/addons21/local-audio-yomichan/user_files/
   ```
   For example:
   ```
   anki_data/.local/share/Anki2/addons21/local-audio-yomichan/user_files/
   ├── forvo_files/
   ├── jmdict_forms.json        # optional
   ├── jpod_alternate_files/
   ├── jpod_files/
   ├── nhk16_files/
   ├── ozk5_files/
   └── shinmeikai8_files/
   ```
4. **Regenerate the audio database**:
   - In Anki (via the web UI at `http://localhost:3000`), go to **Tools → Local Audio Server → Regenerate database** (or **Show statistics** to verify indexed entries).
   - If you placed the files before starting the container for the first time, the database is generated automatically on startup.
5. **Configure Yomitan / Yomichan** in your browser:
   - Open Yomitan Settings → **Audio** → **Configure audio playback sources**.
   - Add a **Custom URL (JSON)** source with URL:
     ```
     http://localhost:5050/?term={term}&reading={reading}
     ```
   - For Yomitan running on another device (e.g. over Tailscale), use the container's address instead of `localhost`:
     ```
     http://<container-host-or-ip>:5050/?term={term}&reading={reading}
     ```

#### Testing & Customization

Test the server from your host:
```bash
curl http://localhost:5050/
curl "http://localhost:5050/?term=読む&reading=よむ"
```

To use a custom port (updates `config.json` `"port"` without overwriting custom `"sources"`):
```yaml
environment:
  - LOCALAUDIO_PORT=5051
ports:
  - "5051:5051"
```

To disable it:
```yaml
environment:
  - LOCALAUDIO_ENABLED=false
```

## License

MIT License - see [LICENSE](LICENSE)

## Credits

- [Anki](https://apps.ankiweb.net/) - Powerful, intelligent flashcards
- [LinuxServer.io](https://www.linuxserver.io/) - KasmVNC base image
- [KasmVNC](https://kasmweb.com/kasmvnc) - High-performance VNC
- [JSchoreels/anki](https://github.com/JSchoreels/anki) - Anki build used by this fork
- [AnkiConnect Extended](https://github.com/JSchoreels/anki-connect) - Anki API addon by JSchoreels (fork of FooSoft/anki-connect, addon code 1635024181)
- [Anki Beacon](https://github.com/bpwhelan/AnkiBeacon) - Webhook event emitter by bpwhelan
- [Local Audio for Yomichan](https://github.com/SomeonesGon/local-audio-yomichan-remote) - Local audio server addon (fork with remote access support)
