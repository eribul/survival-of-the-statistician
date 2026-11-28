from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]

class PageScan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.assets = []
        self.buttons = []
        self._button = None
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get('id'):
            self.ids.append(attrs['id'])
        for attr in ('src', 'href'):
            value = attrs.get(attr, '')
            if value.startswith(('src/', 'data/', './')):
                self.assets.append(value.removeprefix('./'))
        if tag == 'button':
            self._button = {'label': attrs.get('aria-label', ''), 'text': ''}
            self.buttons.append(self._button)
    def handle_data(self, data):
        if self._button is not None:
            self._button['text'] += data
    def handle_endtag(self, tag):
        if tag == 'button':
            self._button = None

page = PageScan()
page.feed((ROOT / 'index.html').read_text(encoding='utf-8'))
counts = Counter(page.ids)
duplicates = sorted(key for key, value in counts.items() if value > 1)
assert not duplicates, f'duplicate HTML IDs: {duplicates}'
missing_assets = sorted(path for path in page.assets if not (ROOT / path).is_file())
assert not missing_assets, f'missing local assets: {missing_assets}'
app = (ROOT / 'src/app.js').read_text(encoding='utf-8')
static_ids = set(re.findall(r"\$\('#([A-Za-z0-9_-]+)'", app))
missing_ids = sorted(static_ids - set(page.ids))
assert not missing_ids, f'app queries IDs absent from static HTML: {missing_ids}'
unnamed = [button for button in page.buttons if not button['label'] and not button['text'].strip()]
assert not unnamed, f'buttons without accessible text or aria-label: {unnamed}'
assert 'https://' not in (ROOT / 'src/styles.css').read_text(encoding='utf-8'), 'CSS unexpectedly depends on external assets'
print(f'PASS: {len(page.ids)} unique HTML IDs; {len(page.assets)} local assets; {len(static_ids)} static app selectors.')
print(f'PASS: {len(page.buttons)} static buttons have visible text or accessible labels; CSS has no external assets.')
