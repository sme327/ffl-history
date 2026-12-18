"""Static narrative content — museum copy for the digital exhibit.

All hardcoded text lives here so pages stay clean and editorial voice stays consistent.
"""
from __future__ import annotations

FOUNDING_SEASON = 2001

# ── NFL CONTEXT PER SEASON ─────────────────────────────────────────────────────
# 2–3 bullet points of real NFL color to anchor each fantasy season in football history.
NFL_CONTEXT: dict[int, list[str]] = {
    2001: [
        "Tom Brady steps in for injured Drew Bledsoe — a dynasty is born.",
        "Kurt Warner and the Greatest Show on Turf lose Super Bowl XXXVI to a 14-point underdog.",
        "Marshall Faulk, Priest Holmes, and Edgerrin James redefine the RB position.",
    ],
    2002: [
        "Rich Gannon wins MVP but Tampa Bay's historic defense wins the Super Bowl.",
        "Michael Vick's Falcons win at Lambeau Field — the first home playoff loss in Packers history.",
        "The Houston Texans play their inaugural season.",
    ],
    2003: [
        "Peyton Manning and Steve McNair share the MVP award — the first tie in over two decades.",
        "Patriots beat Carolina on a last-second Vinatieri field goal — the dynasty rolls on.",
        "Priest Holmes rushes for 27 TDs, the most in NFL history at the time.",
    ],
    2004: [
        "Peyton Manning throws 49 TDs and the Colts go 12-4 — then lose to the Patriots again.",
        "Terrell Owens breaks his leg in December, then catches nine passes in the Super Bowl seven weeks later.",
        "Shaun Alexander and the Seahawks emerge as NFC contenders.",
    ],
    2005: [
        "Shaun Alexander rushes for 1,880 yards and 27 TDs, wins MVP.",
        "The Pittsburgh Steelers win Super Bowl XL behind second-year Ben Roethlisberger.",
        "Steve Smith explodes for 1,563 yards after a slow start to his career.",
    ],
    2006: [
        "Peyton Manning finally wins it all — Super Bowl XLI over the Chicago Bears.",
        "LaDainian Tomlinson shatters the TD record with 28 rushing scores.",
        "Rex Grossman and the Bears somehow reach the Super Bowl.",
    ],
    2007: [
        "Tom Brady throws 50 TD passes; Randy Moss catches 23 of them — both NFL records.",
        "The Giants stun the undefeated Patriots in one of the greatest upsets in sports history.",
        "Brett Favre lights it up at age 38, reviving talk of a return.",
    ],
    2008: [
        "The Detroit Lions go 0-16. The first winless season in the Super Bowl era.",
        "Matt Ryan wins Offensive Rookie of the Year; Michael Turner rushes for 1,699 yards.",
        "Kurt Warner returns to the Super Bowl with Arizona — losing to Pittsburgh on a last-minute TD.",
    ],
    2009: [
        "Drew Brees leads the New Orleans Saints to their first Super Bowl championship.",
        "Brett Favre's Viking comeback nearly works — the NFC Championship comes down to a late interception.",
        "Chris Johnson rushes for 2,006 yards, only the sixth player to crack 2,000.",
    ],
    2010: [
        "Aaron Rodgers wins Super Bowl XLV in his third season as a starter.",
        "Michael Vick is reborn in Philadelphia — 21 touchdown passes, 9 rushing scores, a Pro Bowl season.",
        "Roddy White catches 115 passes for 1,389 yards — the best season of his career.",
    ],
    2011: [
        "Eli Manning wins his second Super Bowl title, dismantling the Patriots' historic offense.",
        "Aaron Rodgers throws 45 TDs and wins MVP — the peak of his early dynasty.",
        "Rob Gronkowski emerges: 17 TD catches, the most ever by a tight end.",
    ],
    2012: [
        "Ray Lewis retires as a champion — Baltimore beats San Francisco in Super Bowl XLVII.",
        "Adrian Peterson rushes for 2,097 yards, eight short of Eric Dickerson's all-time record.",
        "Colin Kaepernick and the read-option offense reshapes the NFC West.",
    ],
    2013: [
        "Peyton Manning sets the all-time single-season TD record with 55 — then loses the Super Bowl.",
        "The Seattle defense holds Manning's offense to 8 points in Super Bowl XLVIII.",
        "Richard Sherman's tip and Malcolm Smith's pick define the 'Legion of Boom' era.",
    ],
    2014: [
        "The Patriots dynasty is restored — Malcolm Butler's goal-line interception beats Seattle.",
        "DeMarco Murray rushes for 1,845 yards and wins the rushing title.",
        "They should have run it. The call that will haunt Pete Carroll forever.",
    ],
    2015: [
        "Cam Newton wins MVP with 45 total TDs; the Panthers go 15-1.",
        "The Broncos' defense carries Peyton Manning to one last Super Bowl title.",
        "Von Miller wins SB MVP with 2.5 sacks and two forced fumbles.",
    ],
    2016: [
        "Tom Brady returns from a four-game suspension to orchestrate the greatest Super Bowl comeback ever — 28-3.",
        "Matt Ryan wins MVP with 4,944 passing yards and 38 touchdowns — then watches a 28-3 lead evaporate.",
        "Dak Prescott and Ezekiel Elliott storm out of the draft into Dallas' best season in years.",
    ],
    2017: [
        "Nick Foles leads the Eagles to their first Super Bowl title — the 'Philly Special' goes down in history.",
        "Carson Wentz's MVP season ends on a knee injury; Foles finishes the job.",
        "Todd Gurley wins Offensive Player of the Year in Sean McVay's debut season.",
    ],
    2018: [
        "Patrick Mahomes throws 50 touchdowns in his first full season as a starter. The next dynasty is here.",
        "The Super Bowl is a 13-3 defensive grind — the lowest-scoring Super Bowl ever.",
        "Todd Gurley leads the Rams to the NFC title; Sony Michel wins the Super Bowl for New England.",
    ],
    2019: [
        "Lamar Jackson wins unanimous MVP with 36 TD passes and a QB-record 1,206 rushing yards.",
        "Patrick Mahomes wins his first Super Bowl — the Chiefs end a 50-year drought.",
        "Christian McCaffrey becomes only the third player to top 1,000 rushing and 1,000 receiving yards.",
    ],
    2020: [
        "Tom Brady leaves New England after 20 years and wins a Super Bowl in his first season with Tampa Bay.",
        "Patrick Mahomes loses to Brady in the Super Bowl — the torch is officially passed back.",
        "Davante Adams catches 18 TD passes; Derrick Henry rushes for 2,027 yards.",
    ],
    2021: [
        "Cooper Kupp wins the receiving triple crown; the Rams win the Super Bowl on their home field.",
        "Joe Burrow and the Bengals rise from 4-11 to the Super Bowl in one season.",
        "Justin Jefferson follows his record-setting rookie year with 1,616 receiving yards.",
    ],
    2022: [
        "Patrick Mahomes wins his second Super Bowl despite a high-ankle sprain.",
        "The Eagles go 14-3 with Jalen Hurts and A.J. Brown — then fall in the Super Bowl.",
        "Travis Kelce becomes the greatest tight end in NFL history, statistically.",
    ],
    2023: [
        "Travis Kelce and Taylor Swift dominate every headline not about Patrick Mahomes.",
        "Mahomes wins his third Super Bowl; the dynasty conversation begins in earnest.",
        "Tyreek Hill piles up 1,799 receiving yards, the most by any receiver in nearly a decade.",
    ],
    2024: [
        "Saquon Barkley runs for 2,005 yards in his first season in Philadelphia — then wins a Super Bowl.",
        "The Eagles go 14-3, obliterate the Chiefs in the Super Bowl 40-22.",
        "Patrick Mahomes and the Chiefs lose their second Super Bowl together — the three-peat ends 40-22.",
    ],
    2025: [
        "The 2025 NFL season is underway.",
        "Another year of fantasy feuds, league-winning decisions, and crushing waiver wire misses.",
    ],
}

# ── LEAGUE ERAS ────────────────────────────────────────────────────────────────
LEAGUE_ERAS: list[dict] = [
    {
        "name": "THE FOUNDING ERA",
        "short": "Founding",
        "years": "2001–2004",
        "start": 2001,
        "end": 2004,
        "color": "#D4AF37",
        "icon": "🏛️",
        "headline": "The League Finds Its Identity",
        "body": (
            "The first four seasons were about establishing rules, rivalries, and rituals. "
            "No one knew what they were building — just that they wanted to keep playing. "
            "The NFL itself was in a golden age: Brady, Manning, and LaDainian Tomlinson were reshaping football. "
            "This league was figuring out who it was."
        ),
    },
    {
        "name": "THE WORKHORSE ERA",
        "short": "Workhorse",
        "years": "2005–2009",
        "start": 2005,
        "end": 2009,
        "color": "#22C55E",
        "icon": "🐎",
        "headline": "The Bell Cow Runs the League",
        "body": (
            "Shaun Alexander. LaDainian Tomlinson. Adrian Peterson. Chris Johnson. "
            "The five seasons from 2005 to 2009 were defined by dominant rushing attacks — "
            "and managers who built rosters around a single backfield star. "
            "In the NFL, the ground game ruled. In this league, bell cows made dynasties."
        ),
    },
    {
        "name": "THE KEEPER REVOLUTION",
        "short": "Keepers",
        "years": "2010–2015",
        "start": 2010,
        "end": 2015,
        "color": "#A78BFA",
        "icon": "🔑",
        "headline": "Strategy Enters the Draft Room",
        "body": (
            "When the keeper rules took hold, everything changed. "
            "Drafting became about the future as much as the present. "
            "Managers began hoarding young talent, protecting emerging stars, and building multi-year rosters. "
            "The league started rewarding patience and planning over luck and reactivity. "
            "Some managers adapted. Others were left behind."
        ),
    },
    {
        "name": "THE MODERN ERA",
        "short": "Modern",
        "years": "2016–Present",
        "start": 2016,
        "end": 9999,
        "color": "#3B82F6",
        "icon": "⚡",
        "headline": "Speed, Receivers, and the New Game",
        "body": (
            "Patrick Mahomes. Alvin Kamara. Davante Adams. Justin Jefferson. Josh Allen. "
            "The NFL became a pass-first, points-everywhere league — and this one followed. "
            "Zero-RB strategies, TE premiums, and receiver kingdoms replaced the old bell-cow playbook. "
            "The managers who adapted to the new game are the ones still competing for titles."
        ),
    },
]

# ── KEEPER LORE ────────────────────────────────────────────────────────────────
# Narrative blurbs for the most iconic keepers in league history.
KEEPER_LORE: dict[str, str] = {
    "LaDainian Tomlinson": (
        "The crown jewel of the keeper era's early years. LaDainian Tomlinson wasn't just kept — "
        "he was a franchise cornerstone, surviving steward changes and suspension years "
        "to remain the most coveted player on the board. When you had LT, you had a shot."
    ),
    "Alvin Kamara": (
        "The engine of Brian Clark's keeper dynasty. Kamara's combination of rushing and receiving "
        "made him the perfect fantasy weapon in the modern era — and the fact that Clark kept him "
        "year after year turned a great pick into the foundation of a five-year run."
    ),
    "Chris Johnson": (
        "CJ2K entered this league on the back of the most dominant rushing season in modern NFL history. "
        "At his peak, he was unkeppable — the kind of player who wins championships by himself. "
        "Two titles in the years he was kept. That's not a coincidence."
    ),
    "George Kittle": (
        "The tight end premium, embodied. Kittle's combination of blocking, receiving, and sheer chaos "
        "made him impossible to ignore — and the managers who locked him in early reaped the rewards. "
        "A symbol of the modern keeper strategy: find a TE early, keep him forever."
    ),
    "Le'Veon Bell": (
        "Bell's combination of vision, patience, and receiving ability made him a first-round pick in "
        "six straight drafts, 2014 through 2019. Before the Pittsburgh holdout changed everything, he was the definition "
        "of what a modern fantasy running back could be."
    ),
    "Antonio Brown": (
        "Before the controversies, there was the production. From 2013 to 2018, Antonio Brown was "
        "arguably the most valuable fantasy receiver in the game. Any manager who kept him during "
        "his peak years had a built-in advantage before Week 1 even started."
    ),
    "Davante Adams": (
        "The post-Brown receiver dynasty. Adams' chemistry with Aaron Rodgers — and later with "
        "Derek Carr and the Raiders — made him a perennial keeper target. One of the cleanest "
        "fantasy profiles of his generation: reliable, consistent, elite."
    ),
    "Christian McCaffrey": (
        "The most sought-after player in league history by draft position. Taken #1 overall four times. "
        "When healthy, McCaffrey was the consensus best fantasy player in football — "
        "a dual-threat weapon who made every roster he touched better."
    ),
    "Shaun Alexander": (
        "The workhorse era's original franchise player. Alexander's MVP season in 2005 — 1,880 yards and "
        "27 touchdowns — arrived in the league's third keeper season. Whoever had him at that "
        "moment understood exactly what they were holding. Five straight keeps. The right call."
    ),
    "David Johnson": (
        "The first CMC before CMC. Johnson's 2016 season was historically dominant — over 2,000 total "
        "yards and 20 touchdowns — and whoever locked him in as a keeper was rewarded with one of the most "
        "complete offensive weapons in modern fantasy. Five consecutive keeps is a statement of faith."
    ),
    "Adrian Peterson": (
        "All Day. From the moment Peterson entered the league as one of the most explosive runners in NFL "
        "history, he was a keeper lock. Four straight seasons at the top of every fantasy board. His 2012 "
        "comeback — 2,097 yards after an ACL tear — was the one that got away."
    ),
    "Darren Waller": (
        "The Raiders' best-kept secret, briefly. Before injuries shortened his prime, Waller was arguably "
        "the most dominant tight end in the game — a rare TE1 who played like a WR1. Four consecutive "
        "keeper seasons from the managers who saw it early and refused to let go."
    ),
    "Drew Brees": (
        "The QB keeper era's most reliable tenant. Brees didn't just produce points — he produced "
        "certainty. In a position group defined by volatility, four straight keeper seasons said one thing: "
        "this man shows up, every week, every year. The floor was the ceiling for everyone else."
    ),
    "Ja'Marr Chase": (
        "The next great WR dynasty in the making. Chase arrived like an event, posting one of the best "
        "rookie receiver seasons in NFL history, and he hasn't slowed down. Four straight keeps and a "
        "career that hasn't peaked yet. Someone in this league is still holding on."
    ),
    "Maurice Jones-Drew": (
        "Pound for pound, one of the most efficient fantasy weapons of his era. MJD was a workhorse in "
        "a league that loved workhorses — and four consecutive keeper seasons proved that whoever had him "
        "understood the asset they were sitting on. You don't let that go."
    ),
    "Nick Chubb": (
        "Arguably the most efficient runner in modern fantasy over his peak years. Chubb didn't need "
        "volume to produce — he produced anyway, on fewer carries than any other workhorse of his era. "
        "A keeper whose value was underrated at the time and appreciated only in retrospect."
    ),
    "Aaron Rodgers": (
        "The year Rodgers won the Super Bowl, he also won this league's attention forever. The rare QB "
        "worth keeping year after year — because in a league where quarterback consistency meant "
        "everything, Rodgers delivered three straight seasons without ever feeling like a gamble."
    ),
    "Arian Foster": (
        "Foster's emergence was one of the great undrafted stories in NFL history — twice undrafted, and "
        "then the highest-scoring fantasy back of 2010. Three straight keeper seasons followed. "
        "Whoever saw it first went to bed happy for years."
    ),
    "Breece Hall": (
        "The current generation's most-kept emerging back. Hall's combination of speed, receiving ability, "
        "and target share make him the kind of player you build a roster around. Three consecutive keeps "
        "in his early 20s. The lore is still being written."
    ),
    "Calvin Ridley": (
        "Before the suspension changed everything, Ridley was one of the most efficient receivers "
        "in the NFL — a smooth-route technician operating behind Julio Jones in Atlanta, then stepping "
        "into the lead role. Three keeps in three years. Then the story had a different ending."
    ),
    "Clinton Portis": (
        "The workhorse era's wild card. Portis was electric in Denver and dangerous in Washington — "
        "and four consecutive keeper seasons proved that whoever had him understood what they were "
        "looking at. Speed, vision, and big-play ability before anyone had a name for it."
    ),
    "Josh Allen": (
        "The most complete quarterback in modern fantasy football. Allen's ability to run, throw, "
        "and simply will games into his column made him the consensus QB1 of his era — and three "
        "straight keeper seasons in this league confirm that whoever had him wasn't letting go. "
        "The definition of a can't-cut player."
    ),
    "Garrett Wilson": (
        "The Jets' lighthouse in a dark era. Wilson's production in spite of consistently poor "
        "quarterback play made him one of the most impressive keeper values of the modern age — "
        "three keeps and a trajectory pointing upward, still."
    ),
    "Larry Johnson": (
        "The most dangerous man in Kansas City for three consecutive seasons. Johnson's workload was "
        "staggering — 416 carries in 2006 alone — and the managers who kept him rode the production "
        "train until the miles finally caught up. It was worth every carry."
    ),
    "LeSean McCoy": (
        "Shady. Fast, elusive, and brutally efficient in an Eagles system built for his specific skill "
        "set. McCoy's peak years were a showcase of what a receiving back could be — and three keeper "
        "seasons proved that whoever had him knew they were holding lightning."
    ),
    "Mike Evans": (
        "The floor king. Evans didn't just have upside — he had certainty. In a position defined by "
        "volatility, he showed up and produced every single season. Three straight keeper seasons at "
        "receiver says something rare: this was the kind of player you simply don't release."
    ),
    "Rudi Johnson": (
        "The workmanlike workhorse of the early keeper era. Not flashy, not famous — just productive. "
        "Johnson quietly put up the kind of numbers in Cincinnati that made him impossible to cut loose. "
        "Three consecutive keeps, and a reminder that reliability is its own kind of greatness."
    ),
}

# ── MANAGER IDENTITY LABELS ────────────────────────────────────────────────────
# Hardcoded one-line identity descriptors that supplement auto-generated plaques.
# These are the 'known tendencies' — the editorial shorthand for each manager.
MANAGER_IDENTITY: dict[str, str] = {
    "Dominic":         "Championship efficiency. Built rosters to peak at exactly the right moment.",
    "Brian Clark":     "The keeper architect. Patient, systematic, and ruthlessly consistent.",
    "Jamie":           "Never wastes a trip to the playoffs. One of the most efficient champions in league history.",
    "Fadi":            "A perennial force who made them wait — then closed it by 0.12 points. Three runner-ups and one title, settled in the closest final in league history.",
    "Kevin Swanson":   "The iron man. Every season since joining in 2002 — showing up, competing, and refusing to rebuild.",
    "Kevin O'Boyle":   "The quiet contender. Always in the mix, rarely out of playoff contention.",
    "Evan":            "High ceiling, high variance. When Evan peaks, he wins it all.",
    "Thomas":          "Methodical and multi-dimensional. Built for long-term success.",
    "Douglas":         "Lethal in limited appearances. A championship rate that rivals anyone's.",
    "Steve Swanson":   "A proven winner who made his seasons count.",
    "Bryan Kearney":   "The breakthrough. Broke through the playoff ceiling when it mattered most.",
    "Shawn":           "A founding member whose fingerprints are all over the early history of this league.",
    "Dale":            "Part of the foundation. One of the managers who built what this league became.",
}

# ── SEASON EMOTIONAL HOOKS ────────────────────────────────────────────────────
# Used on the season archive page — a one-line contextual frame for each season.
SEASON_HOOKS: dict[int, str] = {
    2001: "The first season. Nobody knew what they were starting.",
    2002: "Year two. The rituals were forming. The rivalries were real.",
    2003: "LaDainian Tomlinson. Need anything else?",
    2004: "The dynasty conversation was getting louder.",
    2005: "The third year of keepers, and Shaun Alexander's MVP season.",
    2006: "The workhorse era. One back to rule them all.",
    2007: "The most stat-packed NFL season in history. The fantasy points were everywhere.",
    2008: "Chaos year. Nobody saw what was coming.",
    2009: "CJ2K ran for 2,006 yards. Someone in this league had him.",
    2010: "The modern era knocks on the door.",
    2011: "Lockout loomed, but the season delivered.",
    2012: "A new generation of managers started making noise.",
    2013: "Peyton Manning broke every record. This league broke a few of its own.",
    2014: "They should have run it. Someone in this league definitely should have started Bell.",
    2015: "The keeper arms race was fully underway.",
    2016: "The greatest comeback in Super Bowl history. Someone's playoff run probably felt similar.",
    2017: "Philadelphia believed. Someone in this league did too.",
    2018: "Mahomes arrived. The game changed. So did the strategies.",
    2019: "Lamar Jackson ran past everyone. A few managers tried to keep up.",
    2020: "Brady left New England. This league kept going anyway.",
    2021: "Cooper Kupp. The Rams came home. Fantasy chaos ensued.",
    2022: "The Kearney year. History was made.",
    2023: "Mahomes won again. This league crowned its own.",
    2024: "Saquon proved everyone wrong. Some managers did too.",
    2025: "The current season. The story isn't finished.",
}

# ── RIVALRY PLAQUES ────────────────────────────────────────────────────────────
# Keyed by sorted tuple of (manager_a, manager_b) in alphabetical order.
# These appear as museum-style plaques on the Rivalries page.
RIVALRY_PLAQUES: dict[tuple[str, str], str] = {
    ("Kevin O'Boyle", "Kevin Swanson"): (
        "Two Kevins. One league. Thirty-five regular season meetings, five playoff "
        "matchups, and one championship game. No rivalry in league history has been "
        "played more often or remained more evenly matched. They faced each other at "
        "least twice a season for over a decade — and neither could ever put the other away."
    ),
    ("Brian Clark", "Dominic"): (
        "Brian Clark owned Dominic in the regular season, winning 21 of 29 matchups — "
        "the most dominant long-running RS record in league history. But when January "
        "arrived, Dominic owned Clark. Three playoff eliminations. Two championship "
        "games, one apiece: Clark in 2010, Dominic in 2023. The rivalry that proves regular season supremacy means nothing when "
        "the stakes are highest."
    ),
    ("Dominic", "Kevin O'Boyle"): (
        "Twelve wins against eleven across the regular season — nearly identical. "
        "But in two championship game meetings, Dominic prevailed both times: 2011 and 2021. "
        "A rivalry of near-equals, separated only by the most important games ever played."
    ),
    ("Evan", "Fadi"): (
        "Fifteen wins each in the regular season. Exactly. Of all long-running rivalries "
        "in this league, none has produced more parity. They've met in two championship "
        "games — and split them. Evan won in 2012. Fadi answered in 2024, by 0.12 points. "
        "The closest final in league history. One trophy each. Completely unresolved."
    ),
    ("Brian Clark", "Kevin O'Boyle"): (
        "Thirty regular season meetings, fifteen wins each. Five playoff matchups, three "
        "of them won by O'Boyle. They have contested some of the most important games in league "
        "history — yet they have never met in a championship game. "
        "The rivalry that climbed higher every season but never quite reached the summit."
    ),
    ("Dominic", "Fadi"): (
        "Fadi leads the regular season 16-9 — a convincing edge built over two decades. "
        "But Dominic leads the playoff record 3-1. The pattern holds: Fadi can beat "
        "Dominic during the season, but not when everything is on the line."
    ),
    ("Evan", "Kevin Swanson"): (
        "Thirteen wins each. Three playoff meetings. A rivalry built on parity and "
        "longevity that has played out across the full arc of the league's history, "
        "without either manager ever fully separating from the other."
    ),
    ("Kevin Swanson", "Shawn"): (
        "Kevin Swanson leads the series 17-11 and has eliminated Shawn from the playoffs "
        "twice. A rivalry defined less by headline moments and more by a quiet, sustained "
        "dominance that Shawn has never been able to fully answer."
    ),
    ("Shawn", "Thomas"): (
        "Thirty-four meetings — the second-most in league history. Shawn leads 19-15, "
        "and their matchups have spanned the entire life of the league. No two active "
        "managers have played each other more. The rivalry that defines continuity."
    ),
    ("Kevin O'Boyle", "Shawn"): (
        "Shawn leads the series 18-10, but seven of their meetings have been decided "
        "by fewer than five points. No long-running rivalry in league history has produced "
        "more close games. The rivalry that always comes down to the wire."
    ),
    ("Brian Clark", "Kevin Swanson"): (
        "Three playoff meetings and a regular season series that has gone back and forth "
        "for over fifteen years. They have met when seasons were on the line more than "
        "almost any other pair of managers."
    ),
    ("Fadi", "Thomas"): (
        "Thirty-one meetings — third-most in league history. Fadi leads 18-13 in a "
        "rivalry that has never produced a championship meeting but has defined the "
        "middle tier of contenders for most of the league's existence."
    ),
    ("Brian Clark", "Shawn"): (
        "Brian Clark leads 19-11 in a rivalry where eight games have been decided by "
        "fewer than five points. The most close games between any two managers with a "
        "lopsided overall record. Shawn keeps it close. He just can't quite win."
    ),
    ("Dominic", "Steve Swanson"): (
        "Two of the league's most consistent playoff contenders — with one "
        "championship meeting between them. Dominic won that one too."
    ),
    ("Evan", "Shawn"): (
        "Fifteen wins to fourteen in twenty-nine regular-season meetings, through 2025. Two playoff "
        "appearances together. A rivalry built on mutual respect and near-identical records — one of the most "
        "balanced long-term matchups the league has ever produced."
    ),
}


# ── GENERATED SEASON COPY ──────────────────────────────────────────────────────
# Prose assembled from championship facts. Lifted out of pages/season_archive.py
# so the season page and the static build produce identical copy — and so the
# editorial voice stays in this file, where an editor would look for it.
#
# Every input is an explicit parameter. The originals read the previous season's
# champion from module scope, which quietly tied the copy to whichever page had
# imported it.

def season_title(
    season: int,
    *,
    margin: float,
    is_repeat: bool,
    prior_titles: int,
) -> str:
    """The headline for a season — 'The Repeat', 'No Contest', and friends."""
    if season == FOUNDING_SEASON:
        return "The Beginning"
    if is_repeat:
        return "The Repeat"
    if prior_titles == 0:
        # A first title is a breakthrough regardless of margin, unless it was a rout.
        return "The Coronation" if margin > 60 else "The Breakthrough"
    if margin < 3:
        return "Down to the Wire"
    if margin > 70:
        return "No Contest"
    if prior_titles >= 3:
        return "The Dynasty Continues"
    return f"The {season} Championship"


def season_narrative(
    *,
    champion_manager: str,
    champion_team: str,
    runner_up_manager: str,
    runner_up_team: str,
    champion_score: float,
    runner_up_score: float,
    is_first_title: bool,
    previous_champion_manager: str | None,
) -> str:
    """Two sentences on how a championship was won."""
    margin = champion_score - runner_up_score

    if is_first_title:
        opener = f"{champion_manager} had been working toward this moment."
    elif previous_champion_manager == champion_manager:
        opener = f"Back-to-back. {champion_manager} didn't let go of the trophy."
    else:
        opener = f"{champion_manager} knew what it took."

    if margin < 5:
        closer = (
            f"{champion_team} survived {runner_up_team} by just {margin:.2f} points — "
            f"the kind of margin that keeps you up at night if you're {runner_up_manager}."
        )
    elif margin > 60:
        closer = (
            f"It wasn't close. {champion_team} dismantled {runner_up_team} by "
            f"{margin:.2f} points in one of the most dominant championship "
            f"performances in league history."
        )
    else:
        closer = (
            f"{champion_team} handled {runner_up_team} in the final, "
            f"{champion_score:.2f}–{runner_up_score:.2f}. {runner_up_manager} came up just short."
        )

    return f"{opener} {closer}"


# ── TIMELINE TAXONOMY ──────────────────────────────────────────────────────────
# What kinds of moments the league records, and how each is labelled. Lifted out
# of pages/league_timeline.py so the page and the static build classify events
# identically. (icon, colour, display label)

TIMELINE_EVENT_META: dict[str, tuple[str, str, str]] = {
    "championship":   ("🏆", "#D4AF37", "Championship"),
    "dynasty":        ("👑", "#F5C518", "Dynasty"),
    "runner_up":      ("🥈", "#A7B0BC", "Runner-Up"),
    "steward_change": ("🔄", "#60A5FA", "Franchise Change"),
    "record":         ("⚡", "#F59E0B", "Record"),
    "milestone":      ("🏛️", "#34D399", "Milestone"),
    "heartbreak":     ("💔", "#F87171", "Heartbreak"),
    "breakthrough":   ("🎯", "#10B981", "Breakthrough"),
    "collapse":       ("📉", "#EF4444", "Collapse"),
    "rivalry":        ("⚔️", "#FB923C", "Rivalry"),
    "draft":          ("📋", "#818CF8", "Draft"),
    "keeper":         ("🔒", "#A78BFA", "Keeper"),
    "rule_change":    ("📜", "#9CA3AF", "Rule Change"),
    "alumni":         ("👤", "#6B7280", "Alumni"),
    "note":           ("📝", "#9CA3AF", "Note"),
}

TIMELINE_FILTER_GROUPS: dict[str, list[str]] = {
    "Championships":      ["championship", "dynasty", "runner_up"],
    "Franchise Changes":  ["steward_change", "milestone", "alumni"],
    "Records":            ["record"],
    "Moments":            ["heartbreak", "breakthrough", "collapse", "rivalry", "note"],
    "Draft & Keepers":    ["draft", "keeper", "rule_change"],
}

TIMELINE_ALL_TYPES: list[str] = [t for types in TIMELINE_FILTER_GROUPS.values() for t in types]

IMPORTANCE_LABELS: dict[str, str] = {"high": "MAJOR", "medium": "NOTABLE", "low": "MINOR"}

# Sort weight for laying out a season's events; unknown values sit with medium.
IMPORTANCE_ORDER: dict[str, int] = {"high": 0, "medium": 1, "low": 2}


def best_season_summary(entries: list[dict], record: str) -> str:
    """Copy for the best regular season in league history.

    `entries` is one dict per manager tied for the record:
    {"manager": str, "season": int, "won_title": bool}.

    Replaces a hardcoded sentence that named Clark and Fadi directly. The
    headline above it was always computed, so the moment a third manager
    matched the record — or the record itself was broken — the numbers would
    have updated while the prose kept describing the old pair.
    """
    if not entries:
        return ""

    if len(entries) == 1:
        return f"{entries[0]['manager']} — the most dominant regular season in league history."

    counts = {2: "two", 3: "three", 4: "four", 5: "five"}
    names = " & ".join(e["manager"] for e in entries)
    lead = (
        f"{names} — the only {counts.get(len(entries), len(entries))} managers "
        f"in league history to go {record}."
    )
    clauses = [
        f"{e['manager']} won the title in {e['season']}."
        if e["won_title"]
        else f"{e['manager']} went {record} in {e['season']} and still lost in the playoffs."
        for e in entries
    ]
    return " ".join([lead, *clauses])


def manager_plaque(
    *,
    championships: int,
    runner_ups: int,
    playoff_apps: int,
    seasons_played: int,
    championship_years: list[int],
    is_active: bool,
) -> str:
    """The Hall of Fame plaque paragraph for one manager.

    Lifted out of pages/manager_profiles.py so the plaque reads identically
    wherever it is rendered. Every input is explicit.
    """
    playoff_rate = playoff_apps / max(seasons_played, 1)

    if championships >= 4:
        lead = "One of the most decorated managers in league history"
    elif championships >= 2:
        lead = "A multi-championship winner and proven dynasty builder"
    elif championships == 1:
        lead = "A championship-caliber competitor who broke through when it mattered"
    elif playoff_apps >= 10:
        lead = "One of the league's most consistent playoff presences"
    elif playoff_apps >= 5:
        lead = "A perennial competitor and familiar name in the postseason"
    else:
        lead = "A competitor who left their mark on league history"

    if playoff_rate >= 0.65:
        consistency = f", with a {playoff_rate:.0%} career playoff rate across {seasons_played} seasons"
    elif seasons_played >= 15:
        consistency = f", competing across {seasons_played} seasons"
    else:
        consistency = f" in {seasons_played} seasons"

    years = sorted(championship_years)
    if championships > 0:
        if len(years) == 1:
            champ_sentence = f"Won the championship in {years[0]}."
        elif len(years) == 2:
            champ_sentence = f"Won championships in {years[0]} and {years[1]}."
        else:
            listed = ", ".join(str(y) for y in years[:-1]) + f", and {years[-1]}"
            champ_sentence = f"Won {championships} championships: {listed}."
    elif runner_ups >= 2:
        champ_sentence = (
            f"Reached the championship game {runner_ups} times without winning. "
            f"The trophy has been close."
        )
    elif runner_ups == 1:
        champ_sentence = "Reached the championship game but fell short. The title remains elusive."
    elif playoff_apps >= 8:
        champ_sentence = f"Despite {playoff_apps} playoff appearances, a championship has not come. Yet."
    else:
        champ_sentence = "Still hunting for that first title."

    status = "Currently active." if is_active else "Career concluded."
    return f"{lead}{consistency}. {champ_sentence} {status}"


# ── DRAFT CENTER COPY ─────────────────────────────────────────────────────────

_POSITION_NOUNS = {"QB": "quarterback", "RB": "running back", "WR": "receiver", "TE": "tight end"}


def player_obsession_story(
    *,
    drafts: int,
    managers: int,
    career_span: int,
    first_season: int,
    last_season: int,
    most_loyal: str | None,
    position: str,
) -> str:
    """Three sentences on a player the league could not stop drafting."""
    noun = _POSITION_NOUNS.get(position, "player")

    if career_span >= 18:
        opener = f"A {career_span}-year presence in this league — from {first_season} to {last_season}."
    elif career_span >= 12:
        opener = f"Appearing from {first_season} to {last_season}. {career_span} seasons of relevance."
    else:
        opener = f"A {career_span}-season run, from {first_season} to {last_season}."

    if drafts >= 16:
        volume = f"Drafted {drafts} times. Nobody could leave this {noun} on the board."
    elif drafts >= 12:
        volume = f"Drafted {drafts} times. The obsession was league-wide."
    else:
        volume = f"Drafted {drafts} times across the league."

    if managers >= 10:
        reach = f"Touched {managers} different rosters — nearly every manager in league history."
    elif managers >= 7:
        reach = f"{managers} different managers couldn't resist."
    else:
        reach = f"Owned by {managers} managers."

    loyal = f" {most_loyal} was the most devoted." if most_loyal else ""
    return f"{opener} {volume} {reach}{loyal}"


def draft_archetype(shares: dict, *, keeper_rate: float, championships: int) -> tuple[str, str, str]:
    """Classify a manager's first-round tendencies. Returns (label, colour, blurb)."""
    if not shares.get("total"):
        return "UNKNOWN", "#6B7280", "Not enough drafts to profile."

    rb, wr = shares.get("RB", 0.0), shares.get("WR", 0.0)
    qb, te = shares.get("QB", 0.0), shares.get("TE", 0.0)
    defense = shares.get("DEF", 0.0)

    if rb >= 0.65:
        return "HERO-RB PIONEER", "#22C55E", "The bell cow was the answer. Every single year."
    if rb >= 0.50:
        return "RB HOARDER", "#22C55E", "Staked the first round on running backs."
    if wr >= 0.55:
        return "RECEIVER KINGDOM", "#3B82F6", "Receivers win leagues. They built for it."
    if wr >= 0.40 and rb <= 0.20:
        return "ZERO-RB PIONEER", "#60A5FA", "Avoided RBs in round one long before it had a name."
    if qb >= 0.35:
        return "QB LOYALIST", "#EF4444", "Quarterbacks win leagues. They drafted accordingly."
    if qb >= 0.22:
        return "QUARTERBACK WHISPERER", "#F87171", "Always had a QB solution before everyone else."
    if te >= 0.22:
        return "TE ADDICT", "#F59E0B", "Saw the tight end premium before the market caught on."
    if te >= 0.13:
        return "TE FIRST BELIEVER", "#FCD34D", "Would reach for a tight end when the value was right."
    if keeper_rate >= 0.10 and championships >= 2:
        return "CHAMPIONSHIP BUILDER", "#D4AF37", "Built to keep. Kept to win. Won."
    if keeper_rate >= 0.09:
        return "KEEPER ARCHITECT", "#A78BFA", "Played the long game. Draft to keep, keep to win."
    if defense >= 0.15:
        return "OLD-SCHOOL DRAFTER", "#9CA3AF", "Defenses were part of the strategy. Old school."
    return "BALANCED ARCHITECT", "#A7B0BC", "No tells. Adapted to the board every single year."


# ── FRANCHISE STORY ───────────────────────────────────────────────────────────

def _join_years(years: list[int]) -> str:
    parts = [str(y) for y in years]
    if len(parts) <= 2:
        return " and ".join(parts)
    return ", ".join(parts[:-1]) + ", and " + parts[-1]


def franchise_story(
    *,
    established: int,
    first_manager: str,
    current_manager: str,
    stewards: list[dict],
    championship_seasons: list[int],
    total_seasons: int,
    total_championships: int,
) -> str:
    """The franchise's legacy paragraph, assembled steward by steward.

    `stewards` is chronological, each carrying manager, seasons, playoff_apps,
    championships, championship_years, wins and losses. Lifted out of
    pages/franchise_profiles.py; capped at six sentences as the original was.
    """
    parts: list[str] = []

    if len(stewards) == 1:
        only = stewards[0]
        wins, losses = only["wins"], only["losses"]
        playoffs, titles = only["playoff_apps"], only["championships"]

        if titles > 0:
            parts.append(
                f"Founded in {established}, this franchise has been steered by "
                f"{first_manager} from its very first season."
            )
            parts.append(
                f"In {total_seasons} seasons, {first_manager} has built an enduring legacy: "
                f"{titles} championship{'s' if titles > 1 else ''} "
                f"({_join_years(championship_seasons)}), {playoffs} playoff appearances, and a "
                f"presence that defines the standard in this league."
            )
        else:
            parts.append(
                f"Founded in {established}, this franchise has been managed by "
                f"{first_manager} throughout its entire existence."
            )
            if playoffs >= 4:
                parts.append(
                    f"{first_manager} has kept the franchise in playoff contention with "
                    f"{playoffs} postseason appearances across {total_seasons} seasons, "
                    f"compiling a {wins}-{losses} regular season record."
                )
            elif playoffs > 0:
                parts.append(
                    f"{first_manager} has compiled a {wins}-{losses} regular season record with "
                    f"{playoffs} playoff appearance{'s' if playoffs != 1 else ''}."
                )
            else:
                parts.append(
                    f"{first_manager} has compiled a {wins}-{losses} regular season record "
                    f"across {total_seasons} seasons."
                )
            parts.append("The franchise's first title remains the next chapter yet to be written.")

        return " ".join(parts[:6])

    parts.append(f"Founded in {established} under {first_manager}.")
    had_playoff_line = False
    titles_so_far = 0

    for index, steward in enumerate(stewards):
        manager = steward["manager"]
        seasons, playoffs = steward["seasons"], steward["playoff_apps"]
        titles, wins, losses = steward["championships"], steward["wins"], steward["losses"]
        years = steward["championship_years"]

        if manager == current_manager:
            if titles > 0:
                if titles_so_far == 0:
                    parts.append(
                        f"{manager} delivered the franchise's first "
                        f"championship{'s' if titles > 1 else ''} ({_join_years(years)}) "
                        f"and continues to lead today."
                    )
                else:
                    more = "another" if titles == 1 else f"{titles} more"
                    parts.append(
                        f"{manager} has added {more} title{'s' if titles > 1 else ''} "
                        f"({_join_years(years)}), continuing the tradition."
                    )
            elif total_championships == 0:
                parts.append(
                    f"Today the franchise continues under {manager}, "
                    f"still searching for its first title."
                )
            else:
                parts.append(f"Today the franchise continues under {manager}.")
            titles_so_far += titles
            continue

        if index == 0:
            # First steward — only notable tenures earn a sentence.
            if titles > 0:
                parts.append(
                    f"{manager} launched the franchise with immediate success, "
                    f"winning in {_join_years(years)}."
                )
                titles_so_far += titles
            elif playoffs >= 4 and seasons >= 5:
                parts.append(
                    f"The early years under {manager} built a competitive foundation with "
                    f"{playoffs} playoff appearances across {seasons} seasons."
                )
        else:
            if titles > 0:
                waited = min(years) - established
                finally_ = "finally " if waited >= 15 and titles_so_far == 0 else ""
                parts.append(
                    f"{manager} {finally_}delivered the "
                    f"championship{'s' if titles > 1 else ''} this franchise had been "
                    f"building toward, winning in {_join_years(years)}."
                )
                titles_so_far += titles
            elif playoffs >= 6 and not had_playoff_line:
                parts.append(
                    f"{manager} transformed the franchise into a perennial playoff contender, "
                    f"qualifying {playoffs} times across {seasons} seasons."
                )
                had_playoff_line = True
            elif playoffs >= 6:
                parts.append(
                    f"{manager} extended that run even further, reaching the postseason "
                    f"{playoffs} times in {seasons} seasons — yet the title remained out of reach."
                )
            elif playoffs >= 4 and not had_playoff_line:
                parts.append(
                    f"Under {manager}, the franchise reached the postseason {playoffs} times "
                    f"in {seasons} seasons, though a title remained elusive."
                )
                had_playoff_line = True
            elif playoffs >= 4:
                parts.append(
                    f"{manager} kept the franchise in contention with {playoffs} more "
                    f"playoff appearances across {seasons} seasons."
                )
            elif playoffs >= 2 and seasons >= 4:
                parts.append(
                    f"{manager} contributed {seasons} seasons and a {wins}-{losses} "
                    f"regular season record to the franchise's history."
                )
            elif seasons >= 5:
                parts.append(f"The {manager} era spanned {seasons} seasons of the franchise's evolution.")

    return " ".join(parts[:6])
