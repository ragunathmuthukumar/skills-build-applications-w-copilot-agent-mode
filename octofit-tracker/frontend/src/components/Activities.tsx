import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => { if (active) setActivities(data.activities); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Unable to load activities'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  if (loading) return <CapabilityCard title="Activities" description="Track student activity minutes and points." loading />;
  if (error) return <CapabilityCard title="Activities" description="Track student activity minutes and points." error={error} />;
  if (!activities.length) return <CapabilityCard title="Activities" description="Track student activity minutes and points." empty="No activities recorded yet." />;
  return <CapabilityCard title="Activities" description="Track student activity minutes and points." items={activities.map((activity) => `${activity.type}: ${activity.minutes} minutes, ${activity.points} points`)} />;
}
