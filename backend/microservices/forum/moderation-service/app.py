import re
import unicodedata
from itertools import groupby
from pathlib import Path

from flask import Flask, jsonify, request

app = Flask(__name__)
app.json.ensure_ascii = False

WORDS_FILE = Path(__file__).with_name("badwords.txt")
# 3, 7 et 9 ne sont pas remplacés : ce sont des lettres en arabizi
LEET = str.maketrans({"0": "o", "1": "i", "4": "a", "5": "s", "@": "a", "$": "s"})


def normalize(text):
    """Minuscules, sans accents, chiffres déguisés remplacés, ponctuation retirée."""
    text = unicodedata.normalize("NFKD", text.lower())
    text = "".join(c for c in text if not unicodedata.combining(c))
    # remplacement seulement dans les mots contenant une lettre ("100" reste "100")
    text = re.sub(
        r"[\w@$]+",
        lambda m: m[0].translate(LEET) if any(c.isalpha() for c in m[0]) else m[0],
        text,
    )
    text = " ".join(re.findall(r"[^\W_]+", text))
    # recolle les lettres espacées : "m e r d e" -> "merde"
    return re.sub(r"\b(?:\w ){2,}\w\b", lambda m: m[0].replace(" ", ""), text)


def to_pattern(word):
    """Tolère les lettres répétées (meeerde) et le pluriel, mot entier uniquement."""
    parts = []
    for char, run in groupby(normalize(word)):
        n = len(list(run))
        parts.append(re.escape(char) + (f"{{{n},}}" if char != " " else ""))
    return re.compile(r"\b" + "".join(parts) + r"s*\b")


def load_patterns():
    lines = WORDS_FILE.read_text(encoding="utf-8").splitlines()
    words = [w.strip() for w in lines if w.strip() and not w.startswith("#")]
    return [(w, to_pattern(w)) for w in words if normalize(w)]


PATTERNS = load_patterns()


def find_bad_words(text):
    clean = normalize(text)
    return [word for word, pattern in PATTERNS if pattern.search(clean)]


@app.get("/health")
def health():
    return jsonify(status="UP", words=len(PATTERNS))


@app.post("/api/moderation/check")
def check():
    data = request.get_json(silent=True)
    texts = data.get("texts") if isinstance(data, dict) else None
    if not isinstance(texts, dict) or not all(isinstance(v, str) for v in texts.values()):
        return jsonify(message='Format attendu : {"texts": {"champ": "texte"}}'), 400

    fields = {name: found for name, value in texts.items() if (found := find_bad_words(value))}
    return jsonify(clean=not fields, fields=fields)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5001)
