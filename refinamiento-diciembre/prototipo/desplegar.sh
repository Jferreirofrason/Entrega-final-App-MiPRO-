#!/bin/zsh
# Despliega la COPIA "MiPRO · Refinamiento diciembre" en SU PROPIO proyecto
# de Vercel.
#
#   app-mipro-refinamiento-diciembre
#
# Esta copia es independiente del prototipo publicado. El original sigue
# viviendo en ../AppMiPRO y publica en app-mipro-app, app-mipro y
# app-mipro-pago-sin-tarjetas: este script NO puede tocar ninguno de los
# tres. El guard de abajo corta si el nombre del proyecto no es el nuevo,
# y la carpeta de trabajo también es propia (.deploy-mipro-refinamiento),
# así que no comparte vinculación .vercel con el original.
#
# Vercel rechaza un deploy desde una carpeta con .git, así que se trabaja
# sobre una copia. Se reconstruye sola si la carpeta de trabajo se limpió.
set -e

PROYECTO="app-mipro-refinamiento-diciembre"

# ── Guard: nunca publicar en los proyectos del prototipo original ──
case "$PROYECTO" in
  app-mipro|app-mipro-app|app-mipro-pago-sin-tarjetas)
    echo "ABORTADO: $PROYECTO es un proyecto del prototipo original." >&2
    exit 1
    ;;
esac

REPO=$(cd "$(dirname "$0")" && pwd)
TRABAJO="$REPO/../.deploy-mipro-refinamiento"
mkdir -p "$TRABAJO"
TRABAJO=$(cd "$TRABAJO" && pwd)

DESTINO="$TRABAJO/$PROYECTO"
if [ ! -d "$DESTINO/node_modules" ]; then
  rm -rf "$DESTINO"; cp -Rc "$REPO" "$DESTINO"; rm -rf "$DESTINO/.git" "$DESTINO/dist"
else
  rsync -a --delete --exclude '.git' --exclude 'node_modules' \
    --exclude '.vercel' --exclude 'dist' "$REPO/" "$DESTINO/"
fi

cd "$DESTINO"
npx vercel link --yes --project "$PROYECTO" >/dev/null 2>&1

# ── Verificación explícita del destino, antes de construir ──
VINCULADO=$(python3 -c "import json;print(json.load(open('.vercel/project.json'))['projectId'])")
# Dos detalles que hacían fallar este guard con un deploy correcto:
# "vercel project ls" escribe la tabla en STDERR (hay que redirigirla, no
# descartarla), y el "\s" de grep -E no es un espacio en BSD: va [[:space:]].
NOMBRE=$(npx vercel project ls 2>&1 | grep -E "^[[:space:]]+$PROYECTO[[:space:]]" | awk '{print $1}' | head -1)
if [ "$NOMBRE" != "$PROYECTO" ]; then
  echo "ABORTADO: no se pudo confirmar el proyecto $PROYECTO en la cuenta." >&2
  exit 1
fi
echo "destino verificado: $PROYECTO ($VINCULADO)"

npx vercel pull --yes --environment production >/dev/null
npx vercel build --prod >"/tmp/mipro-refinamiento-build.log" 2>&1 \
  || { tail -20 "/tmp/mipro-refinamiento-build.log"; exit 1; }
echo "refinamiento diciembre:"
npx vercel deploy --prebuilt --prod 2>&1 | grep -E 'Aliased:'
