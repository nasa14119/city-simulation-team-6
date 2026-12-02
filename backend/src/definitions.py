from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
OUT_DIR = ROOT_DIR / "dist"
OUT_DIR.mkdir(parents=True, exist_ok=True)
