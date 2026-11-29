#!/usr/bin/env bash
# =============================================================
# smoke_test.sh - Smoke test de l'application conteneurisée
#
# Usage : bash smoke_test.sh [PORT] [DOSSIER_SORTIE]
#   PORT            port hôte mappé sur le conteneur (défaut : 8080)
#   DOSSIER_SORTIE  dossier des résultats            (défaut : reports)
#
# Variables optionnelles :
#   HOST=localhost     hôte à tester (host.docker.internal dans Jenkins)
#   RETRIES=15         nombre de tentatives d'attente
#   DELAY=2            secondes entre deux tentatives
#   CONTAINER=nom      si défini, vérifie aussi que le conteneur tourne
#   STRICT_HEALTH=1    /health devient obligatoire (sinon : SKIPPED si 404)
#
# Sorties :
#   <DOSSIER_SORTIE>/smoke-results.txt  détail de chaque test
#   <DOSSIER_SORTIE>/smoke-status.txt   "Passed" ou "Failed"
# Code retour : 0 = Passed, 1 = Failed (fait échouer le stage Jenkins)
# =============================================================
set -u

PORT="${1:-8080}"
OUT_DIR="${2:-reports}"
HOST="${HOST:-localhost}"
RETRIES="${RETRIES:-15}"
DELAY="${DELAY:-2}"
CONTAINER="${CONTAINER:-}"
STRICT_HEALTH="${STRICT_HEALTH:-0}"
BASE_URL="http://${HOST}:${PORT}"

RESULTS="${OUT_DIR}/smoke-results.txt"
STATUS="${OUT_DIR}/smoke-status.txt"

mkdir -p "$OUT_DIR"
: > "$RESULTS"

FAILED=0
SKIPPED=0
TOTAL=0

log() { echo "$*" | tee -a "$RESULTS"; }

pass() { TOTAL=$((TOTAL + 1)); log "[PASSED]  $1 - $2"; }
fail() { TOTAL=$((TOTAL + 1)); FAILED=$((FAILED + 1)); log "[FAILED]  $1 - $2"; }
skip() { SKIPPED=$((SKIPPED + 1)); log "[SKIPPED] $1 - $2"; }

http_code() { curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$1"; }

log "=== SMOKE TEST ==="
log "Cible : ${BASE_URL}"
log "Date  : $(date '+%Y-%m-%d %H:%M:%S')"
log "------------------"

# --- Test 1 : le conteneur tourne (si CONTAINER est défini) ------
if [ -n "$CONTAINER" ]; then
  RUNNING=$(docker inspect -f '{{.State.Running}}' "$CONTAINER" 2>/dev/null || echo "absent")
  if [ "$RUNNING" = "true" ]; then
    pass "Conteneur en cours d'exécution" "$CONTAINER"
  else
    fail "Conteneur en cours d'exécution" "$CONTAINER (état : ${RUNNING})"
  fi
fi

# --- Test 2 : l'application répond (attente avec tentatives) -----
READY=1
for i in $(seq 1 "$RETRIES"); do
  if curl -sf -o /dev/null --max-time 3 "${BASE_URL}/"; then
    READY=0
    break
  fi
  log "Attente de l'application... tentative ${i}/${RETRIES}"
  sleep "$DELAY"
done

if [ "$READY" -eq 0 ]; then
  pass "Application joignable" "GET / répond"
else
  fail "Application joignable" "aucune réponse sur ${BASE_URL}/ après ${RETRIES} tentatives"
fi

if [ "$READY" -eq 0 ]; then

  # --- Test 3 : page d'accueil = HTTP 200 + #root ----------------
  HOME_FILE=$(mktemp)
  CODE=$(curl -s -o "$HOME_FILE" -w '%{http_code}' --max-time 5 "${BASE_URL}/")
  if [ "$CODE" = "200" ] && grep -q 'id="root"' "$HOME_FILE"; then
    pass "Page d'accueil" "HTTP ${CODE}, balise #root présente"
  else
    fail "Page d'accueil" "HTTP ${CODE}, balise #root absente"
  fi

  # --- Test 4 : bundle JS généré par Vite ------------------------
  JS_PATH=$(grep -o 'src="/assets/[^"]*\.js"' "$HOME_FILE" | head -1 | sed 's/src="//; s/"$//')
  if [ -n "$JS_PATH" ]; then
    CODE=$(http_code "${BASE_URL}${JS_PATH}")
    if [ "$CODE" = "200" ]; then
      pass "Bundle JS" "${JS_PATH} -> HTTP ${CODE}"
    else
      fail "Bundle JS" "${JS_PATH} -> HTTP ${CODE}"
    fi
  else
    fail "Bundle JS" "aucun fichier /assets/*.js référencé dans index.html"
  fi

  # --- Test 5 : bundle CSS (optionnel selon la config Vite) ------
  CSS_PATH=$(grep -o 'href="/assets/[^"]*\.css"' "$HOME_FILE" | head -1 | sed 's/href="//; s/"$//')
  if [ -n "$CSS_PATH" ]; then
    CODE=$(http_code "${BASE_URL}${CSS_PATH}")
    if [ "$CODE" = "200" ]; then
      pass "Bundle CSS" "${CSS_PATH} -> HTTP ${CODE}"
    else
      fail "Bundle CSS" "${CSS_PATH} -> HTTP ${CODE}"
    fi
  else
    skip "Bundle CSS" "aucun fichier CSS référencé dans index.html"
  fi
  rm -f "$HOME_FILE"

  # --- Test 6 : route inconnue (fallback SPA) --------------------
  CODE=$(http_code "${BASE_URL}/route-inexistante")
  if [ "$CODE" = "200" ]; then
    pass "Fallback SPA" "HTTP ${CODE}"
  elif [ "$CODE" = "404" ]; then
    skip "Fallback SPA" "HTTP 404 (normal avec nginx par défaut, sans nginx.conf)"
  else
    fail "Fallback SPA" "HTTP ${CODE}"
  fi

  # --- Test 7 : /health (obligatoire seulement si STRICT_HEALTH=1)
  BODY=$(curl -s --max-time 5 "${BASE_URL}/health")
  CODE=$(http_code "${BASE_URL}/health")
  if [ "$CODE" = "200" ] && echo "$BODY" | grep -q '"status":"ok"'; then
    pass "Health endpoint" "HTTP ${CODE}, body=${BODY}"
  elif [ "$STRICT_HEALTH" = "1" ]; then
    fail "Health endpoint" "HTTP ${CODE}, body=${BODY}"
  elif [ "$CODE" = "404" ] || { [ "$CODE" = "200" ] && echo "$BODY" | grep -qi '<html'; }; then
    skip "Health endpoint" "non configuré (ajoutez /health dans nginx.conf)"
  else
    fail "Health endpoint" "HTTP ${CODE}, body=${BODY}"
  fi
fi

# --- Résumé et fichier de statut -------------------------------
log "------------------"
if [ "$FAILED" -eq 0 ]; then
  RESULT="Passed"
else
  RESULT="Failed"
fi
log "Tests : ${TOTAL} | Échecs : ${FAILED} | Ignorés : ${SKIPPED}"
log "STATUT GLOBAL : ${RESULT}"

echo "$RESULT" > "$STATUS"

[ "$RESULT" = "Passed" ] && exit 0 || exit 1