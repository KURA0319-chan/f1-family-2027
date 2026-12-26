// Official 2027 F1 Grid: 11 Teams & 22 Drivers (English names, official 2027 race numbers)
export const DEFAULT_TEAMS_2027 = [
  { id: 'mercedes', name: 'Mercedes', zhName: 'Mercedes', color: '#27F4D2' },
  { id: 'mclaren', name: 'McLaren', zhName: 'McLaren', color: '#FF8000' },
  { id: 'ferrari', name: 'Ferrari', zhName: 'Ferrari', color: '#E80020' },
  { id: 'red_bull', name: 'Red Bull Racing', zhName: 'Red Bull Racing', color: '#3671C6' },
  { id: 'aston_martin', name: 'Aston Martin', zhName: 'Aston Martin', color: '#229971' },
  { id: 'williams', name: 'Williams', zhName: 'Williams', color: '#64C4FF' },
  { id: 'alpine', name: 'Alpine', zhName: 'Alpine', color: '#FF87BC' },
  { id: 'haas', name: 'Haas', zhName: 'Haas', color: '#B6BABD' },
  { id: 'rb', name: 'Racing Bulls', zhName: 'Racing Bulls', color: '#6692FF' },
  { id: 'audi', name: 'Audi', zhName: 'Audi', color: '#F50537' },
  { id: 'cadillac', name: 'Cadillac', zhName: 'Cadillac', color: '#1F2937' }
];

export const DEFAULT_DRIVERS_2027 = [
  { id: 'ANT', code: 'ANT', number: 12, name: 'Kimi Antonelli', teamId: 'mercedes', tier: 1 },
  { id: 'RUS', code: 'RUS', number: 63, name: 'George Russell', teamId: 'mercedes', tier: 1 },

  { id: 'NOR', code: 'NOR', number: 4, name: 'Lando Norris', teamId: 'mclaren', tier: 1 },
  { id: 'PIA', code: 'PIA', number: 81, name: 'Oscar Piastri', teamId: 'mclaren', tier: 1 },

  { id: 'LEC', code: 'LEC', number: 16, name: 'Charles Leclerc', teamId: 'ferrari', tier: 1 },
  { id: 'HAM', code: 'HAM', number: 44, name: 'Lewis Hamilton', teamId: 'ferrari', tier: 1 },

  { id: 'VER', code: 'VER', number: 3, name: 'Max Verstappen', teamId: 'red_bull', tier: 1 },
  { id: 'HAD', code: 'HAD', number: 6, name: 'Isack Hadjar', teamId: 'red_bull', tier: 2 },

  { id: 'ALO', code: 'ALO', number: 14, name: 'Fernando Alonso', teamId: 'aston_martin', tier: 2 },
  { id: 'STR', code: 'STR', number: 18, name: 'Lance Stroll', teamId: 'aston_martin', tier: 3 },

  { id: 'SAI', code: 'SAI', number: 55, name: 'Carlos Sainz', teamId: 'williams', tier: 2 },
  { id: 'ALB', code: 'ALB', number: 23, name: 'Alexander Albon', teamId: 'williams', tier: 2 },

  { id: 'GAS', code: 'GAS', number: 10, name: 'Pierre Gasly', teamId: 'alpine', tier: 2 },
  { id: 'COL', code: 'COL', number: 43, name: 'Franco Colapinto', teamId: 'alpine', tier: 3 },

  { id: 'BEA', code: 'BEA', number: 87, name: 'Oliver Bearman', teamId: 'haas', tier: 2 },
  { id: 'CAM', code: 'CAM', number: 50, name: 'Rafael Câmara', teamId: 'haas', tier: 3 },

  { id: 'LAW', code: 'LAW', number: 30, name: 'Liam Lawson', teamId: 'rb', tier: 2 },
  { id: 'LIN', code: 'LIN', number: 41, name: 'Arvid Lindblad', teamId: 'rb', tier: 3 },

  { id: 'HUL', code: 'HUL', number: 27, name: 'Nico Hülkenberg', teamId: 'audi', tier: 2 },
  { id: 'BOR', code: 'BOR', number: 5, name: 'Gabriel Bortoleto', teamId: 'audi', tier: 3 },

  { id: 'PER', code: 'PER', number: 11, name: 'Sergio Pérez', teamId: 'cadillac', tier: 3 },
  { id: 'BOT', code: 'BOT', number: 77, name: 'Valtteri Bottas', teamId: 'cadillac', tier: 3 }
];

export function getDriverLabel(driverId, drivers = DEFAULT_DRIVERS_2027) {
  if (!driverId) return 'Not Selected';
  const d = drivers.find((item) => item.id === driverId || item.code === driverId);
  return d ? `${d.code} ${d.name}` : driverId;
}

export function getTeamLabel(teamId, teams = DEFAULT_TEAMS_2027) {
  if (!teamId) return 'Not Selected';
  const t = teams.find((item) => item.id === teamId);
  return t ? t.name : teamId;
}
