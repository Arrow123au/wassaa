// The tabs of the hub (js/ui/screens.js draws the frame around them). Every tab is { render(el, ctx), click(act, btn, ctx, e) }.
// The 倉庫 tab is InvUI's and handled by screens.js.
import { Deploy } from './deployui.js';
import { Trade, resetTrade } from './shopui.js';
import { Tasks, resetTasks } from './jobsui.js';
import { Records, resetRecords } from './recordsui.js';
import { Settings } from './settingsui.js';
import { HideoutPane, resetHideout } from './hideoutui.js';

export const Panes = { deploy: Deploy, hideout: HideoutPane, trade: Trade, tasks: Tasks, records: Records, settings: Settings };

/** Forget what the hub remembers for this session only (new profile). */
export function resetHubState() { resetTrade(); resetTasks(); resetRecords(); resetHideout(); }
