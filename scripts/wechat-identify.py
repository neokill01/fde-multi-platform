"""Exchange a fresh WeChat login code during authorized account enrollment."""
import getpass
import json
import os
from pathlib import Path
import urllib.parse
import urllib.request

app_id = os.environ["WECHAT_APP_ID"]
secret_file = Path(os.environ["WECHAT_SECRET_FILE"])
secret = secret_file.read_text().strip()
code = getpass.getpass("Fresh WeChat login code: ")
query = urllib.parse.urlencode({
    "appid": app_id, "secret": secret, "js_code": code,
    "grant_type": "authorization_code",
})
try:
    with urllib.request.urlopen(
        "https://api.weixin.qq.com/sns/jscode2session?" + query, timeout=15
    ) as response:
        result = json.load(response)
    if not result.get("openid") or result.get("errcode"):
        raise ValueError("exchange failed")
except Exception:
    raise SystemExit("WeChat code exchange failed; obtain a fresh code and retry.") from None
print("OpenID:", result["openid"])
