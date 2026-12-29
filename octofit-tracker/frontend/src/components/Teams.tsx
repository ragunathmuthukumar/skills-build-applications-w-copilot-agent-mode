import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; mascot?: string; members: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => { if (active) setTeams(data.teams); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Unable to load teams'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  if (loading) return <CapabilityCard title="Teams" description="Manage teams and members." loading />;
  if (error) return <CapabilityCard title="Teams" description="Manage teams and members." error={error} />;
  if (!teams.length) return <CapabilityCard title="Teams" description="Manage teams and members." empty="No teams available." />;
  return <CapabilityCard title="Teams" description="Manage teams and members." items={teams.map((team) => `${team.name}${team.mascot ? ` - ${team.mascot}` : ''} (${team.members.length} members)`)} />;
}
