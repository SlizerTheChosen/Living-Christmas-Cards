P=python3
printf '%s\n' "$@" | xargs -P 2 -I{} sh -c "[ -f {}/a.npy ] || $P matte.py {} >/tmp/m_{}.log 2>&1; $P prep_card.py {} 2>&1 | tail -1"
