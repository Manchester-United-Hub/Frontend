import { env } from '@shared/utils';

const BASE_URL = env['API_BASE_URL'] || '';

const FETCH_TIMEOUT_MICROSECOND = 5000;

const API_PATH = {
  newsList() {
    return '/api/news';
  },
  recentNews() {
    return '/api/news/recent';
  },
  teamStatistics() {
    return '/api/team/statistics';
  },
  team(teamId: number | string) {
    return `/api/teams/${teamId}`;
  },
  playerList() {
    return '/api/players';
  },
  playerDetail(playerId: number | string) {
    return `/api/players/${playerId}`;
  },
  playerStatistics(playerId: number | string) {
    return `/api/player-details/${playerId}`;
  },
  matchSchedule() {
    return '/api/matches';
  },
  matchScheduleDetail(matchId: number | string) {
    return `/api/matches/${matchId}`;
  },
  pastMatchDetail(matchId: number | string) {
    return `/api/matches/${matchId}/detail`;
  },
  liveMatchLineup(matchId: number | string) {
    return `/api/matches/${matchId}/lineups`;
  },
  liveMatchStream() {
    return '/api/matches/live/events/stream';
  },
  matchEventsStream(matchId: number | string) {
    return `/api/matches/${matchId}/events/stream`;
  },
  plRank() {
    return '/api/rank/premier-league';
  },
  plRankDetail(detail: 'topscorers' | 'topassists') {
    return `/api/rank/premier-league/${detail}`;
  },
  currentSeason() {
    return `/api/seasons/current`;
  },
  coach(teamId: number | string) {
    return `/api/coaches/${teamId}`;
  },
  highlightList() {
    return '/api/highlights';
  },
};

const BFF_PATH = {
  matchSchedule() {
    return '/bff/v1/match/schedule';
  },
  liveMatchLineup(matchId: number | string) {
    return `/bff/v1/match/${matchId}/lineups`;
  },
  pastMatchLineup(matchId: number | string) {
    return `/bff/v1/match/${matchId}/detail`;
  },
  liveMatchStream() {
    return '/bff/v1/match/live/stream';
  },
  newsList() {
    return '/bff/v1/news';
  },
  playerList() {
    return '/bff/v1/player';
  },
  playerProfile(playerId: number | string) {
    return `/bff/v1/player/${playerId}`;
  },
  playerStatistics(playerId: number | string) {
    return `/bff/v1/player-details/${playerId}`;
  },
  teamInfo(teamId: string | number) {
    return `/bff/v1/team/${teamId}`;
  },
  teamStatistics() {
    return '/bff/v1/team/statistics';
  },
  premierLeagueRank() {
    return `/bff/v1/rank/pl`;
  },
  currentSeason() {
    return `/bff/v1/season`;
  },
  landingMatches() {
    return '/bff/v1/match/landing';
  },
  highlightList() {
    return '/bff/v1/highlight';
  },
};

export { BASE_URL, FETCH_TIMEOUT_MICROSECOND, API_PATH, BFF_PATH };
