#!/usr/bin/env sh
# Spuštění Inspector's Ledger (tahák pro Papers, Please) na http://localhost:4321 – ./start.sh (Ctrl+C server zastaví).
cd "$(dirname "$0")" || exit 1
URL="http://localhost:4321/"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js není nainstalovaný (potřeba 22.23+): https://nodejs.org/ nebo přes nvm."
  exit 1
fi

# odpovídá server? (přes Node, nezávisí na curl/wget)
alive() { node -e "fetch('$URL').then(() => process.exit(0), () => process.exit(1))" 2>/dev/null; }
open_url() {
  if command -v xdg-open >/dev/null 2>&1; then xdg-open "$URL" >/dev/null 2>&1
  elif command -v open >/dev/null 2>&1; then open "$URL"
  else echo "Otevři $URL"; fi
}

# už běží? jen otevři prohlížeč
if alive; then open_url; exit 0; fi

if [ ! -d node_modules ]; then
  echo "První spuštění: instaluji závislosti, chvíli to potrvá…"
  npm install || exit 1
fi

# až server odpoví, otevři prohlížeč (na pozadí)
( i=0; while [ "$i" -lt 180 ]; do if alive; then open_url; break; fi; i=$((i + 1)); sleep 1; done ) &

echo "Spouštím tahák na $URL (Ctrl+C ho zastaví)"
exec npm run dev
