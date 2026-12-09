#!/usr/bin/env bash
set -euo pipefail

NAMESPACE="${NAMESPACE:-nym-loreweave001}"
KEY_NAME="${KEY_NAME:-loreweave_deployer}"
CHAIN_ID="${CHAIN_ID:-onyx-1}"
REMOTE="${REMOTE:-https://rpc.onyx.testnets.gno.land:443}"
GAS_FEE="${GAS_FEE:-10000000ugnot}"
GAS_WANTED="${GAS_WANTED:-100000000}"
MAX_DEPOSIT="${MAX_DEPOSIT:-100000000ugnot}"

read -rsp "Enter gnokey passphrase for '${KEY_NAME}': " GNO_PASS
echo

deploy_pkg() {
  local pkgpath="$1"
  local pkgdir="$2"
  echo "==> Deploying ${pkgpath} from ${pkgdir} ..."
  printf '%s\n' "${GNO_PASS}" | gnokey maketx addpkg \
    -pkgpath "${pkgpath}" \
    -pkgdir "${pkgdir}" \
    -gas-fee "${GAS_FEE}" \
    -gas-wanted "${GAS_WANTED}" \
    -max-deposit "${MAX_DEPOSIT}" \
    -broadcast \
    -insecure-password-stdin \
    -chainid "${CHAIN_ID}" \
    -remote "${REMOTE}" \
    "${KEY_NAME}"
}

deploy_pkg "gno.land/p/${NAMESPACE}/loreweave" "./p/${NAMESPACE}/loreweave"
deploy_pkg "gno.land/r/${NAMESPACE}/loreweave" "./r/${NAMESPACE}/loreweave"
deploy_pkg "gno.land/r/${NAMESPACE}/loreweave_quests" "./r/${NAMESPACE}/loreweave_quests"

echo "Done! Live at https://onyx.testnets.gno.land/r/${NAMESPACE}/loreweave"
