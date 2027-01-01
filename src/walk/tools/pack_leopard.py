"""Packs the sculpted leopard for the web.
body.bin: the skin. fur.bin: the first 42% of the hairs, all a phone draws. fur-more.bin: the rest, for computers.
Each file is gzip; inside, numbers are stored byte by byte in columns, which packs much smaller. leopard.js undoes it."""
import gzip, json, numpy as np

SHARE = .42  # the same number as PHONE in leopard.js

def pack(out, info, folder="src/walk/"):
    files = {"body": b"", "fur": b"", "more": b""}; packs = {k: {} for k in files}
    for name, (off, count, kind, cols) in info["parts"].items():
        a = np.frombuffer(out, dtype=kind, count=count, offset=off).reshape(-1, cols); b = np.ascontiguousarray(a).view(np.uint8).reshape(len(a), -1); cut = int(np.ceil(len(a) * SHARE))
        for f, rows in ([("fur", b[:cut]), ("more", b[cut:])] if name[0] == "f" else [("body", b)]): packs[f][name] = [len(files[f]), len(rows)]; files[f] += rows.T.tobytes()
    info = {**info, "parts": {k: v[1:] for k, v in info["parts"].items()}, "packs": packs}; json.dump(info, open(folder + "leopard.json", "w"))
    for f, n in (("body", "body.bin"), ("fur", "fur.bin"), ("more", "fur-more.bin")): z = gzip.compress(files[f], 9, mtime=0); open(folder + n, "wb").write(z); print(n, round(len(z) / 1e6, 2), "MB")
