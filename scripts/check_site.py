#!/usr/bin/env python3
"""Check public routes, anchors and sharing metadata without third-party packages."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse, unquote
import json
import re
import struct
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
BASE = 'https://1977sanggye.com/'
PAGES = ['tv/index.html', 'challenge/index.html', 'lab/index.html', 'index.html', 'story/index.html', 'products/index.html',
         'products/detail/index.html', 'archive/index.html', 'shop/index.html',
         'contact/index.html', 'magazine/index.html',
         'magazine/sanggye-1977/index.html', 'magazine/bus-office/index.html',
         'magazine/making-tissue/index.html', 'magazine/from-workshop/index.html',
         'magazine/new-brand-design/index.html', 'magazine/everyday-life/index.html']
errors = []

class Document(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.ids, self.tags, self.jsonld = [], [], []
        self.title, self.current_script = '', None
        self.in_title = False
        self.feed((ROOT / path).read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags.append((tag, attrs))
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        if tag == 'title':
            self.in_title = True
        if tag == 'script' and attrs.get('type') == 'application/ld+json':
            self.current_script = ''

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
        if tag == 'script' and self.current_script is not None:
            self.jsonld.append(self.current_script)
            self.current_script = None

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.current_script is not None:
            self.current_script += data

    def match(self, tag, key=None, value=None):
        return [a for t, a in self.tags if t == tag and (key is None or a.get(key) == value)]

def fail(path, message):
    errors.append(f'{path}: {message}')

def url_for(path):
    return BASE + ('' if path == 'index.html' else path.removesuffix('index.html'))

def local_target(url):
    parsed = urlparse(url)
    if parsed.netloc != urlparse(BASE).netloc:
        return None
    prefix = urlparse(BASE).path
    if not parsed.path.startswith(prefix):
        return None
    relative = unquote(parsed.path[len(prefix):])
    target = ROOT / relative
    if parsed.path.endswith('/'):
        target /= 'index.html'
    return target, unquote(parsed.fragment)

all_pages = PAGES + ['404.html']
docs = {path: Document(path) for path in all_pages}
checked_links = 0
for path, doc in docs.items():
    if len(doc.match('h1')) != 1:
        fail(path, 'Expected exactly one h1')
    if len(doc.match('main')) != 1 or not doc.match('main', 'id', 'main'):
        fail(path, 'Expected one main landmark with a skip-link target')
    duplicates = [name for name, count in Counter(doc.ids).items() if count > 1]
    if duplicates:
        fail(path, 'Duplicate IDs: ' + ', '.join(duplicates))
    for tag, attrs in doc.tags:
        if tag == 'img' and 'alt' not in attrs:
            fail(path, 'Image missing alt: ' + str(attrs.get('src')))
        if attrs.get('srcset'):
            for candidate in attrs['srcset'].split(','):
                raw_candidate = candidate.strip().split()[0]
                local_candidate = local_target(urljoin(url_for(path), raw_candidate))
                if local_candidate and not local_candidate[0].is_file():
                    fail(path, f'Missing srcset destination: {raw_candidate}')
        for key in ['href', 'src']:
            raw = attrs.get(key)
            if raw is None or raw.startswith(('mailto:', 'tel:', 'data:', 'https://cdn.')):
                continue
            if not raw or raw == '#':
                fail(path, 'Empty destination')
                continue
            local = local_target(urljoin(url_for(path), raw))
            if local is None:
                continue
            target, fragment = local
            if not target.is_file():
                fail(path, f'Missing destination: {raw}')
                continue
            checked_links += 1
            if fragment and target.suffix == '.html':
                relative = target.relative_to(ROOT).as_posix()
                target_doc = docs.get(relative) or Document(relative)
                if fragment not in target_doc.ids:
                    fail(path, f'Missing anchor: {raw}')
    for item in doc.jsonld:
        try:
            json.loads(item)
        except json.JSONDecodeError as error:
            fail(path, f'Invalid JSON-LD: {error}')
    if path in PAGES:
        expected = url_for(path)
        for tag, key, value in [('meta', 'name', 'description'), ('link', 'rel', 'canonical'),
                                ('meta', 'property', 'og:title'), ('meta', 'property', 'og:image'),
                                ('meta', 'name', 'twitter:card')]:
            if len(doc.match(tag, key, value)) != 1:
                fail(path, f'Expected one {value}')
        canonical = doc.match('link', 'rel', 'canonical')
        if canonical and canonical[0].get('href') != expected:
            fail(path, 'Canonical does not match deployed route')
        if not doc.jsonld:
            fail(path, 'Missing structured page metadata')

if len({docs[p].title for p in PAGES}) != len(PAGES):
    fail('metadata', 'Public titles must be distinct')
for path in ['404.html', 'admin/index.html']:
    doc = docs.get(path) or Document(path)
    robots = doc.match('meta', 'name', 'robots')
    if not robots or 'noindex' not in robots[0].get('content', ''):
        fail(path, 'Utility page must be excluded from indexing')

sitemap = ET.parse(ROOT / 'sitemap.xml')
locations = [e.text for e in sitemap.findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
if set(locations) != {url_for(path) for path in PAGES} or len(locations) != len(PAGES):
    fail('sitemap.xml', 'Expected exactly the canonical public routes')
for path in (ROOT / 'assets/css').glob('*.css'):
    for raw in re.findall(r'url\(\s*[\'"]?([^\)\'"\s]+)', path.read_text()):
        if raw.startswith(('data:', 'http:', 'https:')):
            continue
        if not (path.parent / urlparse(raw).path).is_file():
            fail(str(path.relative_to(ROOT)), 'Missing background image: ' + raw)

cover = (ROOT / 'assets/images/share-cover.png').read_bytes()
if cover[:8] != b'\x89PNG\r\n\x1a\n' or struct.unpack('>II', cover[16:24]) != (1200, 630):
    fail('share-cover.png', 'Expected a 1200 by 630 PNG')

if errors:
    print('\n'.join(errors))
    sys.exit(1)
print(f'PASS: {len(all_pages)} pages, {checked_links} local destinations, anchors, metadata, sitemap and sharing image')

