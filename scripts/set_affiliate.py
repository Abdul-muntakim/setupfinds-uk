"""Switch every Amazon link and disclosure between affiliate and non-affiliate mode.

Usage:
  python3 scripts/set_affiliate.py yourtag-21   # after Amazon gives you a tracking ID
  python3 scripts/set_affiliate.py --off        # while there is no Associates account

Links are plain amazon.co.uk addresses in the HTML. This script adds or removes the
tag, the rel="sponsored" attribute and the matching disclosure wording, so the site
never claims to earn commission when it does not (or hides it when it does).
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORDING = {
    # key: (affiliate on, affiliate off)
    'header': ('Some links on this page are affiliate links. We may earn a commission if you buy.', ''),
    'footer': ('As an Amazon Associate I earn from qualifying purchases.', 'We don’t currently earn commission from retailer links.'),
    'home': ('Some links earn us a small commission at no extra cost to you. It never decides what makes the shortlist.',
             'We don’t currently earn commission from retailer links. If that changes, we’ll say so here.'),
    'setup': ('SetupFinds may earn a commission from qualifying purchases at no extra cost to you.',
              'SetupFinds doesn’t currently earn commission from these links.'),
    'about': ('Some links are affiliate links. If you make a qualifying purchase, we may receive a commission at no extra cost to you. Commercial relationships do not change the factors we discuss.',
              'Setup Finds UK does not currently earn commission from retailer links. We may use affiliate links in future. If we do, we will say so clearly on every page.'),
    'lead': ('SetupFinds UK uses affiliate links to help fund the research, writing and upkeep of this website.',
             'SetupFinds UK does not currently earn money from the retailer links on this website.'),
    'policy': ('As an Amazon Associate I earn from qualifying purchases. When you follow an Amazon link and buy an eligible item, we may earn a commission. You do not pay extra because of this.',
               'Our Amazon links are ordinary links to Amazon UK, added so you can check the current price and seller. We are not currently in the Amazon Associates programme. If that changes, links will be labelled and this page will be updated.'),
    'link': ('Affiliate link.', 'Opens Amazon UK.'),
}
LINK = re.compile(r'<a\b[^>]*href="(https://www\.amazon\.co\.uk/(?:s\?k=[^"&]+|dp/[A-Z0-9]{10}))(?:(?:&amp;|\?)tag=[^"]*)?"[^>]*>')


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    tag = '' if sys.argv[1] == '--off' else sys.argv[1]
    if tag and not re.fullmatch(r'[a-z0-9][a-z0-9-]*-21', tag):
        raise SystemExit('A UK tracking ID ends in -21, for example setupfinds-21')
    links = 0
    for path in sorted(ROOT.glob('*.html')):
        text = path.read_text()

        def fix(match):
            nonlocal links
            links += 1
            url = match.group(1) + ((f'&amp;tag={tag}' if '?' in match.group(1) else f'?tag={tag}') if tag else '')
            element = re.sub(r'href="[^"]*"', f'href="{url}"', match.group(0))
            return re.sub(r'rel="[^"]*"', f'rel="{"sponsored " if tag else ""}nofollow noopener"', element)

        text = LINK.sub(fix, text)
        text = re.sub(r'<span data-aff="(\w+)">.*?</span>',
                      lambda m: f'<span data-aff="{m.group(1)}">{WORDING[m.group(1)][0 if tag else 1]}</span>', text)
        path.write_text(text)
    (ROOT / 'affiliate.json').write_text(json.dumps({'tag': tag}, indent=2) + '\n')
    print(f'{links} Amazon links updated; tag: {tag or "none"}')


if __name__ == '__main__':
    main()
