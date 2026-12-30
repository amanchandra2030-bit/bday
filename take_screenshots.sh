#!/bin/bash
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
mkdir -p screenshots

for vp in "1440,900:1440" "1920,1080:1920" "390,844:390"; do
  IFS=":" read -r size label <<< "$vp"
  echo "Taking screenshots at ${label} ($size)..."
  EXTRA_FLAGS=""
  if [ "$label" = "390" ]; then
    EXTRA_FLAGS="--user-agent=Mozilla/5.0_(iPhone;_CPU_iPhone_OS_16_0_like_Mac_OS_X)_AppleWebKit/605.1.15_(KHTML,_like_Gecko)_Version/16.0_Mobile/15E148_Safari/604.1 --force-device-scale-factor=1"
  fi
  "$CHROME" --headless --disable-gpu --hide-scrollbars --virtual-time-budget=2000 $EXTRA_FLAGS --screenshot="screenshots/home_${label}.png" --window-size="$size" "http://localhost:8080/#home"
  "$CHROME" --headless --disable-gpu --hide-scrollbars --virtual-time-budget=2000 $EXTRA_FLAGS --screenshot="screenshots/card_page_${label}.png" --window-size="$size" "http://localhost:8080/card.html"
  "$CHROME" --headless --disable-gpu --hide-scrollbars --virtual-time-budget=2000 $EXTRA_FLAGS --screenshot="screenshots/card_${label}.png" --window-size="$size" "http://localhost:8080/#card"
done

echo "Screenshots done!"
