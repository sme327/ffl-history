/**
 * Typed access to the league history emitted by scripts/build_site_data.py.
 *
 * The Python pipeline stays the source of truth for every derivation — this
 * file only reads what it wrote. Run `npm run data` (or `npm run build`) to
 * regenerate build/data before building the site.
 *
 * Everything is bundled into the Worker at build time: the full archive is
 * ~0.3MB gzipped, far inside the size limit, and bundling means no runtime
 * fetch and no cold-start penalty on a page view.
 */

const files = import.meta.glob("../build/data/**/*.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

/** "../build/data/managers/shawn.json" -> "managers/shawn" */
function routeKey(path: string): string {
  return path.replace("../build/data/", "").replace(/\.json$/, "");
}

const byRoute = new Map<string, unknown>(
  Object.entries(files).map(([path, value]) => [routeKey(path), value]),
);

function read<T>(route: string): T {
  const value = byRoute.get(route);
  if (value === undefined) {
    throw new Error(
      `Missing build/data/${route}.json — run \`npm run data\` to regenerate it.`,
    );
  }
  return value as T;
}

function readMaybe<T>(route: string): T | null {
  return (byRoute.get(route) as T) ?? null;
}

// ── Types ─────────────────────────────────────────────────────────────────────
// Only the fields the site reads. The JSON carries more; these are the contract.

export type Site = {
  leagueName: string;
  subtitle: string;
  founded: number;
  currentSeason: number;
  managerColors: Record<string, string>;
  managerEmoji: Record<string, string>;
};

export type ManagerIndexEntry = {
  slug: string;
  name: string;
  displayName: string;
  firstSeason: number;
  lastSeason: number;
  championships: number;
  active: boolean;
};

export type ManagerSeason = {
  season: number;
  team_name: string;
  wins: number;
  losses: number;
  ties: number;
  points_for: number;
  rank: number | null;
  result: string;
  category: string;
  win_pct: number | null;
};

export type HeadToHead = {
  opp_manager: string;
  opp_emoji: string;
  opp_active: boolean;
  games: number;
  wins: number;
  losses: number;
  win_pct: number;
  pf: number;
  pa: number;
};

export type ManagerProfile = {
  slug: string;
  name: string;
  display_name: string;
  emoji: string;
  color: string;
  active: boolean;
  status_label: string;
  metrics: {
    championships: number;
    runner_ups: number;
    playoff_apps: number;
    seasons_played: number;
    playoff_rate: number;
    record: string;
    win_pct: number;
    finals_apps: number;
  };
  championship_years: number[];
  plaque: string;
  identity: string;
  seasons: ManagerSeason[];
  head_to_head: HeadToHead[];
  team_names: { team_name: string; years: string }[];
  draft: {
    style: string;
    style_color: string;
    keeper_rate: number;
    most_drafted: { player: string; count: number };
    most_kept: { player: string; count: number };
  } | null;
};

export type KeeperChain = {
  player_name: string;
  position: string;
  primary_manager: string;
  all_managers: string[];
  franchise_id: string;
  seasons: number[];
  streak_len: number;
  titles: number;
  playoffs: number;
  score: number;
  multi_manager: boolean;
};

export type KeeperDna = {
  manager: string;
  emoji: string;
  color: string;
  keeper_count: number;
  keeper_rate: number;
  favourite: { player: string; count: number };
  longest_streak: number;
  longest_streak_player: string;
  titles: number;
  dna: string;
  dna_blurb: string;
  position_counts: Record<string, number>;
};

export type KeeperHall = {
  lore: { player_name: string; position: string; times_kept: number; lore: string }[];
  by_season: { season: number; count: number }[];
  immortals: KeeperChain[];
  notable_chains: KeeperChain[];
  champions_kept: {
    player_name: string;
    position: string;
    title_count: number;
    seasons: number[];
    managers: string[];
  }[];
  manager_dna: KeeperDna[];
  most_kept: { player_name: string; position: string; count: number }[];
  keeper_seasons: number[];
  totals: { keepers: number; unique_players: number; chains: number; managers: number };
};

export type PlayerOwnership = {
  player_name: string;
  manager: string;
  franchise_id: string;
  position: string | null;
  draft_count: number;
  keeper_count: number;
  total_seasons: number;
  seasons: number[];
  first_season: number;
  last_season: number;
};

export type HomeView = {
  stats: {
    seasons: number;
    active_managers: number;
    unique_champions: number;
    total_games: number;
  };
  current_champion: {
    season: number;
    manager: string;
    team: string;
    emoji: string;
    score: number;
    runner_up_team: string;
    runner_up_score: number;
    titles_all_time: number;
  } | null;
  recent_champions: {
    season: number; manager: string; team: string; emoji: string;
    titles_to_date: number;
  }[];
  legends: { manager: string; titles: number; years: string; emoji: string }[];
  drought: { manager: string; playoff_apps: number; emoji: string } | null;
  storylines: {
    most_championships: { manager: string; titles: number; years: string } | null;
    best_season: { record: string; seasons: number[]; summary: string };
    top_scorer: { manager: string; points_for: number };
  };
};

export type ChampionsView = {
  totals: { seasons: number; titles_awarded: number; unique_managers: number };
  manager_leaders: {
    manager: string; emoji: string; championships: number; years: string;
    finals_apps: number; titles: number; runner_ups: number; win_pct: number;
  }[];
  dynasties: {
    manager: string; emoji: string; championships: number; years: string;
    era_desc: string; consecutive: boolean; titles: number; finals_apps: number;
  }[];
  chronological: {
    manager: string; emoji: string; championships: number; year_list: number[];
  }[];
  trivia: Record<string, any>;
  pain: Record<string, any>;
  finals: {
    season: number; emoji: string;
    champion_manager: string; champion_team: string; champion_score: number;
    runner_up_manager: string; runner_up_team: string; runner_up_score: number;
    margin: number;
  }[];
};

export type LeagueHistory = {
  eras: {
    name: string; short: string; years: string; color: string; icon: string;
    headline: string; body: string; titles_awarded: number;
    unique_champions: number; avg_score: number;
    champions: { season: number; manager: string; emoji: string }[];
  }[];
  era_bands: { start: number; end: number; label: string; color: string; fill: string }[];
  scoring: {
    by_season: { season: number; avg: number; high: number; low: number }[];
    champion_points: { season: number; points_for: number }[];
    peak: { season: number; avg: number };
    lean: { season: number; avg: number };
    rise: number;
  };
  balance: {
    unique_champions: number; total_seasons: number; diversity_rate: number;
    playoff_managers_ever: number;
    most_consistent: { manager: string; appearances: number; emoji: string } | null;
    title_counts: { manager: string; titles: number }[];
    top1_pct: number; top3_pct: number;
  };
  records: Record<string, any>;
  allTimeManagers: {
    canonical_name: string; display_name: string; seasons: number;
    rs_wins: number; rs_losses: number; rs_pf: number; rs_pa: number;
    pl_wins: number; pl_losses: number; playoff_apps: number;
    finals_apps: number; championships: number;
    best_finish: number | null; worst_finish: number | null;
  }[];
};

export type DraftCenter = {
  legends: {
    player_name: string; position: string; total_drafts: number;
    unique_managers: number; career_span: number; first_season: number;
    last_season: number; most_loyal: string | null; story: string;
    drafters: { manager: string; count: number; emoji: string; color: string }[];
  }[];
  manager_dna: {
    manager: string; emoji: string; color: string; counts: Record<string, number>;
    total: number; keeper_rate: number; championships: number; playoff_rate: number;
    archetype: string; archetype_color: string; archetype_blurb: string;
    top_position: string; top_position_pct: number; best_round_one_find: string;
  }[];
  round_one: {
    most_taken: { player_name: string; position: string; count: number }[];
    first_overall: { player_name: string; count: number }[];
  };
  totals: { picks: number; real_drafts: number; keepers: number; unique_players: number };
};

export type FranchiseIndexEntry = {
  id: string; currentManager: string; established: number; championships: number;
};

export type FranchiseProfile = {
  franchise_id: string; established: number;
  first_manager: string; current_manager: string; story: string;
  seasons: number[];
  totals: {
    seasons: number; championships: number; runner_ups: number;
    playoff_apps: number; finals_apps: number; third_places: number;
    longest_playoff_streak: number; winning_seasons: number;
  };
  championship_seasons: number[];
  stewards: {
    manager: string; emoji: string; color: string;
    start_season: number; end_season: number; seasons: number;
    wins: number; losses: number; playoff_apps: number;
    championships: number; championship_years: number[];
  }[];
  best_steward: string | null;
  season_records: {
    season: number; manager: string; team_name: string;
    wins: number; losses: number; points_for: number;
  }[];
  rivals: {
    opponent: string; emoji: string; games: number; wins: number; losses: number;
    playoff_games: number; playoff_wins: number;
  }[];
  legends: { player_name: string; position: string; draft_count: number; keeper_count: number; seasons: number[] }[];
  peaks: {
    best_record: { season: number; manager: string; wins: number; losses: number } | null;
    most_points: { season: number; manager: string; points_for: number } | null;
    best_week: { season: number; manager: string; week: number; points: number } | null;
  };
  runner_up_seasons: number[];
  playoff_seasons: number[];
  third_place_seasons: number[];
};

export type RivalrySummary = {
  mgr_a: string; mgr_b: string; slug: string;
  rs_games: number; rs_a_wins: number; rs_b_wins: number;
  pl_games: number; close_games: number; rivalry_score: number;
  first_meeting: number; last_meeting: number;
};

export type RivalriesView = {
  managers: string[];
  finals: {
    season: number; winner_manager: string; loser_manager: string; margin: number;
  }[];
  title_records: { manager: string; emoji: string; wins: number; losses: number; apps: number }[];
  eliminations: {
    pairs: { winner: string; loser: string; eliminations: number }[];
    by_executioner: { manager: string; total: number; emoji: string }[];
    by_victim: { manager: string; total: number; emoji: string }[];
  };
  hall_of_pain: {
    worst_matchups: { loser: string; winner: string; losses: number }[];
    finals_losses: { manager: string; losses: number; emoji: string }[];
    closest_final: { season: number; winner_manager: string; loser_manager: string; margin: number };
  };
  totals: { pairs: number; managers: number; finals: number; playoff_eliminations: number };
};

export type SeasonIndexEntry = { season: number; title: string | null; champion: string | null };

export type SeasonDetail = {
  season: number;
  title: string | null;
  hook: string | null;
  narrative: string | null;
  nfl_context: string[];
  nfl_league_links: { player: string; managers: { manager: string; kept: boolean; emoji: string }[] }[];
  champion: {
    manager: string; team: string; emoji: string; score: number; margin: number;
    runner_up_manager: string; runner_up_team: string; runner_up_score: number;
  } | null;
  standings: {
    result: string; team: string; manager: string; emoji: string;
    wins: number; losses: number; ties: number; points_for: number; rs_rank: number;
  }[];
  bracket: {
    rounds: {
      type: string; label: string;
      games: {
        seed_1: number | null; team_1: string; score_1: number;
        seed_2: number | null; team_2: string; score_2: number; winner: string;
      }[];
    }[];
    third_place: unknown | null;
  };
  top_scorers: { rank: number; team: string; manager: string; emoji: string; points_for: number }[];
};

export type TimelineEvent = {
  season: number; event_type: string; icon: string; color: string; label: string;
  importance: string; importance_label: string;
  title: string; description: string;
  manager: string; manager_emoji: string; franchise_id: string;
  is_editorial: boolean; era: { name: string; color: string };
  show_on_league_timeline: boolean;
};

export type Timeline = {
  events: TimelineEvent[];
  stats: {
    total_events: number; total_seasons: number;
    computed_events: number; editorial_events: number;
  };
  bySeason: {
    season: number; era: { name: string; color: string };
    count_label: string; high: TimelineEvent[]; other: TimelineEvent[];
  }[];
};

export type ProgramCard = {
  team_a: string;
  team_b: string;
  manager_a: string;
  manager_b: string;
  division_a: string;
  division_b: string;
  in_division: boolean;
  facts: {
    games: number;
    form_line: string | null;
    first_season: number | null;
    record: Record<string, number>; // keyed by manager name, plus "ties"
    record_rs: Record<string, number>;
    record_po: Record<string, number>;
    playoff_meetings: number;
    finals: { season: number; winner: string }[];
    streak: { manager: string; length: number } | null;
    closest: { margin: number; season: number; week: number; winner: string } | null;
    biggest: { margin: number; season: number; week: number; winner: string } | null;
  };
  storylines: string[];
};

export type ProgramCopy = {
  theme?: string; // editorial issue title (e.g. "Rivalry Week") — only when the week earns one
  cold_open: string[];
  kicker?: string;
  notes?: Record<string, string | string[]>; // keyed "MgrA|MgrB", names sorted; playoff games take two
  milestone?: string | { value: string; label: string; text: string };
  history_lines?: { year: number; text: string; pts: string; tag: string }[];
};

// ── Playoff weeks (scripts/build_playoff_program.py; docs/PROGRAM.md → Playoff weeks) ──

export type PlayoffTape = {
  wins: number; losses: number; ties: number;
  points_for: number; points_against: number; pf_rank: number; teams: number; average: number;
  high: { week: number; score: number; opponent: string };
  low: { week: number; score: number; opponent: string };
  last3: { week: number; opponent: string; result: "W" | "L" | "T"; score: number; opp_score: number }[];
};

export type PlayoffResume = {
  seasons_managed: number;
  first_season: number | null;
  appearances: number;
  first_appearance: number | null;
  last_appearance: number | null;
  record: { wins: number; losses: number };
  round_record: { round: string; wins: number; losses: number } | null;
  titles: number[];
  finals_lost: { season: number; to: string }[];
  last_title: number | null;
  seasons_since_title: number | null;
  best_game: { season: number; round: string; score: number; opponent: string } | null;
  heartbreak: { season: number; round: string; margin: number; score: number; opp_score: number; opponent: string } | null;
};

export type PlayoffCarrier = { name: string; position: string; nfl_team: string; points: number; starts: number; photo: string | null };

export type PlayoffTeam = {
  team: string; manager: string; seed: number;
  tape: PlayoffTape; resume: PlayoffResume; carriers: PlayoffCarrier[];
};

export type PlayoffGameRef = {
  season: number; round: string; winner: string; loser: string; margin: number;
  seed_w: number; seed_l: number; score_w: number; score_l: number;
};

export type PlayoffSpread = {
  round: string;
  label: string;
  a: PlayoffTeam;
  b: PlayoffTeam;
  series: ProgramCard["facts"] & { record_po: Record<string, number> };
  playoff_meetings: { season: number; round: string; winner: string; score_w: number; score_l: number; seed_w: number; seed_l: number }[];
  this_season: { week: number; winner: string; score_w: number; score_l: number }[];
  seeds: {
    pair: { higher: number; lower: number; games: number; higher_wins: number; lower_wins: number; last: { season: number; winner: string; seed: number }[] };
    round: { games: number; higher_wins: number };
  };
};

export type PlayoffBracketRound = {
  round: string;
  label: string;
  week?: number | null;
  games: { seed_a: number; team_a: string; manager_a: string; seed_b: number; team_b: string; manager_b: string; score_a: number | null; score_b: number | null; winner: string | null }[];
};

export type PlayoffSide = { season: number; round: string; manager: string; score: number; opponent: string; opp_score: number };

export type ProgramIssue = {
  slug: string;
  season: number;
  week: number;
  kind?: "playoff";
  test?: boolean;
  round?: string;
  round_label?: string;
  games?: PlayoffSpread[];
  byes?: PlayoffTeam[];
  consolation?: { team_a: string; manager_a: string; team_b: string; manager_b: string; label: string; record: Record<string, number>; games: number }[];
  bracket?: PlayoffBracketRound[];
  field?: { seed: number; team: string; manager: string; titles: number[]; finals_lost: { season: number; to: string }[]; last_title: number | null; seasons_since_title: number | null; seasons_managed: number; appearances: number; record: { wins: number; losses: number } }[];
  champion_seeds?: {
    titles_by_seed: Record<string, number>;
    seasons: number;
    lowest_champion: { season: number; seed: number; manager: string } | null;
    bye_era: { first: number | null; seasons: number; champions: { season: number; seed: number; manager: string }[] };
  };
  archive?: {
    highest: PlayoffSide; lowest: PlayoffSide;
    closest: PlayoffGameRef; blowout: PlayoffGameRef; upset: PlayoffGameRef | null;
    closest_final: PlayoffGameRef | null; highest_final: PlayoffGameRef | null;
  };
  cards: ProgramCard[];
  week_in_history: {
    best: { season: number; manager: string | null; team: string; score: number }[];
    worst: { season: number; manager: string | null; team: string; score: number } | null;
    best_losing: { season: number; manager: string | null; team: string; score: number } | null;
  };
  career: Record<string, { wins: number; points: number }>;
  milestone_watch: string[];
  copy?: ProgramCopy;
};

export type ProgramIndexEntry = { slug: string; season: number; week: number };

// ── The Recap (the Program's Tuesday tab) — scripts/build_recap.py ───────────
// Every key below is a canonical manager name, like the rest of the museum.

export type RecapPlayer = {
  team: string;
  name: string;
  position: string;
  points: number;
  projected: number | null;
  shortfall?: number;
  id?: string; // Yahoo player id
  nfl_team?: string;
  opponent?: string; // "@ LAR" / "vs BUF"
  photo?: string | null; // site path: public/players (headshot) or public/nfl (defense logo)
};
export type RecapSwap = { bench: string; bench_points: number; starter: string | null; starter_points: number; slot: string; gain: number };
export type RecapSeriesNote =
  | { kind: "first_meeting" }
  | { kind: "snapped"; team: string; length: number }
  | { kind: "streak"; team: string; length: number }
  | { kind: "took_lead" | "evened"; team: string }
  | { kind: "first_win"; team: string; games: number }
  | { kind: "first_win_since"; team: string; season: number; week: number; games_between: number };

export type RecapTeam = {
  key: string;
  actual: number;
  projected: number | null;
  vs_projection: number | null;
  optimal: number;
  efficiency: number | null;
  left_on_bench: number;
  best_swap: RecapSwap | null;
  all_play: { wins: number; losses: number; ties: number };
  score_rank: number;
  opponent: string;
  result: "win" | "loss" | "tie";
  margin: number;
};

export type RecapGame = {
  a: string;
  b: string;
  winner: string | null;
  loser: string | null;
  margin: number;
  coulda_won: { team: string; optimal: number; needed: number } | null;
  swap_flip: ({ team: string } & RecapSwap) | null;
  series: {
    before: Record<string, number>;
    after: Record<string, number>;
    games_after: number;
    notes: RecapSeriesNote[];
  };
};

export type RecapRecord =
  | { kind: "high_all_time" | "low_all_time" | "blowout_all_time"; team: string; value: number; rank: number; of: number }
  | { kind: "high_week" | "low_week"; team: string; value: number; week: number; rank: number; of: number }
  | { kind: "career_high" | "career_low"; team: string; value: number; previous: number };

/** Hand-approved copy (data/program/2026-week-NN-recap-copy.json). Same
 * contract as ProgramCopy; notes keyed "MgrA|MgrB" sorted; awards holds
 * player-card notes only ("QB_of_week", "RB_bench", ...) — League Award cards
 * never take a note. */
export type RecapCopy = {
  theme?: string;
  cold_open?: string[];
  kicker?: string;
  notes?: Record<string, string | string[]>; // playoff games take two
  awards?: Record<string, string>;
};

export type RecapPlayoff = {
  games: {
    a: string; b: string; round: string; label: string; winner: string; loser: string;
    seed_w: number; seed_l: number; upset: boolean; next: string | null;
    winner_round_record: { round: string; wins: number; losses: number };
    loser_round_record: { round: string; wins: number; losses: number };
    winner_playoff_record: { wins: number; losses: number };
    loser_playoff_record: { wins: number; losses: number };
    title?: { titles: number[]; previous_title: number | null; seasons_managed: number; loser_finals_lost: number };
  }[];
  consolation: { a: string; b: string; score_a: number; score_b: number; winner: string | null; label: string }[];
  bracket: PlayoffBracketRound[];
  records: (
    | { kind: "playoff_high" | "playoff_low"; team: string; value: number; rank: number; of: number }
    | { kind: "playoff_margin"; team: string; loser: string; value: number; closest_rank: number; biggest_rank: number; of: number }
  )[];
};

export type Recap = {
  slug: string;
  season: number;
  week: number;
  managers: Record<string, { name: string; team: string; division: string }>;
  teams: Record<string, RecapTeam>;
  games: RecapGame[];
  awards: Record<string, { team?: string; winner?: string; loser?: string; value: number }[]>;
  players_of_week: Record<string, RecapPlayer[]>;
  bench_best: Record<string, RecapPlayer[]>;
  dud: RecapPlayer[];
  standings: { manager: string; division: string; wins: number; losses: number; ties: number; points_for: number }[];
  records: RecapRecord[];
  copy?: RecapCopy;
  kind?: "playoff";
  test?: boolean;
  round?: string;
  round_label?: string;
  playoff?: RecapPlayoff;
};

// ── Accessors ─────────────────────────────────────────────────────────────────

export const site = read<Site>("site");
export const home = read<HomeView>("home");
export const keeperHall = read<KeeperHall>("keepers");
export const managerIndex = read<ManagerIndexEntry[]>("managers/index");
export const playerOwnership = read<PlayerOwnership[]>("player-ownership");
export const championsView = read<ChampionsView>("champions-view");
export const seasonIndex = read<SeasonIndexEntry[]>("seasons/index");
export const timeline = read<Timeline>("timeline");
export const leagueHistory = read<LeagueHistory>("league-history");
export const draftCenter = read<DraftCenter>("draft-center");
export const draftExtras = read<{
  positionTrends: Record<string, number>[];
  records: Record<string, any>;
}>("draft");
export const franchiseIndex = read<FranchiseIndexEntry[]>("franchises/index");
export const rivalriesView = read<RivalriesView>("rivalries-view");
export const rivalryIndex = read<RivalrySummary[]>("rivalries/index");
export const franchiseRivalries = read<
  { fid_a: string; fid_b: string; games: number; a_wins: number; b_wins: number; a_pct: number }[]
>("franchise-rivalries");

// The Program is emitted by scripts/build_program.py --site (chained into
// `npm run data`); readMaybe so a build with no issues yet still compiles.
export const programIndex = readMaybe<ProgramIndexEntry[]>("program/index") ?? [];

/** Career wins and losses per manager as the Program counts them (regular season plus
 * championship-bracket playoffs, 2026 included). Emitted by build_program.py --site. */
export const careerRecords = readMaybe<Record<string, { wins: number; losses: number }>>("program/career") ?? {};

export function programIssue(slug: string): ProgramIssue | null {
  return readMaybe<ProgramIssue>(`program/${slug}`);
}

// Emitted by scripts/build_recap.py --site, after build_program.py --site.
export const recapIndex = readMaybe<ProgramIndexEntry[]>("program/recaps") ?? [];

export function programRecap(slug: string): Recap | null {
  return readMaybe<Recap>(`program/${slug}-recap`);
}

export function franchiseProfile(id: string): FranchiseProfile | null {
  return readMaybe<FranchiseProfile>(`franchises/${id}`);
}

export function seasonDetail(year: string | number): SeasonDetail | null {
  return readMaybe<SeasonDetail>(`seasons/${year}`);
}

export function managerProfile(slug: string): ManagerProfile | null {
  return readMaybe<ManagerProfile>(`managers/${slug}`);
}

/** Mirrors slugify() in scripts/build_site_data.py — the two must agree. */
export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

// ── Museum icon paths ───────────────────────────────────────────────────────
// event_type/era.short are stable taxonomy keys from utils/narratives.py;
// these map them to the corresponding asset in public/museum/.

export function eventIconPath(eventType: string): string {
  return `/museum/icons/events/${eventType.replace(/_/g, "-")}.svg`;
}

export function managerIconPath(manager: string): string {
  return `/museum/medallions/managers/manager-${slugify(manager)}.svg`;
}

// The full medallion's three concentric rings turn to mush below ~20px; the
// -sm variant (accent-filled disc, simplified sigil) is drawn for table
// cells, bylines, and list rows. Use the full medallion at 1.4rem and up.
export function managerIconSmPath(manager: string): string {
  return `/museum/medallions/managers/manager-${slugify(manager)}-sm.svg`;
}

export function franchiseBadgePath(franchiseId: string): string {
  return `/museum/badges/franchise-${franchiseId.toLowerCase()}.svg`;
}

const ERA_ICON_SLUGS: Record<string, string> = {
  Founding: "founding",
  Workhorse: "workhorse",
  Keeper: "keeper-revolution",
  Modern: "modern",
};
export function eraIconPath(eraShort: string): string | null {
  const slug = ERA_ICON_SLUGS[eraShort];
  return slug ? `/museum/medallions/eras/${slug}.svg` : null;
}

const slugToManager = new Map(managerIndex.map((m) => [m.slug, m.name]));
export function managerFromSlug(slug: string): string | null {
  return slugToManager.get(slug) ?? null;
}

// ── Keeper views, the entry points Keeper Hall was missing ────────────────────

export function keeperChainsFor(manager: string): KeeperChain[] {
  return keeperHall.immortals.filter((chain) =>
    chain.all_managers.includes(manager),
  );
}

export function keeperDnaFor(manager: string): KeeperDna | null {
  return keeperHall.manager_dna.find((d) => d.manager === manager) ?? null;
}

export type PlayerHistory = {
  playerName: string;
  position: string | null;
  owners: PlayerOwnership[];
  totalDrafts: number;
  totalKeepers: number;
  totalSeasons: number;
  firstSeason: number;
  lastSeason: number;
  chains: KeeperChain[];
};

const ownershipByPlayer = new Map<string, PlayerOwnership[]>();
for (const row of playerOwnership) {
  const rows = ownershipByPlayer.get(row.player_name) ?? [];
  rows.push(row);
  ownershipByPlayer.set(row.player_name, rows);
}

export const playerIndex = [...ownershipByPlayer.keys()]
  .map((name) => ({ name, slug: slugify(name) }))
  .sort((a, b) => a.name.localeCompare(b.name));

const slugToPlayer = new Map(playerIndex.map((p) => [p.slug, p.name]));

export function playerHistory(slug: string): PlayerHistory | null {
  const name = slugToPlayer.get(slug);
  if (!name) return null;

  const owners = [...(ownershipByPlayer.get(name) ?? [])].sort(
    (a, b) =>
      b.total_seasons - a.total_seasons || a.manager.localeCompare(b.manager),
  );
  if (owners.length === 0) return null;

  return {
    playerName: name,
    position: owners.find((o) => o.position)?.position ?? null,
    owners,
    totalDrafts: owners.reduce((sum, o) => sum + o.draft_count, 0),
    totalKeepers: owners.reduce((sum, o) => sum + o.keeper_count, 0),
    totalSeasons: owners.reduce((sum, o) => sum + o.total_seasons, 0),
    firstSeason: Math.min(...owners.map((o) => o.first_season)),
    lastSeason: Math.max(...owners.map((o) => o.last_season)),
    chains: keeperHall.immortals.filter((c) => c.player_name === name),
  };
}

// ── Head-to-head pages (/rivalries/[slug]) ───────────────────────────────────
// Emitted by scripts/build_site_data.py for every pair that has ever met.

export type RivalryDetail = {
  summary: RivalrySummary & {
    rs_a_pct: number; balance: number; recent_games: number;
    pl_a_wins: number; pl_b_wins: number;
    final_games: number; final_a_wins: number; final_b_wins: number;
    a_biggest_win: number; b_biggest_win: number; closest_game: number | null;
  };
  detail: {
    rs: { rows: { season: number; week: number; winner: string; a_score: number; b_score: number; margin: number }[] };
    playoffs: { rows: { season: number; game_type: string; winner_mgr: string; a_score: number; b_score: number; margin: number }[] };
  };
};

export function rivalryDetail(slug: string): RivalryDetail | null {
  return readMaybe<RivalryDetail>(`rivalries/${slug}`);
}

/** Mirrors pair_slug() in scripts/build_site_data.py. */
export function pairSlug(a: string, b: string): string {
  return [slugify(a), slugify(b)].sort().join("-vs-");
}

const rivalrySlugs = new Set(rivalryIndex.map((r) => r.slug));

/** The head-to-head page for two managers, or null if they have never met. */
export function pairHref(a: string, b: string): string | null {
  const slug = pairSlug(a, b);
  return rivalrySlugs.has(slug) ? `/rivalries/${slug}` : null;
}
