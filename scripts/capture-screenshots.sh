#!/bin/bash
set -e
mkdir -p screenshots

ROUTES=("" "tiktok-shop-fee-calculator-us" "etsy-fee-calculator" "lemon-squeezy-vs-gumroad-calculator" "compare-platform-fees")

for route in "${ROUTES[@]}"; do
  name="${route:-home}"
  url="http://localhost:4173/${route}"
  
  echo "Capturing $name Desktop (1440x900)..."
  google-chrome --headless --disable-gpu --no-sandbox --window-size=1440,900 --hide-scrollbars --screenshot="screenshots/${name}_desktop.png" "$url"
  
  echo "Capturing $name Mobile (390x844)..."
  google-chrome --headless --disable-gpu --no-sandbox --window-size=390,844 --hide-scrollbars --screenshot="screenshots/${name}_mobile.png" "$url"
done

echo "All screenshots captured in screenshots/ directory."
ls -lh screenshots/
