#!/bin/bash
# Device layout check: opens every main screen at 38 real device sizes in headless Chrome and
# reports anything that sticks out sideways, game screens that need scrolling, cut-off text,
# overlapping buttons and small tap targets.
# Usage: node tests/run.js calc && bash tests/devices/run.sh   (needs google-chrome + python3)
set -e; root=$(cd "$(dirname "$0")/../.." && pwd); b=$root/tests/.build
cp "$root/tests/devices/matrix.html" "$b/_t_matrix.html"
(cd "$b" && (curl -s -o /dev/null localhost:8099/ || (nohup python3 -m http.server 8099 >/dev/null 2>&1 &)); sleep 1)
out=/tmp/tps-devices; mkdir -p $out; rm -f $out/*.json
DEV="iPhoneSE1:320x568 GalaxyFold:280x653 iPhoneSE:375x667 iPhone13mini:375x812 iPhone14:390x844 iPhone15:393x852 iPhone11:414x896 iPhoneProMax:430x932 Pixel7:412x915 GalaxyS:360x780 GalaxyA:384x854 SmallAndroid:360x640 ZFoldCover:344x882 PhoneLand:844x390 SELand:667x375 iPhone14App:390x797 iPhone15App:393x793 iPhoneSEBrowser:375x553 iPadMini:744x1133 iPad97:768x1024 iPad10:810x1080 iPadAir:820x1180 iPadPro11:834x1194 iPadPro13:1024x1366 AndroidTab:800x1280 iPad97Land:1024x768 iPadAirLand:1180x820 iPadPro13Land:1366x1024 Laptop:1280x720 Laptop2:1440x900 Desktop:1920x1080 Surface:912x1368 Nest:1024x600"
# the same phones again with Large text on
for d in iPhoneSE1:320x568 SmallAndroid:360x640 iPhoneSE:375x667 iPhone14:390x844 iPhoneProMax:430x932 iPad97:768x1024; do DEV="$DEV ${d%%:*}-large:${d#*:}"; done
for d in $DEV; do IFS=: read n s <<< "$d"; W=${s%x*}; H=${s#*x}; X=""; case $n in *-large) X="&lg";; esac
 ( rm -rf /tmp/cr_mx$n; timeout 120 google-chrome --user-data-dir=/tmp/cr_mx$n --headless=new --no-sandbox --disable-gpu --hide-scrollbars --window-size=$((W+20)),$((H+20)) --virtual-time-budget=30000 --dump-dom "http://localhost:8099/_t_matrix.html?$W&$H$X" 2>/dev/null | sed -n '/<pre/,/<\/pre>/p' | sed 's/<[^>]*>//g' > $out/$n.json ) &
 while [ $(jobs -r | wc -l) -ge 3 ]; do sleep 1; done
done; wait
sed "s#/tmp/aud/mx/#$out/#" "$root/tests/devices/summary.py" | python3 - "$@"
# Guided tour: every step must find its target, keep the spotlight on screen and not cover it.
cp "$root/tests/devices/tour.html" "$b/_t_tour.html"
for spec in "375 667" "390 844" "430 932" "820 1180" "1280 720"; do set -- $spec; echo "== tour $1x$2"
 rm -rf /tmp/cr_tt; timeout 60 google-chrome --user-data-dir=/tmp/cr_tt --headless=new --no-sandbox --disable-gpu --window-size=$(($1+20)),$(($2+20)) --virtual-time-budget=15000 --dump-dom "http://localhost:8099/_t_tour.html?$1&$2&" 2>/dev/null | python3 "$root/tests/devices/tour_check.py" | grep -v "| ok$" || true
done
# The sideways scoreboard: every game on every phone shape.
python3 "$root/tests/devices/side.py" || true
