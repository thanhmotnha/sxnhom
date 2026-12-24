#!/bin/sh
# Cài / cập nhật phần mềm xưởng Một Nhà trên máy chủ trong mạng — không cần sudo.
# Dùng: chép sxnhom-goi.tgz + file này vào /tmp trên máy chủ rồi chạy:  sh /tmp/cai-sxnhom.sh
# Có tunnel Cloudflare phía trước nên đặt SAU_PROXY=1 (lấy IP thật của người vào).
# App ở ~/sxnhom (thay mỗi lần cập nhật), dữ liệu ở ~/sxnhom-du-lieu (giữ nguyên), tự chạy lại khi bật máy (crontab @reboot).
set -e
APP="$HOME/sxnhom"
DATA="$HOME/sxnhom-du-lieu"
CONG="${CONG:-8080}"
GOI="${GOI:-/tmp/sxnhom-goi.tgz}"

NODE="$(command -v node || true)"
[ -n "$NODE" ] || { echo "THIEU_NODE: máy chủ chưa có Node.js 18+"; exit 3; }
V="$("$NODE" -p 'process.versions.node.split(".")[0]')"
[ "$V" -ge 18 ] || { echo "NODE_CU: Node $V, cần 18+"; exit 3; }

mkdir -p "$APP" "$DATA"
chmod 700 "$DATA"

# dừng bản đang chạy (nếu có) trước khi thay file
if [ -s "$DATA/.pid" ] && kill -0 "$(cat "$DATA/.pid")" 2>/dev/null; then kill "$(cat "$DATA/.pid")"; sleep 1; fi

# cổng phải trống
if (command -v ss >/dev/null && ss -ltn | grep -q ":$CONG ") ; then echo "CONG_BAN: cổng $CONG đang có chương trình khác"; exit 4; fi

tar -xzf "$GOI" -C "$APP"

# khoá gửi đơn: tạo một lần, chỉ chủ máy đọc được
if [ ! -s "$DATA/.khoa" ]; then
  head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n' > "$DATA/.khoa"
  chmod 600 "$DATA/.khoa"
fi

# khoá riêng của hub công ty (hub.motnha.vn): đặt đúng giá trị này vào KHOA_XUONG bên hub thì hai bên nối được
if [ ! -s "$DATA/.khoa-hub" ]; then
  head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n' > "$DATA/.khoa-hub"
  chmod 600 "$DATA/.khoa-hub"
fi

cat > "$APP/chay.sh" <<EOF
#!/bin/sh
cd "$APP"
export CONG=$CONG DU_LIEU="$DATA" NGUON=https://ln.windoorcraft.com SAU_PROXY=1
export KHOA="\$(cat "$DATA/.khoa")"
export KHOA_HUB="\$(cat "$DATA/.khoa-hub")"
"$NODE" may-chu.js >> "$DATA/nhat-ky.txt" 2>&1 &
echo \$! > "$DATA/.pid"
EOF
chmod 700 "$APP/chay.sh"

( crontab -l 2>/dev/null | grep -v 'sxnhom/chay.sh' ; echo "@reboot $APP/chay.sh" ) | crontab -

"$APP/chay.sh"
sleep 2
if command -v curl >/dev/null; then curl -s "http://127.0.0.1:$CONG/suc-khoe"; echo; fi
echo "XONG cổng $CONG · app $APP · dữ liệu $DATA"
