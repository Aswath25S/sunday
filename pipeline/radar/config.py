from pathlib import Path
import yaml
from dotenv import load_dotenv
ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / '.env', override=False)
SEED = ROOT / 'data' / 'seed'
RAW = ROOT / 'data' / 'raw'
WAREHOUSE = ROOT / 'data' / 'warehouse'
PUBLIC = ROOT / 'web' / 'public' / 'data'
def load(name: str):
    return yaml.safe_load((SEED / name).read_text())
