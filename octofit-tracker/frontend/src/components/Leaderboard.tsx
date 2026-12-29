import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Ranking = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<Ranking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: Ranking[] }>('/api/leaderboard')
      .then((data) => { if (active) setLeaderboard(data.leaderboard); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Unable to load leaderboard'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  if (loading) return <CapabilityCard title="Leaderboard" description="Compare team point totals." loading />;
  if (error) return <CapabilityCard title="Leaderboard" description="Compare team point totals." error={error} />;
  if (!leaderboard.length) return <CapabilityCard title="Leaderboard" description="Compare team point totals." empty="No leaderboard scores yet." />;
  return <CapabilityCard title="Leaderboard" description="Compare team point totals." items={leaderboard.map((entry) => `${entry.rank}. ${entry.teamName}: ${entry.totalPoints} points`)} />;
}
