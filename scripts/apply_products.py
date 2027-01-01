"""Put the facts in products.json onto every page: direct Amazon links, photos, credits and the homepage showcase.

Run after changing products.json, then run set_affiliate.py (to restore the tag), build_search.py and check_site.py.
A product with "photo" uses assets/photos/<slug>.webp and assets/photos/cut/<slug>.webp (transparent).
Without one it keeps our own drawing, labelled as an illustration. Never use Amazon's or a brand's pictures without permission.
"""
import html
import json
import re
from pathlib import Path
from urllib.parse import quote_plus

ROOT = Path(__file__).resolve().parent.parent
P = json.loads((ROOT / 'products.json').read_text())
BY = '<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>'
CREDIT = {  # short label, full credit
    'steelseries': ('Photo: SteelSeries', 'Photo: SteelSeries.'),
    'corsair': ('Photo: Corsair', 'Photo: Corsair.'),
    'elgato': ('Photo: Elgato', 'Photo: Elgato.'),
    'dualsense': ('Photo: Alex Cochrane, CC BY-SA', f'Photo: <a href="https://commons.wikimedia.org/wiki/File:Playstation_DualSense_Controller.png">Alex Cochrane</a>, {BY}, background removed.'),
    'g305': ('Photo: Julien Sinan, CC BY-SA', f'Photo: <a href="https://commons.wikimedia.org/wiki/File:Une_souris_Logitech_G305..jpg">Julien Sinan</a>, {BY}, background removed.'),
    'g515': ('Photo: TaurusEmerald, CC BY-SA', f'Photo: <a href="https://commons.wikimedia.org/wiki/File:Logitech_G515_Lightspeed_TKL_Wireless_Keyboard.jpg">TaurusEmerald</a>, {BY}, background removed.'),
}
ARROW = '<svg class="inline-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg>'
# Old search phrases used inside guides, so those links go to the product too.
ALIAS = {'WD_BLACK+SN850X+with+heatsink+PS5': 'wd-black-sn850x-heatsink'}


def url(slug):
    d = P[slug]
    return f"https://www.amazon.co.uk/dp/{d['asin']}" if 'asin' in d else f"https://www.amazon.co.uk/s?k={quote_plus(d['search'])}"


def image(slug):
    return f"assets/{'photos' if 'photo' in P[slug] else 'drawings'}/{slug}.webp"


def label(slug):
    return CREDIT[P[slug]['photo']][0] if 'photo' in P[slug] else 'Illustration'


def amazon(slug, name):
    return (f'<a class="button buy-button" href="{url(slug)}" target="_blank" rel="nofollow noopener" '
            f'aria-label="View {name} on Amazon (opens in a new tab)">View on Amazon {ARROW}</a>')


def main():
    info = {}
    for slug in P:
        page = (ROOT / f'{slug}.html').read_text()
        for old in re.findall(r'href="https://www\.amazon\.co\.uk/s\?k=([^"&]+)', page):
            ALIAS[old] = slug
        info[slug] = re.search(r'<h1>(.*?)(?:: UK buying guide)?</h1>', page).group(1)

    for path in sorted(ROOT.glob('*.html')):
        text = path.read_text()
        for slug in P:
            text = re.sub(rf'assets/(?:drawings|photos)/{slug}\.webp', image(slug), text)
            if 'photo' in P[slug]:
                text = text.replace(f'alt="Illustration of the {info[slug]}"', f'alt="{info[slug]}"')
        text = re.sub(r'https://www\.amazon\.co\.uk/s\?k=([^"&]+)',
                      lambda m: url(ALIAS[m.group(1)]) if m.group(1) in ALIAS else m.group(0), text)

        def card(m):
            body = m.group(0)
            link = re.search(r'class="(?:button )?(?:product-link|guide-link)" href="([\w-]+)\.html"', body)
            if not link or link.group(1) not in P:
                return body
            slug = link.group(1)
            name = re.search(r'<h3>(.*?)</h3>', body).group(1)
            body = re.sub(r'<figcaption>.*?</figcaption>', f'<figcaption>{label(slug)}</figcaption>', body)
            return re.sub(r'(?:<div class="card-actions">.*?</div>|<a class="button product-link".*?</a>)</article>$',
                          f'<div class="card-actions">{amazon(slug, name)}<a class="guide-link" href="{slug}.html" aria-label="Read the {name} guide">Read the guide</a></div></article>', body, flags=re.S)
        text = re.sub(r'<article class="product-card">.*?</article>', card, text, flags=re.S)

        def tile(m):
            slug = m.group(2)
            pic, name, rest = re.search(r'(<img.*?>)(?:<small>.*?</small>)?<h3>(.*?)</h3>(<p>.*?</p>)</a>', m.group(0), re.S).groups()
            return (f'<li{m.group(1)}><a href="{slug}.html">{pic}<small>{label(slug)}</small><h3>{name}</h3>{rest}</a>{amazon(slug, name)}</li>')
        text = re.sub(r'<li( data-cat="\w+"(?: data-more)?)><a href="([\w-]+)\.html">.*?</li>', tile, text, flags=re.S)

        slug = path.stem
        if slug in P:
            d = P[slug]
            cap = f"{d.get('shown', '')} {CREDIT[d['photo']][1]}".strip() if 'photo' in d else 'Our illustration, not a product photo. Check Amazon’s pictures for the exact model.'
            text = re.sub(r'(<figure class="product-detail-visual[^>]*>.*?<figcaption>).*?(</figcaption>)', lambda m: m.group(1) + cap + m.group(2), text, count=1, flags=re.S)
            text = re.sub(r'(>)(?:View current price on Amazon|Find it on Amazon UK|Check the current Amazon listing) <svg', r'\1View on Amazon <svg', text)
            text = re.sub(r'<p class="micro-note">(?!<span data-aff).*?</p>', f"<p class=\"micro-note\">{(d.get('note', '') + ' ').lstrip()}Amazon shows the live price and seller.</p>", text, count=1)

        if path.name == 'index.html':
            slides = ''
            for i, s in enumerate([s for s in P if 'line' in P[s]]):
                desc = P[s].get('about') or re.search(r'<p class="lead">(.*?)</p>', (ROOT / f'{s}.html').read_text()).group(1)
                shown = P[s].get('shown', '')
                slides += (f'<li class="slide" id="show-{i + 1}"><img src="assets/photos/cut/{s}.webp" alt="{info[s]}"{" loading=lazy" if i else ""}>'
                           f'<div class="slide-copy"><h2>{info[s]}</h2><p class="slide-line">{P[s]["line"]}</p><p>{desc}</p>'
                           f'<div class="slide-actions">{amazon(s, info[s])}<a class="button ghost" href="{s}.html" aria-label="Read the {info[s]} guide">Read the guide</a></div>'
                           f'<small>{shown} {CREDIT[P[s]["photo"]][1]}</small></div></li>\n')
            text = re.sub(r'(<ul class="show-track"[^>]*>\n).*?(</ul>)', lambda m: m.group(1) + slides + m.group(2), text, flags=re.S)
        path.write_text(text)
    print(f"{len(P)} products applied, {sum('photo' in d for d in P.values())} with photos")


if __name__ == '__main__':
    main()
