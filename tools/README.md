# Reproduce the study

Playing [the packed game](../Play.html) needs only a desktop browser. [pack.py](pack.py) rebuilds it with Python’s standard library. The following tools are optional. Run commands from the repository root. Tests and captures use an isolated Playwright profile and a temporary loopback HTTP server. The game needs no remote assets.

## Environment

The recorded tests used Python 3.15 on arm64 macOS and the [pinned packages](requirements.txt). The film and frame-analysis scripts also expect FFmpeg on the path. Set up a private environment before running them.

```sh
mkdir -p .work
python3 -m venv .work/env
source .work/env/bin/activate
python -m pip install -r tools/requirements.txt
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.work/bin"
python -m playwright install chromium --only-shell
```

[Browser setup](capture.py) uses Metal on macOS and SwiftShader elsewhere by default. Override with `ANGLE=swiftshader` or the supported ANGLE backend of your choice. `TEST_CHANNEL=chrome` selects an installed copy of Chrome. `PACKED=1` starts the game directly from Play.html in tests that support it. Run the offline comparison and playback check with PACKED unset.

## Check a build

```sh
python tools/pack.py
python tools/offline.py
PACKED=1 python tools/check.py
PACKED=1 python tools/travel.py
PACKED=1 python tools/explore.py
PACKED=1 python tools/effects.py
python tools/gallery.py
python tools/evidence.py
PACKED=1 python tools/measure.py 1280 --tour
```

[offline.py](offline.py) compares the packed page and source at all eleven times. [check.py](check.py) operates the controls. [travel.py](travel.py) measures discontinuities on specific paths and [explore.py](explore.py) saves side and rear views. [effects.py](effects.py) checks individual switches, exact restoration, slider memory and the water clock. [gallery.py](gallery.py) checks the stills, wipe and live links. [measure.py](measure.py) samples animation intervals with no canvas readback. Run it alone. Omit `--tour` for only the two short samples.

For the additional engine smoke tests, install the corresponding test browsers.

```sh
python -m playwright install webkit firefox
python tools/engines.py
```

## Capture and review

The following commands replace the generated media at the named destinations. Use a different directory under `.work/` to experiment. [capture.py](capture.py) also writes a diagnostic contact sheet beside the capture folder.

```sh
PACKED=1 python tools/capture.py docs/match
PACKED=1 python tools/film.py play docs/gameplay.mp4 1280 60
PACKED=1 python tools/film.py tour .work/tour.mp4 960 60
python tools/comparison.py .work/tour.mp4 docs/motion.mp4
TEST_CHANNEL=chrome python tools/playback.py
python tools/evidence.py
```

[film.py](film.py) steps requestAnimationFrame while dispatching actual keyboard events. It reads the resulting WebGL frame before the browser discards the buffer. [record.py](record.py) is the older real-time MediaRecorder experiment retained to compare encoder load. Its timing varies under load. [comparison.py](comparison.py) requires the supplied `references/the-kings-surveyor-chamber.mp4` and uses only its video stream. [playback.py](playback.py) requires an H.264-capable browser, plays the videos at 1× and saves time-spaced samples. [evidence.py](evidence.py) checks the two sets of cuts and the saved stills, and computes green-channel spectra when the original file is present.

## Rebuild the reading material

[figures.py](figures.py) lays out real browser captures with HTML labels, SVG overlays and measurement diagrams. Run `effects.py` and `explore.py` first and keep the original video available for the chart. The intermediate images in [studies](../docs/studies/) are historical captures from earlier commits. [reading.py](reading.py) renders the two Markdown files as local HTML. Their images, source paths and playable links stay relative.

```sh
python tools/figures.py
python tools/reading.py
python tools/verify.py
```
