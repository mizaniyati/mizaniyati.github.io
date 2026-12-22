#!/bin/sh
# يُشغَّل قبل كل رفع: يعطي النسخة رقماً جديداً، فيتحدّث الموقع تلقائياً عند المستخدمين
# Run before every release: stamps a new build number so users get the update automatically
set -e
cd "$(dirname "$0")"
B=$(date +%Y%m%d%H%M%S)
sed -i "s/^const BUILD='[0-9]*';/const BUILD='$B';/" js/app.js
sed -i "s/?v=[0-9]*\"/?v=$B\"/g" index.html
printf '{"build": "%s"}\n' "$B" > version.json
grep -q "const BUILD='$B'" js/app.js || { echo "BUILD not updated in js/app.js" >&2; exit 1; }
echo "$B"
