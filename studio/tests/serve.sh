curl -s -o /dev/null -m 2 localhost:8123/ || (setsid nohup python3 -m http.server 8123 -d . >/dev/null 2>&1 &) ; sleep 1
