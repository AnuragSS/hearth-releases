#!/bin/sh
# HEARTH installer for macOS / Linux
# Usage: curl -fsSL https://hearth.sh/install.sh | sh
set -e

REPO="AnuragSS/hearth-releases"
BIN_NAME="hearth"
INSTALL_DIR="${HEARTH_INSTALL_DIR:-$HOME/.local/bin}"

os="$(uname -s)"
arch="$(uname -m)"

case "$os" in
  Darwin) os_tag="darwin" ;;
  Linux) os_tag="linux" ;;
  *)
    echo "error: unsupported OS: $os" >&2
    exit 1
    ;;
esac

case "$arch" in
  arm64|aarch64) arch_tag="arm64" ;;
  x86_64|amd64) arch_tag="amd64" ;;
  *)
    echo "error: unsupported architecture: $arch" >&2
    exit 1
    ;;
esac

asset="${BIN_NAME}-${os_tag}-${arch_tag}"
url="https://github.com/${REPO}/releases/latest/download/${asset}"

echo "Downloading ${asset}..."
mkdir -p "$INSTALL_DIR"
tmp="$(mktemp)"
curl -fsSL "$url" -o "$tmp"
chmod +x "$tmp"
mv "$tmp" "$INSTALL_DIR/$BIN_NAME"

echo "Installed to $INSTALL_DIR/$BIN_NAME"

case ":$PATH:" in
  *":$INSTALL_DIR:"*) ;;
  *)
    echo ""
    echo "Add this to your shell profile (~/.zshrc or ~/.bashrc) to use 'hearth' directly:"
    echo "  export PATH=\"$INSTALL_DIR:\$PATH\""
    ;;
esac

echo ""
echo "Run 'hearth' to get started."
