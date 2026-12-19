#!/bin/sh
# Screenshot the app templates for the film (2x scale). Needs Chrome and an internet connection for fonts.
set -e
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
dir=$(cd "$(dirname "$0")" && pwd -W 2>/dev/null || pwd)
shot() { # template width height output [query]
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 \
    --virtual-time-budget=6000 --window-size="$2,$3" --screenshot="$dir/public/$4" "file:///$dir/shots.html?t=$1$5"
}
shot restaurant 1280 800 app-site.png "&art=juniper-hero.jpg"
shot dashboard 1280 800 app-dashboard.png
shot mobile 500 1083 app-mobile.png
