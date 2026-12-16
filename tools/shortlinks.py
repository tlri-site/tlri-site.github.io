#!/usr/bin/env python3
"""Short links for tlri-site.github.io, from Claude Code (15 Dec 2026).

Every TLRI short link is made by the `tlri-shortlinks` Cloudflare Worker (tools/shortlinks-worker), the same
helper the /shortlinks/ page uses. It keeps the master list, writes public/<slug>/index.html and the
password-protected list page public/shortlinks/index.html, and commits both to the site repository in one
commit. GitHub Actions then publishes the site, so a new link works in about two minutes. This script is a
thin client. Every link goes straight through to its destination.

The password is read from C:\\Claude_Projects\\TLRI-private\\shortlinks-settings.json ("admin_password"),
outside the public repository.

  python -I tools/shortlinks.py list
  python -I tools/shortlinks.py add <slug> <https://url> [--note "..."]
  python -I tools/shortlinks.py set-url <slug> <https://url>      (the short name never changes)
  python -I tools/shortlinks.py delete <slug>
  python -I tools/shortlinks.py rebuild        re-make every page (after setup, a password change or a site address change)
"""
import io
import json
import os
import sys
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
SETTINGS = os.environ.get('TLRI_SHORTLINKS_SETTINGS') or os.path.normpath(
    os.path.join(HERE, '..', '..', 'TLRI-private', 'shortlinks-settings.json'))
WORKER_URL = 'https://tlri-shortlinks.madankumarpc.workers.dev'
SITE_URL = 'https://tlri-site.github.io/'
MESSAGES = {
    'wrong_password': 'the password in shortlinks-settings.json does not match the helper',
    'too_many_attempts': 'too many wrong passwords from this computer; wait 15 minutes',
    'not_configured': 'the helper is not set up yet (secrets missing; see tools/shortlinks-worker/README.md)',
}


def settings():
    try:
        s = json.load(io.open(SETTINGS, encoding='utf-8'))
    except (OSError, ValueError) as e:
        raise SystemExit('shortlinks: cannot read %s (%s)' % (SETTINGS, e))
    if not s.get('admin_password') or s['admin_password'] == 'CHANGE-ME':
        raise SystemExit('shortlinks: no password yet; put it in "admin_password" in %s' % SETTINGS)
    return s


def call(path, body):
    s = settings()
    body = dict(body, password=s['admin_password'])
    url = (s.get('worker_url') or WORKER_URL).rstrip('/') + path
    req = urllib.request.Request(url, data=json.dumps(body).encode('utf-8'),
                                 headers={'Content-Type': 'application/json', 'User-Agent': 'tlri-shortlinks-cli'},
                                 method='POST')
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        try:
            j = json.load(e)
        except Exception:
            j = {}
        raise SystemExit('shortlinks: %s' % (j.get('message') or MESSAGES.get(j.get('error')) or j.get('detail') or e))
    except urllib.error.URLError as e:
        raise SystemExit('shortlinks: cannot reach the helper (%s)' % e.reason)


def need(a, n, usage):
    if len(a) < n:
        raise SystemExit('usage: shortlinks.py ' + usage)


def cmd_list(a):
    links = call('/v1/list', {})['links']
    if not links:
        print('No short links yet.')
        return
    w = max(len(l['slug']) for l in links) + 2
    print('%-*s  %-10s  %s' % (w + 1, 'LINK', 'MADE', 'GOES TO'))
    for l in sorted(links, key=lambda l: (l['created'], l['slug']), reverse=True):
        print('/%-*s  %-10s  %s' % (w, l['slug'] + '/', l['created'], l['destination']))
        if l.get('note'):
            print('%s  %s' % (' ' * (w + 13), l['note']))
    print('\n%d short link%s. Also at %sshortlinks/ (password).' % (len(links), '' if len(links) == 1 else 's', SITE_URL))


def cmd_add(a):
    need(a, 2, 'add <slug> <https://url> [--note "..."]')
    note = a[a.index('--note') + 1] if '--note' in a and a.index('--note') + 1 < len(a) else ''
    j = call('/v1/create', {'slug': a[0].lower(), 'destination': a[1], 'note': note})
    print('made %s -> %s\nIt works in about two minutes, once the site has published.' % (j['url'], j['link']['destination']))


def cmd_set_url(a):
    need(a, 2, 'set-url <slug> <https://url>')
    l = call('/v1/update', {'slug': a[0].lower(), 'destination': a[1]})['link']
    print('%s%s/ now goes to %s. Live in about two minutes.' % (SITE_URL, l['slug'], l['destination']))


def cmd_delete(a):
    need(a, 1, 'delete <slug>')
    j = call('/v1/delete', {'slug': a[0].lower()})
    print('/%s/ deleted. Gone from the site in about two minutes.' % j['deleted'])


def cmd_rebuild(a):
    j = call('/v1/rebuild', {})
    print('re-made %d page%s: %s' % (len(j['pages']), '' if len(j['pages']) == 1 else 's', ', '.join(j['pages'])))


if __name__ == '__main__':
    args = sys.argv[1:]
    cmds = {'list': cmd_list, 'add': cmd_add, 'set-url': cmd_set_url, 'delete': cmd_delete, 'rebuild': cmd_rebuild}
    if not args or args[0] not in cmds:
        raise SystemExit(__doc__)
    cmds[args[0]](args[1:])
