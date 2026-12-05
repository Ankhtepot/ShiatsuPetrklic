#!/usr/bin/env bash
# Turns the normal production build (built for "/") into a copy that works under a subfolder of the
# live site, e.g. https://www.shiatsupetrklic.com/preview/. Used only by the preview workflow.
# Usage: rebase-for-subfolder.sh <build dir> <subfolder name>
set -euo pipefail
dir="$1"
sub="$2"

# Files that only make sense at the site root
rm -f "$dir/CNAME" "$dir/sitemap.xml" "$dir/robots.txt" "$dir/llms.txt" "$dir"/google*.html

# HTML: base href, root-relative links/redirects to pages, and keep the preview out of search engines
find "$dir" -name '*.html' -print0 | xargs -0 sed -i -E \
  -e "s#<base href=\"/\">#<base href=\"/$sub/\">#" \
  -e "s#(href|src)=\"/(cs|en)(/|\")#\1=\"/$sub/\2\3#g" \
  -e "s#href=\"/\"#href=\"/$sub/\"#g" \
  -e "s#url=/(cs|en)/#url=/$sub/\1/#g" \
  -e "s#location\.replace\('/' \+ lang#location.replace('/$sub/' + lang#g" \
  -e "s#<head>#<head><meta name=\"robots\" content=\"noindex, nofollow\">#"

# JS: markdown files are loaded by absolute path
find "$dir" -name '*.js' -print0 | xargs -0 sed -i -E "s#\"/markdown/#\"/$sub/markdown/#g"
