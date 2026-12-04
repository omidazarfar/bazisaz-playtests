#!/bin/bash
# Interactive driver for the official persistent playtest lab (game.mjs playtest): start / send / stop.
D=/home/user/work/pt-live
case "$1" in
start)
  rm -rf $D; mkdir -p $D; mkfifo $D/in
  ( tail -f /dev/null > $D/in & echo $! > $D/holder )   # keep the pipe open
  shift; GAME=$1; OUT=$2; shift 2
  nohup node /home/user/bazisaz/scripts/game.mjs playtest "$GAME" --out "$OUT" "$@" < $D/in > $D/out.log 2> $D/err.log &
  echo $! > $D/pid
  for i in $(seq 1 60); do [ -s $D/out.log ] && break; sleep 0.5; done
  head -c 600 $D/out.log; echo ;;
send)
  n=$(wc -l < $D/out.log); echo "$2" > $D/in
  for i in $(seq 1 600); do m=$(wc -l < $D/out.log); [ "$m" -gt "$n" ] && break; sleep 0.2; done
  tail -n 1 $D/out.log | python3 /home/user/work/build/ptfmt.py ;;
stop)
  echo '{"operation":"close"}' > $D/in; sleep 2; kill $(cat $D/holder) 2>/dev/null; kill $(cat $D/pid) 2>/dev/null; echo stopped ;;
esac
