#!/usr/bin/env python3
"""Collect public immigration updates from official government sources only.

This collector stores source metadata and original links. It does not infer legal
meaning, eligibility, effective dates, or summarize policy changes.
"""
from __future__ import annotations
import json, re, sys, time, hashlib, ssl, calendar, certifi
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "immigration-updates.json"
USER_AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
NOW = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")

SOURCES = [
    {"id":"ircc-news","country":"Canadá","agency":"Immigration, Refugees and Citizenship Canada (IRCC)","kind":"atom","url":"https://api.io.canada.ca/io-server/gc/news/en/v2?dept=departmentofcitizenshipandimmigration&sort=publishedDate&orderBy=desc&pick=50&format=atom&atomtitle=Immigration%2C%20Refugees%20and%20Citizenship%20Canada","official":"https://www.canada.ca/en/immigration-refugees-citizenship/news/rss.html"},
    {"id":"ukvi-news","country":"Reino Unido","agency":"UK Visas and Immigration (UKVI)","kind":"atom","url":"https://www.gov.uk/government/organisations/uk-visas-and-immigration.atom","official":"https://www.gov.uk/government/organisations/uk-visas-and-immigration"},
    {"id":"aima-news","country":"Portugal","agency":"Agência para a Integração, Migrações e Asilo (AIMA)","kind":"html","url":"https://aima.gov.pt/pt/noticias/","official":"https://aima.gov.pt/pt/noticias/"},
    {"id":"dos-visa-bulletin","country":"Estados Unidos","agency":"U.S. Department of State — Visa Office","kind":"visa-pdf","url":"https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html","official":"https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html"},
]

def fetch(url: str) -> bytes:
    req = Request(url, headers={"User-Agent": USER_AGENT, "Accept":"application/atom+xml, application/xml, application/pdf, text/html;q=0.9, */*;q=0.8", "Referer":"https://travel.state.gov/"})
    with urlopen(req, timeout=35, context=ssl.create_default_context(cafile=certifi.where())) as response:
        if response.status != 200:
            raise RuntimeError(f"HTTP {response.status}")
        return response.read(4_000_000)

def text_of(node, names):
    for name in names:
        found = node.find(name)
        if found is not None and found.text:
            return found.text.strip()
    return ""

def atom_items(raw: bytes, source: dict) -> list[dict]:
    root = ET.fromstring(raw)
    out=[]
    for entry in root.findall(".//{*}entry")[:30]:
        title=text_of(entry, ["{*}title"])
        link=""
        for el in entry.findall("{*}link"):
            href=el.attrib.get("href","")
            if href and el.attrib.get("rel","alternate")=="alternate":
                link=href; break
        if not link:
            link=text_of(entry, ["{*}id"])
        published=text_of(entry, ["{*}published","{*}updated"])
        summary=text_of(entry, ["{*}summary","{*}content"])
        if title and link.startswith("https://"):
            out.append(item(source,title,link,published,summary))
    return out

class AnchorParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.links=[]; self.anchor=None
    def handle_starttag(self, tag, attrs):
        if tag=="a":
            d=dict(attrs); self.anchor={"href":d.get("href",""),"text":""}
    def handle_data(self,data):
        if self.anchor is not None: self.anchor["text"] += data
    def handle_endtag(self,tag):
        if tag=="a" and self.anchor is not None:
            self.links.append(self.anchor); self.anchor=None

def absolute_url(base, href):
    from urllib.parse import urljoin
    return urljoin(base, href)

def item(source,title,url,published="",summary=""):
    date_value=None
    if published:
        try:
            dt=datetime.fromisoformat(published.replace("Z","+00:00"))
            if dt.tzinfo is None: dt=dt.replace(tzinfo=timezone.utc)
            date_value=dt.astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00","Z")
        except ValueError:
            try:
                dt=parsedate_to_datetime(published)
                date_value=dt.astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00","Z")
            except Exception:
                date_value=None
    return {"id":source["id"]+":"+hashlib.sha256(url.encode("utf-8")).hexdigest()[:16],"country":source["country"],"agency":source["agency"],"title":" ".join(title.split()),"url":url,"published_at":date_value,"summary":" ".join(summary.split())[:600],"source_url":source["official"],"source_type":"official_government","is_stale":False}

def html_items(raw: bytes, source: dict) -> list[dict]:
    parser=AnchorParser(); parser.feed(raw.decode("utf-8","replace"))
    out=[]; seen=set()
    for a in parser.links:
        title=" ".join(a["text"].split())
        url=absolute_url(source["url"],a["href"])
        allowed_host = "portugal.gov.pt" if "portugal.gov.pt" in source["url"] else "aima.gov.pt"
        keywords = source.get("keywords", [])
        if len(title)<12 or allowed_host not in url or (keywords and not any(k in title.casefold() for k in keywords)) or url.rstrip("/") in ("https://aima.gov.pt/pt/noticias","https://portugal.gov.pt/pt/gc25/comunicacao/noticias"):
            continue
        if url in seen: continue
        seen.add(url)
        # AIMA's listing exposes publication dates separately; do not guess dates here.
        out.append(item(source,title,url))
        if len(out)>=30: break
    return out

def visa_bulletin_items(source: dict) -> list[dict]:
    month = datetime.now(timezone.utc).strftime("%B")
    year = datetime.now(timezone.utc).year
    url = f"https://travel.state.gov/content/dam/visas/Bulletins/visabulletin_{month}{year}_vF.pdf"
    raw = fetch(url)
    if not raw.startswith(b"%PDF"):
        raise RuntimeError("O endereço oficial não retornou um PDF válido.")
    return [item(source, f"Visa Bulletin — {month} {year}", url)]


def load_previous():
    try: return json.loads(OUT.read_text(encoding="utf-8"))
    except Exception: return {"items":[],"sources":[]}

def main():
    previous=load_previous()
    old_items=previous.get("items",[])
    old_sources={x.get("id"):x for x in previous.get("sources",[])}
    new_items=[]; source_states=[]; success=0
    for source in SOURCES:
        old_state=old_sources.get(source["id"],{})
        state={"id":source["id"],"country":source["country"],"agency":source["agency"],
               "official_url":source["official"],"feed_url":source["url"],"checked_at":NOW,
               "status":"error","items_count":0,
               "last_success_at":old_state.get("last_success_at"),
               "last_success_items_count":old_state.get("last_success_items_count",0),"error":None}
        try:
            if source["kind"]=="atom":
                rows=atom_items(fetch(source["url"]),source)
            elif source["kind"]=="html":
                rows=html_items(fetch(source["url"]),source)
            else:
                rows=visa_bulletin_items(source)
            if not rows:
                raise RuntimeError("A fonte respondeu, mas nenhum item reconhecido foi encontrado; dados anteriores preservados.")
            success+=1
            state["status"]="ok"
            state["items_count"]=len(rows)
            state["last_success_at"]=NOW
            state["last_success_items_count"]=len(rows)
            new_items.extend(rows)
        except Exception as exc:
            state["error"]=str(exc)[:300]
            stale_rows=[dict(x,is_stale=True) for x in old_items if x.get("id","").startswith(source["id"]+":")]
            state["items_count"]=len(stale_rows)
            new_items.extend(stale_rows)
        source_states.append(state)
    if success==0:
        print("All official sources failed; keeping previous dataset unchanged.",file=sys.stderr)
        raise SystemExit(2)
    merged={}
    for row in new_items:
        merged[row["url"]]=row
    # Keep old records for failed sources; successful sources use their latest source result.
    failed_ids={s["id"] for s in source_states if s["status"]=="error"}
    for row in old_items:
        source_id=row.get("id","").split(":",1)[0]
        if row.get("url") not in merged and source_id in failed_ids:
            merged[row["url"]]=dict(row,is_stale=True)
    items=sorted(merged.values(),key=lambda x:x.get("published_at") or "",reverse=True)[:250]
    payload={"schema_version":1,"generated_at":NOW,"collector":"Rota Global official-source collector",
             "policy":"Original government links and metadata only. No AI-generated legal interpretation.",
             "items":items,"sources":source_states}
    OUT.parent.mkdir(parents=True,exist_ok=True)
    temp=OUT.with_suffix(".tmp")
    temp.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    temp.replace(OUT)
    print(json.dumps({"generated_at":NOW,"successful_sources":success,"source_count":len(SOURCES),
                      "item_count":len(items),"errors":[s for s in source_states if s["status"]=="error"]},
                     ensure_ascii=False,indent=2))
if __name__=="__main__": main()
