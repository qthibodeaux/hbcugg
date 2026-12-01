"""Post mortem data for one team: the backend's data file (data/{team}.json + .md external box) and ledger (data/{team}_ledger.md),
plus the league games' win chance lines from the published game pages. Writes src/data/postmortems/{team}.json.
Usage (from the hbcugg1 folder): python scripts/postmortems/build_pm.py meacmsu
Reads parser4 (read only); writes only src/data/postmortems/{team}.json.
"""
import json
import re
import sys

TEAM = sys.argv[1]
P4 = "C:/Users/qtiph/OneDrive/Desktop/parser4/"
PM = P4 + "zThinking/explorations/2026-11-30_postmortems/"
GAMES = P4 + "92-frontend/1-game center/games/2026/"
OUT = f"src/data/postmortems/{TEAM}.json"

D = json.load(open(f"{PM}data/{TEAM}.json", encoding="utf-8"))["tables"]
MD = open(f"{PM}data/{TEAM}.md", encoding="utf-8").read()
LEDGER = open(f"{PM}data/{TEAM}_ledger.md", encoding="utf-8").read()
DASH = "\u2013"


def clean(v):
    if isinstance(v, str):
        v = v.strip()
        if v in ("", "\ufffd", DASH, "-", "None"):
            return None
    return v


def num(v):
    v = clean(v)
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return v
    m = re.match(r"^([+\-\u2212]?[\d,.]+)", str(v))
    if not m:
        return None
    s = m[1].replace(",", "").replace("\u2212", "-")
    try:
        return float(s)
    except ValueError:
        return None


def rank(v):
    v = clean(v)
    if not v:
        return None
    m = re.match(r"^#?(T-)?(\d+) of (\d+)", str(v))
    return {"rank": int(m[2]), "tie": bool(m[1]), "of": int(m[3])} if m else None


def metric_rows(t):
    out = []
    for r in D[t]["rows"]:
        val = clean(r[1])
        out.append({"metric": r[0], "value": val, "num": num(val), "pct": isinstance(val, str) and val.endswith("%"), **(rank(r[2]) or {}),
                    "league": clean(r[3]), "n": clean(r[4]) if len(r) > 4 else None})
    return out


def line_dict(s):
    s = clean(s)
    if not s:
        return {}
    return {k: num(v) for k, v in re.findall(r"(\w+) ([+\-]?[\d,.]+)", s)}  # "yds 1,613" keeps its comma


def md_tables(text):
    """Every markdown table with the nearest bold or italic title above it."""
    out, lines, title, section = [], text.split("\n"), None, None
    i = 0
    while i < len(lines):
        ln = lines[i]
        if ln.startswith("###"):
            section = ln.strip("# ").strip()
        m = re.match(r"^\*\*(.+?)\*\*|^\*([^*].+?)\*\s*$", ln.strip())
        if m:
            title = (m[1] or m[2]).strip()
        if ln.startswith("|") and i + 1 < len(lines) and re.match(r"^\|[-| ]+\|$", lines[i + 1].strip()):
            cols = [c.strip() for c in ln.strip().strip("|").split("|")]
            rows = []
            i += 2
            while i < len(lines) and lines[i].startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            out.append({"section": section, "title": title, "columns": cols, "rows": rows})
            continue
        i += 1
    return out


LT = md_tables(LEDGER)


def ledger(title, section=None):
    for t in LT:
        if t["title"] and t["title"].startswith(title) and (section is None or (t["section"] or "").startswith(section)):
            return t
    raise KeyError(title)


def as_dicts(t, keys=None):
    keys = keys or t["columns"]
    return [dict(zip(keys, [clean(c) for c in r])) for r in t["rows"]]


# ── 1. The season ──
head = re.search(r"\*\*(\d+-\d+)\*\* \((\d+-\d+) ([\w ]+?), (\d+) of (\d+); streak (\w+); points (\d+)-(\d+)\)", MD)  # "SWAC East" is two words
rating = re.search(r"Team rating \(adj net EPA/play\): \*\*([\-\d.]+), #(\d+) of 18\*\* \(2025: ([\-\d.]+), #(\d+)\)", MD)
crowds = [(int(c.replace(",", "")), d, city) for c, d, city in re.findall(r"([\d,]+) \((\d{4}-\d\d-\d\d), ([^)]+)\)", MD.split("Biggest crowds:")[1].split("\n")[0])]
season = {
    "record": head[1], "conf_record": head[2], "conf": head[3], "conf_place": int(head[4]), "conf_teams": int(head[5]), "streak": head[6],
    "points_for": int(head[7]), "points_against": int(head[8]),
    "rating": {"value": float(rating[1]), "rank": int(rating[2]), "prev": float(rating[3]), "prev_rank": int(rating[4])},
    "splits": [{"split": r[0], "record": clean(r[1])} for r in D["splits"]["rows"]],
    "rating_weeks": [{"week": r[0], "rank": r[1], "rating": num(r[2])} for r in D["rating_weeks"]["rows"]],
    # An event with two names ("Battle of the Real HU | Breast Cancer Awareness") keeps the first.
    "events": [{**e, "Event": str(e["Event"]).split("|")[0].strip()} for e in as_dicts(D["events"])],
    "crowds": [{"crowd": c, "date": d, "city": city} for c, d, city in crowds],
}

# The team rating season to date after each week (the descriptive one behind the headline), when the backend sends it:
# a "rating_to_date" table of [week, rank, rating].
if "rating_to_date" in D:
    season["rating_to_date"] = [{"week": int(r[0]), **(rank(r[1]) or {"rank": None}), "rating": num(r[2])} for r in D["rating_to_date"]["rows"]]

# SP+ by week: the external box of the data file.
sp = next(t for t in md_tables(MD) if t["columns"][:3] == ["Week", "Record", "SP+"])
season["sp"] = [{"week": int(r[0]), "record": r[1], "sp": num(r[2]), "fcs_rank": int(r[3].split()[0]), "fcs_of": int(r[3].split()[-1]),
                 "off": num(r[4]), "off_rank": int(re.search(r"\((\d+)\)", r[4])[1]), "def": num(r[5]), "def_rank": int(re.search(r"\((\d+)\)", r[5])[1]),
                 "among": int(r[6].split()[0])} for r in sp["rows"]]


# ── 3. Game by game ──
def t_of(q, clock):
    m, s = str(clock or "0:0").split(":")
    return (min(q, 5) - 1) * 900 + (900 - (int(m) * 60 + int(s)))


def person(n):
    if not n or "," not in n:
        return n
    last, first = [x.strip() for x in n.split(",", 1)]
    last = re.sub(r" (Jr|Sr)$", r" \1.", last)
    return f"{first} {last}"


gop = {r[0]: r for r in D["gop_games"]["rows"]}
games = []
for r in D["games"]["rows"]:
    wk, date, opp, result, rng, pas, rus, rec, best, file = r
    m = re.match(r"^([WL]) (\d+)-(\d+)$", result)
    g = {"week": wk, "date": date, "opponent": re.sub(r"^(at|vs) ", "", opp), "site": "away" if opp.startswith("at ") else "home",
         "result": m[1], "pf": int(m[2]), "pa": int(m[3]), "league": not file.startswith("gop/")}
    if g["league"]:
        p = json.load(open(GAMES + file + ".json", encoding="utf-8"))
        home = p["home_team"]["team_id"]
        g["id"] = file
        g["opp_id"] = p["away_team"]["team_id"] if home == TEAM else home
        g["crowd"] = p.get("attendance")
        g["events"] = [e["display_name"] for e in p.get("events") or []]
        wp, ot = [], False
        for pl in p["play_by_play"]:
            if not isinstance(pl.get("wp_pre"), (int, float)) or not pl.get("offense_team") or pl.get("down") is None or pl.get("nullified") or pl.get("no_play"):
                continue
            if "kick attempt" in (pl.get("raw_text") or "") or re.search(r"TWO|PAT|EXTRA", str(pl.get("play_type") or "")):
                continue
            h = pl["wp_pre"] if pl["offense_team"] == home else 1 - pl["wp_pre"]
            t = t_of(pl["quarter"], pl["clock"])
            # Overtime snaps come through as quarter 4 (logged with the backend): once the clock jumps back after the
            # fourth quarter, the rest are overtime, spaced 30 seconds apart past the end of regulation.
            if not ot and wp and pl["quarter"] >= 4 and t < wp[-1][0] - 300:
                ot = True
            if ot:
                t = 3600 + 30 * (sum(1 for w in wp if w[0] > 3600) + 1)
            wp.append([t, round(h if home == TEAM else 1 - h, 4)])
        g["wp"] = wp
        g["ot"] = ot
        g["wp_low"], g["wp_high"] = min(w[1] for w in wp), max(w[1] for w in wp)
        g["leaders"] = {"passing": pas, "rushing": rus, "receiving": rec}
        g["best_play"] = best
        g["scoring"] = [{"t": t_of(s["period"] + (1 if s.get("overtime") else 0), s["clock"]), "q": s["period"], "ot": bool(s.get("overtime")), "clock": s["clock"],
                         "team": s["team_id"], "type": s.get("scoring_type"), "pts": s.get("points"), "after": s.get("score_after"), "text": s.get("description")}
                        for s in p["scoring_plays"]]
        g["home"] = home
        # The line score, ours and theirs by quarter (OT as a fifth column when played).
        q = p.get("score_by_quarter") or {}
        if q.get("home") and q.get("away"):
            g["quarters"] = {"us": q["home"] if home == TEAM else q["away"], "them": q["away"] if home == TEAM else q["home"], "labels": q.get("labels")}
        # The game's box, both sides, from the game page.
        def box(t):
            b, adv = p["team_box"][t], p["advanced_team"][t]
            return {"yds": b["total_yards"], "rush": b["rush_yards"], "pass": b["pass_yards"], "ypp": b["yards_per_play"],
                    "third": [b["third_down_conversions"], b["third_down_attempts"]], "to": b["turnovers_committed"], "sacks": b["sacks_made"],
                    "epa": adv.get("epa_per_play"), "success": adv.get("success_rate"), "top": p["time_of_possession"]["teams"][t]["display"]}
        g["box"] = {"us": box(TEAM), "them": box(g["opp_id"])}
        # The team's player lines for the game (game logs), from the game page's individual stats.
        ind = p.get("individual_stats", {}).get(TEAM, {})
        g["lines"] = {
            "passing": [{"player": person(r["name"]), "cmp": r.get("completions"), "att": r.get("attempts"), "yds": r.get("yards"), "td": r.get("touchdowns"), "int": r.get("interceptions")} for r in ind.get("passing", [])[:3]],
            "rushing": [{"player": person(r["name"]), "car": r.get("attempts"), "yds": r.get("yards"), "td": r.get("touchdowns")} for r in ind.get("rushing", [])[:5]],
            "receiving": [{"player": person(r["name"]), "rec": r.get("receptions"), "yds": r.get("yards"), "td": r.get("touchdowns")} for r in ind.get("receiving", [])[:5]],
        }
        # Every one of the team's runs in the game: its yards gained, as published on the play.
        g["rushes"] = [pl.get("yards_gained") for pl in p["play_by_play"]
                       if pl.get("offense_team") == TEAM and pl.get("play_type") == "RUSH" and pl.get("down") is not None
                       and not pl.get("no_play") and not pl.get("nullified") and isinstance(pl.get("yards_gained"), (int, float))]
    else:
        x = gop[wk]
        g["gop"] = {"deserved": num(x[5]) / 100, "epa_off": num(x[6]), "epa_def": num(x[7]), "sr_off": num(x[8]) / 100, "sr_def": num(x[9]) / 100,
                    "to_luck": num(x[17])}
    games.append(g)


# ── 4-9. Units, drives, downs ──
units = {k[5:]: metric_rows(k) for k in D if k.startswith("unit_")}
drives = {k: metric_rows(k) for k in ("drive_profile", "drives_field_position", "drives_score_state", "drives_leverage", "drives_response")}
downs = {"offense": metric_rows("downs_offense"), "defense": metric_rows("downs_defense")}
extremes = [{"kind": r[0], "unit": r[1], "metric": r[2], "value": r[3], **(rank(r[4]) or {})} for r in D["extremes"]["rows"]]


# ── Players ──
def tagged(s):
    m = re.match(r"^(.*?) \((.*)\)$", s)
    bits = [b.strip() for b in m[2].split(",")]
    out = {"player": m[1], "pos": bits[0], "class": bits[1] if len(bits) > 1 else None}
    if len(bits) > 2:
        out["from"] = re.sub(r"^transfer from ", "", bits[2])
    return out


players = {
    "qbs": [{"player": r[0], "class": r[1], "games": r[2], **line_dict(r[3])} for r in D["qbs"]["rows"]],
    "rushers": [{"player": r[0], "pos": r[1], "class": r[2], "games": r[3], **line_dict(r[4])} for r in D["players_rushers"]["rows"] if clean(r[4])],
    "catchers": [{"player": r[0], "pos": r[1], "class": r[2], "games": r[3], **line_dict(r[4])} for r in D["players_pass_catchers"]["rows"]],
    "defenders": [{"player": r[0], "pos": r[1], "class": r[2], "games": r[3], **line_dict(r[4])} for r in D["players_defenders"]["rows"]],
    "top_offense": [{**tagged(r[0]), "scrimmage": r[1], "td": r[2], "passing": num(r[3])} for r in D["top_offense"]["rows"]],
    "top_defense": [{**tagged(r[0]), **dict(zip(("tkl", "tfl", "sk", "int", "pbu", "ff"), r[1:]))} for r in D["top_defense"]["rows"]],
    "freshmen": [{**tagged(r[0]), "scrimmage": r[1], "td": r[2], "tackles": num(r[3]), "havoc": num(r[4])} for r in D["freshmen"]["rows"]],
    "transfers": [{**tagged(r[0]), "scrimmage": r[1], "td": r[2], "passing": num(r[3]), "tackles": num(r[4]), "havoc": num(r[5])} for r in D["transfers"]["rows"]],
}

# ── Ledger pieces: the grids and lanes ──
def grid(title, section=None):
    t = ledger(title, section)
    return [{"depth": r[0], "lane": r[1][0].upper(), "att": int(r[2]), "cmp": int(r[3]), "yds": int(r[4])} for r in t["rows"]]


def team_grid(title):
    t = ledger(title, "F.")
    return [{"depth": r[0], "lane": r[1][0].upper(), "att": int(r[2]), "cmp": int(r[3]), "yds": int(r[4]), "td": int(r[5]), "int": int(r[6]),
             "success": num(r[7]), "epa": num(r[8]), "targets": clean(r[11])} for r in t["rows"]]


def lanes(title):
    t = ledger(title, "F.")
    return [{"lane": r[0], "att": int(r[1]), "yds": int(r[2]), "ypc": num(r[3]), "stuff": num(r[4]), "epa": num(r[5]), "td": int(r[6])} for r in t["rows"]]


# Every player's counting line (ledger C), and the production rows for pass catchers (G2) and runners (G1), joined by name.
def counting(title):
    t = next(t for t in LT if (t["section"] or "").startswith("C.") and t["title"] == title)
    cols = t["columns"]
    out = []
    for r in t["rows"]:
        row = {"player": r[0], "pos": r[1], "class": clean(r[2])}
        for c, v in zip(cols[3:], r[3:]):
            row[c] = num(v)
        out.append(row)
    return out


def production(section):
    t = next(t for t in LT if (t["section"] or "").startswith(section) and t["title"] == "Players")
    out = {}
    for r in t["rows"]:
        smp = json.loads(r[3]) if r[3].startswith("{") else {}
        out[r[0]] = {"sample": smp, **{c.replace(" ", "_"): num(v) for c, v in zip(t["columns"][4:], r[4:])}}
    return out


lines = {k.replace(".", "_"): counting(k) for k in ("passing", "rushing", "receiving", "defense", "returns.kr", "returns.pr", "punting", "kickoffs", "fgs")}
recv_prod, rush_prod = production("G2."), production("G1.")
for r in lines["receiving"]:
    pr = recv_prod.get(r["player"], {})
    r["targets"] = pr.get("sample", {}).get("tgt")
    r["epa_per_target"] = pr.get("epa_per_target")
    r["success_per_target"] = pr.get("success_per_target")
for r in lines["rushing"]:
    pr = rush_prod.get(r["player"], {})
    r["epa_per_carry"] = pr.get("rush_epa_per_carry")
    r["success"] = pr.get("rush_success")
players["lines"] = lines
for r in lines["receiving"]:
    pr = recv_prod.get(r["player"], {})
    r["third_share"] = pr.get("third_down_target_share")
    r["red_zone_share"] = pr.get("red_zone_target_share")
    r["air_share"] = pr.get("air_yards_share")


# The QB extras from the ledger (section E): the QB map, the legs table, who they throw to, the 3rd down go-to.
def ledger_rows(prefix, key="QB"):
    t = next((t for t in LT if (t["section"] or "").startswith("E.") and (t["title"] or "").startswith(prefix)), None)
    return {r[t["columns"].index(key)]: dict(zip(t["columns"], [clean(c) for c in r])) for r in t["rows"]} if t else {}


qmap, legs, throws, third = ledger_rows("QB map"), ledger_rows("5. Legs: what the QB adds to the run game / Total EPA"), ledger_rows("6. Who they throw to / 6."), ledger_rows("6. Who they throw to / Go-to receiver on 3rd")
for q in players["qbs"]:
    n = q["player"]
    m, l, t, th = qmap.get(n, {}), legs.get(n, {}), throws.get(n, {}), third.get(n, {})
    q["map"] = {"rank": num(m.get("QB map rank (of qualified)")), "dropbacks": num(m.get("Dropbacks")), "epa_db": num(m.get("EPA/DB")), "success": num(m.get("Success"))}
    q["legs"] = {"carries": num(l.get("Carries")), "rush_epa": num(l.get("Rush EPA")), "total_epa": num(l.get("Total EPA")), "pass_epa": num(l.get("EPA"))}
    q["throws"] = {"top": t.get("top target"), "top_share": num(t.get("top share")), "receivers": num(t.get("receivers"))}
    q["third"] = {"receiver": th.get("Receiver"), "n": num(th.get("n")), "conv": num(th.get("conv"))}
# Every ranked QB table in the ledger (rows "x of N", the published order among the qualified QBs of our 18), with the
# team's passers' rows: { title, of, rows: { qb: { rank, values } } }.
ctx = []
for t in LT:
    if not (t["section"] or "").startswith("E.") or not t["columns"] or t["columns"][0] != "Row" or "QB" not in t["columns"]:
        continue
    qi = t["columns"].index("QB")
    rows = {}
    for r in t["rows"]:
        m = re.match(r"^(\d+) of (\d+)$", r[0])
        if not m:
            continue
        rows[r[qi]] = {"rank": int(m[1]), "of": int(m[2]), "values": dict(zip(t["columns"], [clean(c) for c in r]))}
    if rows:
        ctx.append({"title": t["title"], "rows": rows})
players["qb_context"] = ctx

qb_names = [q["player"] for q in players["qbs"]]
grids = {"passers": {n: grid(n, "E.") for n in qb_names},
         "offense": team_grid("Offense: where it threw"), "defense": team_grid("Defense: where opponents threw at it"),
         "run_offense": lanes("Offense: run lanes"), "run_defense": lanes("Defense: run lanes faced")}
hv = next(t for t in LT if t["columns"][:2] == ["zone", "tfl"])
grids["havoc"] = [{"zone": r[0], "tfl": num(r[1]), "sacks": num(r[2]), "hurries": num(r[3]), "ff": num(r[4]), "pd": num(r[5])} for r in hv["rows"]]
rl = next(t for t in LT if t["columns"][:3] == ["Runner", "Pos", "Charted carries"])
grids["runners"] = [{"player": r[0], "pos": r[1], "carries": int(r[2]), **{k: {"car": int(re.match(r"(\d+) car", c)[1]), "yds": int(re.search(r"(-?\d+) yds", c)[1])}
                                                                         for k, c in zip(("L", "M", "R"), r[3:6])}} for r in rl["rows"]]

out = {
    "team": TEAM, "season": 2026,
    "source": f"parser4 zThinking/explorations/2026-11-30_postmortems: data/{TEAM}.json + .md (external box) + data/{TEAM}_ledger.md; league game pages",
    "season_summary": season, "games": games, "units": units, "drives": drives, "downs": downs, "extremes": extremes,
    "players": players, "grids": grids,
    "yoy": [{"side": r[0].split()[0], "measure": r[0].split(" ", 1)[1], "prev": clean(r[1]), "prev_rank": int(r[2].lstrip("#")), "now": clean(r[3]), "now_rank": int(r[4].lstrip("#"))} for r in D["yoy"]["rows"]],
    "outlook": [{"group": r[0], **{k: {"value": num(v), "share": num(re.search(r"\(([\d.]+)%\)", v)[1]) / 100} for k, v in zip(("scrimmage", "td", "passing", "tackles", "havoc"), r[1:])}} for r in D["outlook"]["rows"]],
    "staff": [{"coach": r[0], "title": r[1]} for r in D["staff"]["rows"]],
}
# The conference box: per game for and against over conference games only, from the backend's conference block
# (data file: counting_conference_block). Ranked within the conference against the other teams' conference blocks in
# the published counting file once they're there (the backend's next run); until then, only when the team's conference
# block is its league block (all its league games were conference games), against the league rows.
CNT = json.load(open(P4 + "92-frontend/0-data/counting/team_2026.json", encoding="utf-8"))["teams"]
me = next(t for t in CNT if t["team_id"] == TEAM)
CB = D.get("counting_conference_block") if isinstance(D.get("counting_conference_block"), dict) else None
published = all(isinstance(t.get("conference_block"), dict) for t in CNT)
same = CB is not None and CB.get("games") == me["games"]  # every league game was a conference game
conf_id = me["conference"]
peers = [t for t in CNT if t["conference"] == conf_id]


def per_game(side, block, games):
    return {
        "Points per game": block[side]["scoring"]["avg_g"], "Yards per game": block[side]["totals"]["avg_g"],
        "Yards per play": block[side]["totals"]["avg_p"], "Rushing yards per game": block[side]["rushing"]["avg_g"],
        "Passing yards per game": block[side]["passing"]["avg_g"], "3rd down conversion": block[side]["conversions"]["third"]["pct"],
        "Turnovers per game": (block[side]["passing"]["int"] + block[side]["misc"]["fum_lost"]) / games,
    }


BOX = ["Points per game", "Yards per game", "Yards per play", "Rushing yards per game", "Passing yards per game", "3rd down conversion", "Turnovers per game"]
LOWER = {"Turnovers per game"}
mine = CB or me
n_games = (CB or me).get("games") or me["games"]
ranked_by = None
if published:
    ranked_by = [(t["conference_block"], t["conference_block"].get("games") or t["games"]) for t in peers]
elif same:
    ranked_by = [(t, t["games"]) for t in peers]
out["conf_box"] = {"conference": conf_id, "games": n_games, "teams": len(peers), "conference_only": CB is not None, "rows": []}
for label in BOX:
    vo, vd = per_game("offense", mine, n_games)[label], per_game("defense", mine, n_games)[label]
    row = {"stat": label, "for": round(vo, 3), "against": round(vd, 3), "for_rank": None, "against_rank": None}
    if ranked_by:
        o = [per_game("offense", b, g)[label] for b, g in ranked_by]
        dv = [per_game("defense", b, g)[label] for b, g in ranked_by]
        hi_o = label not in LOWER  # offense: more is better, except turnovers
        row["for_rank"] = 1 + sum(1 for v in o if (v > vo if hi_o else v < vo))
        row["against_rank"] = 1 + sum(1 for v in dv if (v < vd if hi_o else v > vd))
    out["conf_box"]["rows"].append(row)

# 6. Each league game's rating (opponent adjusted; defense higher = better), and the plays weighted mean of the games
# for the season marker (not the headline, which the fit shrinks).
if "game_ratings" in D:
    out["game_ratings"] = [{"date": r[0], "opp": r[1], "site": r[2], "score": r[3], "off": num(r[4]), "def": num(r[5]), "net": num(r[6]),
                            "raw_off": num(r[7]), "raw_def": num(r[8])} for r in D["game_ratings"]["rows"]]
    m = re.search(r"Plays-weighted mean of the games: off ([+\-\d.]+), def ([+\-\d.]+), net ([+\-\d.]+)", MD)
    out["game_ratings_mean"] = {"off": float(m[1]), "def": float(m[2]), "net": float(m[3])} if m else None

# 5. The season penalty profile (league games): ranks among the 18, the blocks with the 18's values, and the types.
if "penalty_ranks" in D:
    out["penalties"] = {
        "ranks": [{"measure": r[0], "value": clean(r[1]), "num": num(r[1]), **(rank(f"{r[2]} of 18") or {"rank": None}),
                   "conf_rank": clean(r[3]), "the18": clean(r[4]), "better": clean(r[5])} for r in D["penalty_ranks"]["rows"]],
        **{k: [{"field": r[0], "value": clean(r[1]), "the18": clean(r[2]) if len(r) > 2 else None} for r in D[f"penalty_{k}"]["rows"]]
           for k in ("discipline_overview", "situational_flags", "drive_impact", "officiating_environment")},
        "types": [{"type": r[0], "count": r[1]} for r in D["penalty_types"]["rows"]],
    }

# The rating's two halves, from the year to year rows (adjusted EPA per play, offense and defense).
adj = {r["side"]: r for r in out["yoy"] if r["measure"] == "adj_epa_per_play"}
out["season_summary"]["rating"]["offense"] = {"now": float(adj["offense"]["now"]), "now_rank": adj["offense"]["now_rank"], "prev": float(adj["offense"]["prev"]), "prev_rank": adj["offense"]["prev_rank"]}
out["season_summary"]["rating"]["defense"] = {"now": float(adj["defense"]["now"]), "now_rank": adj["defense"]["now_rank"], "prev": float(adj["defense"]["prev"]), "prev_rank": adj["defense"]["prev_rank"]}

fd = re.search(r"Fourth downs: go rate ([\d.]+)%, converted ([\d.]+)% on (\d+) tries\. Run rate ([\d.]+)%", MD)
out["coaching"] = {"fourth_go": float(fd[1]) / 100, "fourth_conv": float(fd[2]) / 100, "fourth_tries": int(fd[3]), "run_rate": float(fd[4]) / 100}

# The 18: every team's published team profile value and rank for each unit metric (read only), for the dots of the 18
# and the scatters. Keyed "unit.key"; a key that repeats inside a unit keeps its first row.
TP = P4 + "92-frontend/0-data/team-profile/2026/"
the18 = {}
import glob as _glob
for f in sorted(_glob.glob(TP + "*.json")):
    if f.endswith("index.json"):
        continue
    prof = json.load(open(f, encoding="utf-8"))
    tid = prof["team_id"]
    for unit, u in prof["units"].items():
        seen = set()
        for m in u["metrics"]:
            k = f"{unit}.{m['key']}"
            if k in seen:
                continue
            seen.add(k)
            e = the18.setdefault(k, {"label": m["label"], "better": m.get("better"), "values": []})
            lr = (m.get("rank") or {}).get("league") or {}
            e["values"].append([tid, m.get("value"), lr.get("rank")])
out["the18"] = the18

# The kicking game from the published special teams file: the team's kickers, and every deciding or blocked kick it
# was part of.
STK = json.load(open(P4 + "92-frontend/0-data/special-teams-kicking/2026.json", encoding="utf-8"))
out["kicking"] = {
    "kickers": [k for k in STK.get("kickers", []) if k.get("team_id") == TEAM],
    "deciding": [k for k in STK.get("deciding_kicks", []) if TEAM in (k.get("team_id"), k.get("opponent_id"))],
    "blocked": [k for k in STK.get("blocked_kicks", []) if TEAM in (k.get("team_id"), k.get("opponent_id"), k.get("blocking_team_id"))],
}

import os
os.makedirs("src/data/postmortems", exist_ok=True)
json.dump(out, open(OUT, "w", encoding="utf-8", newline=""), ensure_ascii=False, separators=(",", ":"))  # compact: these load into the bundle
print("wrote", OUT, os.path.getsize(OUT), "bytes;", len(games), "games;", {g["week"]: (g.get("opp_id"), round(g.get("wp_low", 0), 2), round(g.get("wp_high", 0), 2)) for g in games if g["league"]})
