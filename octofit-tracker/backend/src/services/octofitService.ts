import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && mongoose.isValidObjectId(value);
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(_input: unknown) {
  const input = _input as { userId?: unknown; teamId?: unknown; type?: unknown; minutes?: unknown };
  if (!isObjectId(input?.userId) || !isObjectId(input?.teamId)) {
    throw httpError(400, 'A valid userId and teamId are required');
  }
  if (typeof input.type !== 'string' || !input.type.trim() ||
      typeof input.minutes !== 'number' || !Number.isFinite(input.minutes) || input.minutes < 1) {
    throw httpError(400, 'A valid activity type and positive minutes value are required');
  }
  const [user, team] = await Promise.all([
    User.findById(input.userId).lean(),
    Team.findById(input.teamId).lean(),
  ]);
  if (!user || !team) throw httpError(404, 'User or team not found');

  const activity = await Activity.create({
    user: input.userId,
    team: input.teamId,
    type: input.type.trim(),
    minutes: input.minutes,
    points: input.minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(_input: unknown) {
  const input = _input as { name?: unknown; mascot?: unknown; members?: unknown };
  if (typeof input?.name !== 'string' || !input.name.trim()) {
    throw httpError(400, 'Team name is required');
  }
  if (typeof input.mascot !== 'string' || !input.mascot.trim()) {
    throw httpError(400, 'Team mascot is required');
  }
  const members = Array.isArray(input.members) ? input.members : [];
  for (const memberId of members) {
    if (!isObjectId(memberId)) throw httpError(400, 'Team members must contain valid user IDs');
  }
  const existingMembers = members.length ? await User.find({ _id: { $in: members } }).select('_id').lean() : [];
  if (existingMembers.length !== members.length) throw httpError(400, 'One or more team members do not exist');

  const team = await Team.create({
    name: input.name.trim(),
    mascot: typeof input.mascot === 'string' ? input.mascot.trim() : '',
    members,
  });
  return team.toObject();
}

export async function getLeaderboard() {
  const activities = await Activity.find().populate('team', 'name').lean();
  const totals = new Map<string, { teamName: string; totalPoints: number }>();
  for (const activity of activities) {
    const team = activity.team as unknown as { _id: unknown; name?: string } | null;
    if (!team?.name) continue;
    const key = String(team._id);
    const current = totals.get(key) ?? { teamName: team.name, totalPoints: 0 };
    current.totalPoints += Number(activity.points) || 0;
    totals.set(key, current);
  }
  return [...totals.values()]
    .sort((a, b) => b.totalPoints - a.totalPoints || a.teamName.localeCompare(b.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(_userEmail: string) {
  const email = _userEmail?.trim().toLowerCase();
  const user = await User.findOne({ email }).lean();
  if (!user) throw httpError(404, 'User not found');

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityType = typeof recentActivity?.type === 'string' ? recentActivity.type.toLowerCase() : '';
  const goal = typeof user.fitnessGoal === 'string' ? user.fitnessGoal.toLowerCase() : '';
  let focus = goal || 'mobility';
  if (activityType === 'run' || activityType === 'cycle') focus = 'endurance';
  else if (activityType === 'strength') focus = 'strength';
  else if (!goal && activityType) focus = activityType;

  const matching = await Workout.find({ focus }).lean();
  const suggestions = matching.length ? matching : await Workout.find().limit(1).lean();
  return suggestions.map((workout) => ({
    ...workout,
    reason: recentActivity
      ? `Matched to your recent ${recentActivity.type} activity and ${focus} focus.`
      : `Matched to your ${focus} fitness goal.`,
  }));
}

export { User };
