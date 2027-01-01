// The main story 霧が晴れる日 (js/data/campaign.js): how far somebody is, what comes next, and what it has brought him for good.
// Everything is read from the requests he has finished, never stored a second time: a perk cannot get lost in a copy of the save,
// and a save in which a reward was collected has all that came with it. Pure functions of the profile.
import { AFTER_TASKS, CAMPAIGN_TASKS, CHAPTERS, FINAL_TASK, PERKS, STORY_TASKS, STORY_TITLE } from '../data/campaign.js';

const stateOf = (p, t) => p?.tasks?.[t.id]?.state || 'locked';
const claimed = (p, t) => stateOf(p, t) === 'claimed';
const PERK_TASKS = STORY_TASKS.filter((t) => t.reward.perk).map((t) => ({ t, id: t.reward.perk, ...PERKS[t.reward.perk] }));

/** What the story has given him of one kind (js/data/campaign.js PERKS), added up; 0 for nothing yet. The one place every rule asks. */
export function storyPerk(p, kind) {
  let n = 0;
  for (const k of PERK_TASKS) if (k.kind === kind && claimed(p, k.t)) n += k.v;
  return n;
}
/** あなたの特典: all of them in the order of the story; got: it is his already. */
export const storyPerks = (p) => PERK_TASKS.map(({ t, id, name, text }) => ({ id, name, text, task: t, got: claimed(p, t) }));

/** The lighthouse burns. */
export const storyDone = (p) => p?.tasks?.[FINAL_TASK]?.state === 'claimed';
export const storyTitle = (p) => (storyDone(p) ? STORY_TITLE : '');

/** The five pieces of the lens in the order of the shores: true for those that are home. */
export const lensPieces = (p) => STORY_TASKS.filter((t) => t.part).sort((a, b) => a.part - b.part).map((t) => claimed(p, t));

/** The chapters with their requests: { id, name, level, lead, tasks, have, of, open: one of its requests is or was under way } */
export function chapters(p) {
  const list = CHAPTERS.map((c) => ({ ...c, tasks: STORY_TASKS.filter((t) => t.ch === c.id) }));
  if (storyDone(p)) list.push({ id: 7, name: '灯のあと', level: 1, lead: '灯はともった。霧の奥には、まだレンズの欠片が散っている。', tasks: AFTER_TASKS });
  return list.map((c) => ({ ...c, of: c.tasks.length, have: c.tasks.filter((t) => claimed(p, t)).length, open: c.tasks.some((t) => stateOf(p, t) !== 'locked') }));
}

/** The steps he can work on or collect now, in the order of the story. */
export const storySteps = (p) => CAMPAIGN_TASKS.filter((t) => ['active', 'done'].includes(stateOf(p, t)));

/** 次の目標: a step that can be collected, else the first that is open, else null. What he has chosen himself goes first (followed() in board.js). */
export function nextStep(p) {
  const steps = storySteps(p);
  return steps.find((t) => stateOf(p, t) === 'done') || steps[0] || null;
}
/** When nothing of the story is open: the request that waits for a level, or null. */
export const storyWait = (p) => STORY_TASKS.find((t) => stateOf(p, t) === 'locked' && t.requires.every((r) => p?.tasks?.[r]?.state === 'claimed')) || null;
