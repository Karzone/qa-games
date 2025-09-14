let seasons = [{ number: 1, week: 1 }];
let tournaments = [];
export function getSeason(req, res){ res.json(seasons[0]); }
export function newSeason(req, res){
  const last = seasons[0];
  const next = { number: last.number + 1, week: 1 };
  seasons.unshift(next);
  res.json(next);
}
export function setWeek(req,res){
  const { week } = req.body;
  seasons[0].week = Number(week) || 1;
  res.json(seasons[0]);
}
export function createTournament(req,res){
  const { name, game } = req.body;
  const t = { id: String(Date.now()), name, game, status: "upcoming", participants: [] };
  tournaments.push(t);
  res.json(t);
}
export function listTournaments(req,res){ res.json(tournaments); }
