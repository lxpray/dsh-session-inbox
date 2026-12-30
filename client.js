window.__ModuleLoader__.load({
  id: '@lxpray/session-inbox',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useId, useMemo, useRef, useState } = React;

    const PANEL_ID = 'session-inbox';
    const NS = 'sessionInbox';
    const SHORTCUT_ID = 'session-inbox.open';
    const SETTINGS_KEY = 'session-inbox:settings:v1';
    const LIMIT_MIN = 1;
    const LIMIT_MAX = 20;
    const DEFAULT_PREFS = { holdModifier: 'meta', workspaceLimit: 5, sessionLimit: 5 };
    const HOLD_MODIFIERS = [
      { id: 'meta', labelKey: 'settings.hold.meta' },
      { id: 'ctrl', labelKey: 'settings.hold.ctrl' },
      { id: 'alt', labelKey: 'settings.hold.alt' },
      { id: 'shift', labelKey: 'settings.hold.shift' },
    ];
    const NAMED_SHORTCUT_CODES = new Set([
      'Slash', 'Comma', 'Period', 'Backslash', 'Backquote', 'Minus', 'Equal',
      'BracketLeft', 'BracketRight', 'Semicolon', 'Quote', 'Enter', 'Escape', 'Space',
      'Tab', 'Backspace', 'Delete', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    ]);

    const PENDING_KINDS = {
      approval: 'status.waitingApproval',
      'plan-review': 'status.planReview',
      question: 'status.waitingAnswer',
    };

    const FILTERS = [
      { id: 'all', labelKey: 'filters.all' },
      { id: 'action', labelKey: 'filters.action' },
      { id: 'unread', labelKey: 'filters.unread' },
      { id: 'running', labelKey: 'filters.running' },
    ];
    const VIEW_MODES = [
      { id: 'project', labelKey: 'mode.projects' },
      { id: 'recent', labelKey: 'mode.recent' },
    ];

    const DICTIONARIES = {
      zh: {
        'nav.label': '会话管理',
        'page.title': '会话管理',
        'page.subtitle': '{attention} 个会话需要关注 · {running} 个正在运行',
        'filters.label': '会话筛选',
        'filters.all': '全部',
        'filters.action': '待处理',
        'filters.unread': '需要查看',
        'filters.running': '运行中',
        'group.action': '待处理',
        'group.countAria': '{count} 个会话',
        'group.newSession': '新建会话',
        'group.newSessionAria': '在「{name}」中新建会话',
        'more.workspaces': '展示更多工作区',
        'more.sessions': '展示更多会话',
        'more.sessionsTitle': '未出现在 DSH 左侧工作区栏中的会话',
        'mode.label': '排列方式',
        'mode.projects': '按项目',
        'mode.recent': '按最近时间',
        'recent.title': '最近会话',
        'status.waitingApproval': '待审批',
        'status.planReview': '待审阅',
        'status.waitingAnswer': '待回答',
        'status.completedUnread': '待查看',
        'status.failed': '已失败',
        'status.running': '运行中',
        'status.idle': '空闲中',
        'session.untitled': '未命名',
        'empty.title': '还没有会话',
        'empty.body': '工作空间里的会话会显示在这里；当它们等待你审批、回答或出现未查看的结果时，顶部「待处理」会提醒你。',
        'empty.section': '这个分类下暂无会话',
        'loading.sessions': '正在同步会话…',
        'time.justNow': '刚刚',
        'time.minutesAgo': '{count} 分钟前',
        'time.hoursAgo': '{count} 小时前',
        'time.daysAgo': '{count} 天前',
        'scope.note': '仅列出未归档的主会话，子代理与旁支会话不在此显示。',
        'workspace.default': '默认工作区',
        'workspace.none': '未归入工作区',
        'shortcut.open': '打开会话管理面板',
        'settings.open': '设置',
        'settings.close': '关闭设置',
        'settings.title': '设置',
        'settings.desc': '自定义打开面板的快捷键、按住显示编号的按键，以及默认展示数量。',
        'settings.shortcut.label': '打开面板的快捷键',
        'settings.shortcut.hint': '点击“录制”后按下新的组合键，按 Esc 取消。',
        'settings.shortcut.recording': '请按下新的快捷键…',
        'settings.shortcut.record': '录制',
        'settings.shortcut.reset': '恢复默认',
        'settings.shortcut.unset': '未设置',
        'settings.shortcut.invalid': '请同时按下一个主修饰键（⌘ / ⌃ / ⌥）和一个普通按键。',
        'settings.shortcut.failed': '保存失败，请换一个组合键再试。',
        'settings.shortcut.unavailable': '当前 DSH 版本未提供快捷键服务，无法在面板里设置打开快捷键；其他功能不受影响。',
        'settings.saved': '设置已保存',
        'settings.hold.label': '按住显示编号的按键',
        'settings.hold.hint': '在面板中按住它，前 3 个工作空间的前 3 个会话会显示数字 1–9，按数字直接打开对应会话。',
        'settings.hold.meta': 'Command（⌘）',
        'settings.hold.ctrl': 'Control（⌃）',
        'settings.hold.alt': 'Option（⌥）',
        'settings.hold.shift': 'Shift（⇧）',
        'settings.workspaces.label': '默认展示工作区数量',
        'settings.workspaces.hint': '“全部”栏展开前默认展示的工作空间分组数（1–20）。',
        'settings.sessions.label': '每个工作区默认展示会话数量',
        'settings.sessions.hint': '每个工作空间分组里水平展示的会话卡片数（1–20）。',
        'settings.number.invalid': '请输入 1–20 之间的整数。',
        'hint.hold': '按住 {key} 显示编号，再按 1–9 直接打开对应会话。',
      },
      en: {
        'nav.label': 'Session manager',
        'page.title': 'Session manager',
        'page.subtitle': '{attention} need attention · {running} running',
        'filters.label': 'Filter sessions',
        'filters.all': 'All',
        'filters.action': 'Action',
        'filters.unread': 'Unread',
        'filters.running': 'Running',
        'group.action': 'Needs your action',
        'group.countAria': '{count} sessions',
        'group.newSession': 'New session',
        'group.newSessionAria': 'New session in “{name}”',
        'more.workspaces': 'Show more workspaces',
        'more.sessions': 'Show more sessions',
        'more.sessionsTitle': 'Sessions not shown in the DSH workspace sidebar',
        'mode.label': 'Layout',
        'mode.projects': 'By project',
        'mode.recent': 'By recent',
        'recent.title': 'Recent sessions',
        'status.waitingApproval': 'Approval',
        'status.planReview': 'Plan review',
        'status.waitingAnswer': 'Answer',
        'status.completedUnread': 'Unread',
        'status.failed': 'Failed',
        'status.running': 'Running',
        'status.idle': 'Idle',
        'session.untitled': 'Untitled',
        'empty.title': 'No sessions yet',
        'empty.body': 'Sessions from your workspaces appear here. When one waits for your approval or answer, or finishes with an unread result, the pending strip will flag it.',
        'empty.section': 'Nothing in this category right now',
        'loading.sessions': 'Syncing sessions…',
        'time.justNow': 'just now',
        'time.minutesAgo': '{count} min ago',
        'time.hoursAgo': '{count} h ago',
        'time.daysAgo': '{count} d ago',
        'scope.note': 'Main sessions only — subagent and side sessions aren\'t listed here.',
        'workspace.default': 'Default workspace',
        'workspace.none': 'No workspace',
        'shortcut.open': 'Open session manager',
        'settings.open': 'Settings',
        'settings.close': 'Close settings',
        'settings.title': 'Settings',
        'settings.desc': 'Customize the shortcut that opens the panel, the hold key for number hints, and how many items are shown by default.',
        'settings.shortcut.label': 'Shortcut to open the panel',
        'settings.shortcut.hint': 'Click Record and press a new combination; Esc cancels.',
        'settings.shortcut.recording': 'Press the new shortcut…',
        'settings.shortcut.record': 'Record',
        'settings.shortcut.reset': 'Reset to default',
        'settings.shortcut.unset': 'Not set',
        'settings.shortcut.invalid': 'Hold a primary modifier (⌘ / ⌃ / ⌥) together with another key.',
        'settings.shortcut.failed': 'Couldn’t save. Try a different combination.',
        'settings.shortcut.unavailable': 'This DSH version doesn’t provide the shortcut service, so the open shortcut can’t be configured here. Everything else still works.',
        'settings.saved': 'Settings saved',
        'settings.hold.label': 'Hold key for number hints',
        'settings.hold.hint': 'Hold it in the panel to reveal 1–9 on the first three sessions of the first three workspaces, then press a number to open that session.',
        'settings.hold.meta': 'Command (⌘)',
        'settings.hold.ctrl': 'Control (⌃)',
        'settings.hold.alt': 'Option (⌥)',
        'settings.hold.shift': 'Shift (⇧)',
        'settings.workspaces.label': 'Workspaces shown by default',
        'settings.workspaces.hint': 'How many workspace groups the All tab shows before “Show more workspaces” (1–20).',
        'settings.sessions.label': 'Sessions shown per workspace',
        'settings.sessions.hint': 'How many session cards each workspace group shows horizontally (1–20).',
        'settings.number.invalid': 'Enter a whole number between 1 and 20.',
        'hint.hold': 'Hold {key} to reveal numbers, then press 1–9 to open that session.',
      },
    };

    const CSS = `
.sim-page{--sim-ease:var(--ds-ease-in-out,ease);box-sizing:border-box;height:100%;overflow-y:auto;padding:0 clamp(20px,4vw,48px);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-family);display:flex;flex-direction:column;align-items:center}
.sim-inner{box-sizing:border-box;width:100%;max-width:1200px;min-width:0;display:flex;flex-direction:column;gap:20px;padding-bottom:40px}
.sim-head{flex:none;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding-top:28px}
.sim-headText{min-width:0;flex:1}
.sim-settingsBtn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;margin-top:-2px;padding:0;border:0;border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;transition:background-color 150ms var(--sim-ease),color 150ms var(--sim-ease)}
@media (hover:hover){.sim-settingsBtn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}
.sim-settingsBtn[aria-pressed="true"]{background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary)}
.sim-settingsBtn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
[data-platform=darwin] .sim-head{padding-top:calc(28px + var(--dsh-frame-top-clearance,0px))}
.sim-title{margin:0;font-size:20px;font-weight:500;line-height:28px;color:var(--dsw-alias-label-primary)}
.sim-subtitle{margin:4px 0 0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}
.sim-toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;flex:none}
.sim-filters{display:flex;flex-wrap:wrap;gap:8px;min-width:0}
.sim-filter{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border:1px solid transparent;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;font-weight:500;line-height:20px;cursor:pointer;transition:background-color 150ms var(--sim-ease),border-color 150ms var(--sim-ease),color 150ms var(--sim-ease)}
@media (hover:hover){.sim-filter:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}
.sim-filter:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.sim-filterActive{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 28%,transparent);color:var(--dsw-alias-label-primary)}
@media (hover:hover){.sim-filterActive:hover{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 18%,transparent)}}
.sim-filterCount{font-size:12px;font-weight:500;line-height:16px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}
.sim-modes{display:inline-flex;align-items:center;gap:2px;flex:none;padding:2px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-1)}
.sim-mode{display:inline-flex;align-items:center;justify-content:center;height:26px;padding:0 10px;border:0;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;font-weight:500;line-height:18px;white-space:nowrap;cursor:pointer;transition:background-color 150ms var(--sim-ease),color 150ms var(--sim-ease)}
@media (hover:hover){.sim-mode:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}
.sim-mode:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.sim-modeActive{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 12%,transparent);color:var(--dsw-alias-label-primary)}
@media (hover:hover){.sim-modeActive:hover{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 18%,transparent)}}
.sim-noticeSlot{min-width:0}
.sim-notice{display:inline-flex;align-items:center;gap:8px;padding:5px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary)}
.sim-noticeDot{flex:none;width:6px;height:6px;border-radius:50%}
.sim-notice-ok .sim-noticeDot{background:var(--dsw-alias-state-success-primary)}
.sim-notice-error .sim-noticeDot{background:var(--dsw-alias-state-error-primary)}
.sim-body{display:flex;flex-direction:column;gap:22px;flex:none;min-width:0}
.sim-section{min-width:0}
.sim-sectionHead{display:flex;align-items:center;gap:8px;margin:0 0 10px}
.sim-sectionTitle{margin:0;min-width:0;font-size:13px;font-weight:600;line-height:20px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sim-sectionCount{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;flex:none;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-tertiary);font-size:11px;font-weight:500;line-height:18px;font-variant-numeric:tabular-nums}
.sim-sectionActions{margin-left:auto;display:inline-flex;align-items:center;gap:4px;flex:none}
.sim-newSession{flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;transition:background-color 150ms var(--sim-ease),color 150ms var(--sim-ease)}
@media (hover:hover){.sim-newSession:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}
.sim-newSession:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}
.sim-sectionEmpty{margin:0;padding:14px 16px;border:1px dashed var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);font-size:13px;line-height:20px;color:var(--dsw-alias-label-tertiary)}
.sim-more{display:flex;justify-content:center;padding-top:2px}
.sim-moreBtn{display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 16px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;font-weight:500;line-height:20px;cursor:pointer;transition:background-color 150ms var(--sim-ease),border-color 150ms var(--sim-ease),color 150ms var(--sim-ease)}
@media (hover:hover){.sim-moreBtn:hover{background:var(--dsw-alias-interactive-bg-hover);border-color:var(--dsw-alias-border-l3);color:var(--dsw-alias-label-primary)}}
.sim-moreBtn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.sim-pending{min-width:0;padding:14px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 26%,transparent);border-radius:var(--dsw-radius-lg);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 6%,transparent)}
.sim-pendingHead{display:flex;align-items:center;gap:8px;margin:0 0 10px}
.sim-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:12px}
.sim-row{display:flex;gap:12px;min-width:0;overflow-x:auto;padding:2px 2px 6px;scroll-snap-type:x proximity}
.sim-row>.sim-card{flex:1 1 0;min-width:200px;max-width:340px;scroll-snap-align:start}
.sim-card{position:relative;display:flex;min-width:0;background-color:var(--dsw-alias-interactive-bg-hover);border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);transition:border-color 160ms var(--sim-ease),background-color 160ms var(--sim-ease)}
.sim-card[data-tone="warn"]{background-image:linear-gradient(color-mix(in srgb,var(--dsw-alias-state-warn-primary) 18%,transparent),color-mix(in srgb,var(--dsw-alias-state-warn-primary) 18%,transparent))}
.sim-card[data-tone="error"]{background-image:linear-gradient(color-mix(in srgb,var(--dsw-alias-state-error-primary) 13%,transparent),color-mix(in srgb,var(--dsw-alias-state-error-primary) 13%,transparent))}
.sim-card[data-tone="success"]{background-image:linear-gradient(color-mix(in srgb,var(--dsw-alias-state-success-primary) 13%,transparent),color-mix(in srgb,var(--dsw-alias-state-success-primary) 13%,transparent))}
.sim-card[data-tone="info"]{background-image:linear-gradient(color-mix(in srgb,var(--dsw-alias-state-business-primary) 10%,transparent),color-mix(in srgb,var(--dsw-alias-state-business-primary) 10%,transparent))}
@media (hover:hover){.sim-card:hover{border-color:var(--dsw-alias-border-l3);background-color:var(--dsw-alias-bg-layer-1)}}
.sim-open{flex:1;min-width:0;display:flex;align-items:flex-start;margin:0;padding:14px 16px;border:0;border-radius:inherit;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.sim-open:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}
.sim-main{flex:1;min-width:0;display:flex;flex-direction:column}
.sim-name{min-width:0;font-size:14px;font-weight:500;line-height:20px;color:var(--dsw-alias-label-primary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.sim-tag{position:absolute;top:0;right:0;z-index:1;display:inline-flex;align-items:center;height:20px;padding:0 6px;border:1px solid transparent;border-radius:0 var(--dsw-radius-lg) 0 var(--dsw-radius-lg);font-size:12px;font-weight:500;line-height:18px;white-space:nowrap;pointer-events:none;color:var(--dsw-alias-label-primary)}
.sim-tag-warn{background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 26%,var(--dsw-alias-bg-base));border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 45%,transparent)}
.sim-tag-success{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 24%,var(--dsw-alias-bg-base));border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 40%,transparent)}
.sim-tag-error{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 24%,var(--dsw-alias-bg-base));border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,transparent)}
.sim-tag-info{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 22%,var(--dsw-alias-bg-base));border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 38%,transparent)}
.sim-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px;min-width:0}
.sim-ws{flex:1 1 auto;min-width:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sim-time{flex:none;margin-left:auto;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;white-space:nowrap}
.sim-empty{display:flex;flex-direction:column;align-items:center;text-align:center;padding:52px 16px 20px}
.sim-emptyIcon{display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;margin-bottom:14px;border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-tertiary)}
.sim-emptyTitle{margin:0;font-size:15px;font-weight:600;line-height:22px;color:var(--dsw-alias-label-primary)}
.sim-emptyBody{margin:6px 0 0;max-width:360px;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}
.sim-scope{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);text-align:center}
.sim-holdHint{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);text-align:center}
.sim-hintOverlay{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;border-radius:inherit;background:color-mix(in srgb,var(--dsw-alias-bg-base) 62%,transparent);pointer-events:none;user-select:none}
.sim-hintNum{font-size:64px;font-weight:700;line-height:1;letter-spacing:-0.02em;color:var(--dsw-alias-label-primary);opacity:.5;font-variant-numeric:tabular-nums}
.sim-settingsBody{display:flex;flex-direction:column;gap:16px;min-width:0}
.sim-settings{display:flex;flex-direction:column;width:100%;max-width:720px;min-width:0;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1);overflow:hidden}
.sim-setting{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 16px;min-width:0}
.sim-setting + .sim-setting{border-top:1px solid var(--dsw-alias-border-l1)}
.sim-settingText{min-width:0;display:flex;flex-direction:column;gap:2px}
.sim-settingLabel{font-size:14px;font-weight:500;line-height:20px;color:var(--dsw-alias-label-primary)}
.sim-settingHint{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}
.sim-settingError{margin:4px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary)}
.sim-settingControl{flex:none;display:flex;align-items:center;gap:8px}
.sim-kbd{display:inline-flex;align-items:center;justify-content:center;min-width:32px;height:28px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;font-weight:600;line-height:18px;white-space:nowrap}
.sim-kbdRecording{color:var(--dsw-alias-state-business-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 40%,transparent);font-weight:500}
.sim-btn{display:inline-flex;align-items:center;justify-content:center;height:30px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;font-weight:500;line-height:18px;white-space:nowrap;cursor:pointer;transition:background-color 150ms var(--sim-ease),border-color 150ms var(--sim-ease),color 150ms var(--sim-ease)}
@media (hover:hover){.sim-btn:hover{background:var(--dsw-alias-interactive-bg-hover);border-color:var(--dsw-alias-border-l3)}}
.sim-btn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.sim-btn[aria-pressed="true"]{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 30%,transparent);color:var(--dsw-alias-label-primary)}
.sim-btnQuiet{border-color:transparent;color:var(--dsw-alias-label-secondary)}
.sim-btn:disabled{opacity:.55;cursor:default}
.sim-select{height:30px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:18px}
.sim-select:focus-visible,.sim-numberInput:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.sim-numberInput{width:68px;height:30px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:18px;text-align:right;font-variant-numeric:tabular-nums}
.sim-spin{animation:sim-spin 900ms linear infinite}
@keyframes sim-spin{to{transform:rotate(360deg)}}
@media (any-pointer:coarse){.sim-filter{min-height:44px;padding:0 16px}.sim-mode{min-height:44px;padding:0 14px}.sim-newSession{width:44px;height:44px}.sim-moreBtn{min-height:44px;padding:0 20px}.sim-settingsBtn{width:44px;height:44px}.sim-btn,.sim-select,.sim-numberInput{min-height:44px}}
@media (prefers-reduced-motion:reduce){.sim-spin{animation:none}.sim-filter,.sim-mode,.sim-card,.sim-newSession,.sim-moreBtn,.sim-settingsBtn,.sim-btn{transition:none}}
`;

    // Styles for the workspace-header entry. The button lives in the official
    // "sidebar.workspaces.header.action" slot (rendered after the search and
    // add-workspace controls); in wide mode we lift its slot wrapper out of
    // the layout and order it before the search control, after the section
    // label. Narrow rails have no search slot in the header, so the entry is
    // hidden there. When the search is expanded the entry hides as well.
    const ENTRY_CSS = `
[data-sidebar-workspace-header]:has(> div input) > div:has(> [data-slot="sidebar.workspaces.header.action"]){display:contents !important}
[data-sidebar-workspace-header]:has(> div input):has([data-plugin="@lxpray/session-inbox"]) > div:has(input){margin-left:0}
[data-sidebar-workspace-header]:has(> div input) > span:first-child{order:-2}
[data-sidebar-workspace-header] [data-plugin="@lxpray/session-inbox"] .sim-entry{order:-1;margin-left:auto}
[data-sidebar-workspace-header]:not(:has(> div input)) [data-plugin="@lxpray/session-inbox"]{display:none !important}
[data-sidebar-workspace-header]:has(> div input[tabindex="0"]) [data-plugin="@lxpray/session-inbox"]{display:none !important}
.sim-entryRoot{display:contents}
.sim-entry{flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;transition:background-color 150ms ease,color 150ms ease}
@media (hover:hover){.sim-entry:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}
.sim-entry:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}
@media (prefers-reduced-motion:reduce){.sim-entry{transition:none}}
`;

    function basename(path) {
      if (typeof path !== 'string') return '';
      const trimmed = path.replace(/[\\/]+$/, '');
      const index = Math.max(trimmed.lastIndexOf('/'), trimmed.lastIndexOf('\\'));
      return index >= 0 ? trimmed.slice(index + 1) : trimmed;
    }

    function normalizeDir(dir) {
      if (typeof dir !== 'string') return '';
      return dir.trim().replace(/\\/g, '/').replace(/\/+$/, '');
    }

    function pendingKindOf(status) {
      const kind = status && status.pendingInteraction ? status.pendingInteraction.kind : undefined;
      return kind === 'approval' || kind === 'plan-review' || kind === 'question' ? kind : undefined;
    }

    function deriveInbox(sessions, workspaces, statuses) {
      const rows = [];
      const counts = { action: 0, unread: 0, running: 0, idle: 0, all: 0, attention: 0 };
      const listSessions = sessions || { ids: [], byId: {}, phase: 'pending' };
      const listWorkspaces = workspaces || { items: [], archivedSessionIds: [] };
      const statusMap = statuses && typeof statuses.get === 'function' ? statuses : new Map();
      const ids = [...new Set(Array.isArray(listSessions.ids) ? listSessions.ids : [])];
      const byId = listSessions.byId || {};
      const archived = new Set(Array.isArray(listWorkspaces.archivedSessionIds) ? listWorkspaces.archivedSessionIds : []);
      const workspaceBySession = new Map();
      const workspaceByPath = new Map();
      const items = Array.isArray(listWorkspaces.items) ? listWorkspaces.items : [];
      items.forEach((workspace, order) => {
        if (!workspace) return;
        const list = Array.isArray(workspace && workspace.sessionIds) ? workspace.sessionIds : [];
        const raw = workspace.title;
        let name = null;
        let titleKey = null;
        if (raw === 'default-workspace') titleKey = 'workspace.default';
        else if (typeof raw === 'string' && raw) name = raw;
        else {
          const fromPath = basename(typeof workspace.path === 'string' ? workspace.path : '');
          if (fromPath) name = fromPath;
          else titleKey = 'workspace.none';
        }
        const info = {
          key: 'ws:' + String(workspace.workspaceId ?? order),
          name,
          titleKey,
          order,
          workspaceId: workspace.workspaceId ?? null,
        };
        const workspacePath = normalizeDir(typeof workspace.path === 'string' ? workspace.path : '');
        if (workspacePath && !workspaceByPath.has(workspacePath)) workspaceByPath.set(workspacePath, info);
        for (const sessionId of list) {
          if (!workspaceBySession.has(sessionId)) workspaceBySession.set(sessionId, info);
        }
      });
      const resolveGroup = (id, row) => {
        const known = workspaceBySession.get(id);
        if (known) return known;
        const fromProjection = row && row.projectionValues && typeof row.projectionValues.workingDirectory === 'string'
          ? row.projectionValues.workingDirectory
          : '';
        const dir = normalizeDir(fromProjection || (row && typeof row.cwd === 'string' ? row.cwd : ''));
        if (dir && workspaceByPath.has(dir)) return workspaceByPath.get(dir);
        const base = basename(dir);
        if (base) return { key: 'dir:' + dir, name: base, titleKey: null, order: Number.MAX_SAFE_INTEGER };
        return { key: 'none', name: null, titleKey: 'workspace.none', order: Number.MAX_SAFE_INTEGER };
      };
      // A workspace's recency is its newest visible main session: idle sessions
      // still count, while archived and blank sessions do not move it up.
      const groupInfo = new Map();
      const recency = new Map();
      for (const id of ids) {
        const row = byId[id];
        if (!row) continue;
        if (row.origin === 'subagent' || row.origin === 'side') continue;
        if (archived.has(id)) continue;
        if (row.blank === true) continue;
        const info = resolveGroup(id, row);
        if (!groupInfo.has(info.key)) groupInfo.set(info.key, info);
        const updatedAt = typeof row.updatedAt === 'number' ? row.updatedAt : 0;
        const prev = recency.get(info.key);
        if (prev === undefined || updatedAt > prev) recency.set(info.key, updatedAt);
      }
      for (const id of ids) {
        const row = byId[id];
        if (!row) continue;
        if (row.origin === 'subagent' || row.origin === 'side') continue;
        if (archived.has(id)) continue;
        if (row.blank === true) continue;
        const status = statusMap.get(id);
        const pendingKind = pendingKindOf(status);
        const unread = Boolean(status && status.completionUnread === true);
        const failed = Boolean(status && status.completionFailed === true);
        const running = status && typeof status.running === 'boolean' ? status.running : row.running === true;
        let bucket = 'idle';
        let statusKey = 'status.idle';
        let tone = 'idle';
        if (pendingKind) {
          bucket = 'action';
          statusKey = PENDING_KINDS[pendingKind];
          tone = 'warn';
        } else if (running) {
          bucket = 'running';
          statusKey = 'status.running';
          tone = 'info';
        } else if (unread) {
          bucket = 'unread';
          if (failed) {
            statusKey = 'status.failed';
            tone = 'error';
          } else {
            statusKey = 'status.completedUnread';
            tone = 'success';
          }
        }
        const title = typeof row.title === 'string' ? row.title.trim() : '';
        const info = resolveGroup(id, row);
        rows.push({
          id,
          bucket,
          statusKey,
          tone,
          title,
          workspaceName: info.name,
          workspaceKey: info.titleKey,
          groupKey: info.key,
          updatedAt: typeof row.updatedAt === 'number' ? row.updatedAt : 0,
        });
        counts[bucket] += 1;
        counts.all += 1;
      }
      rows.sort((a, b) => {
        if (b.updatedAt !== a.updatedAt) return b.updatedAt - a.updatedAt;
        return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
      });
      counts.attention = counts.action + counts.unread;
      const pending = rows.filter((row) => row.bucket === 'action');
      const grouped = new Map();
      for (const row of rows) {
        let group = grouped.get(row.groupKey);
        if (!group) {
          const info = groupInfo.get(row.groupKey) || {
            key: row.groupKey,
            name: row.workspaceName,
            titleKey: row.workspaceKey,
            order: Number.MAX_SAFE_INTEGER,
            workspaceId: null,
          };
          group = {
            key: row.groupKey,
            name: info.name,
            titleKey: info.titleKey,
            order: info.order,
            workspaceId: info.workspaceId ?? null,
            recency: recency.has(row.groupKey) ? recency.get(row.groupKey) : 0,
            rows: [],
          };
          grouped.set(row.groupKey, group);
        }
        group.rows.push(row);
      }
      const groups = Array.from(grouped.values()).sort((a, b) => {
        if (b.recency !== a.recency) return b.recency - a.recency;
        if (a.order !== b.order) return a.order - b.order;
        const left = a.name || a.titleKey || a.key;
        const right = b.name || b.titleKey || b.key;
        return left < right ? -1 : left > right ? 1 : 0;
      });
      // Fallback directory groups whose label collides with another group get
      // their parent directory added so two same-named folders stay apart.
      const labelCounts = new Map();
      for (const group of groups) {
        const label = group.name || group.titleKey || group.key;
        labelCounts.set(label, (labelCounts.get(label) || 0) + 1);
      }
      for (const group of groups) {
        if (!group.name || !group.key.startsWith('dir:')) continue;
        if ((labelCounts.get(group.name) || 0) < 2) continue;
        const dir = group.key.slice(4);
        const parent = basename(dir.slice(0, dir.lastIndexOf('/')));
        if (parent) group.name = parent + '/' + group.name;
      }
      return { rows, counts, pending, groups };
    }

    function formatRelative(updatedAt, now, t) {
      if (!updatedAt || updatedAt <= 0) return '';
      const diff = Math.max(0, now - updatedAt);
      if (diff < 60000) return t('time.justNow');
      const minutes = Math.floor(diff / 60000);
      if (minutes < 60) return t('time.minutesAgo', { count: minutes });
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return t('time.hoursAgo', { count: hours });
      return t('time.daysAgo', { count: Math.floor(hours / 24) });
    }

    function sanitizePrefs(raw) {
      const value = raw && typeof raw === 'object' ? raw : {};
      const next = { ...DEFAULT_PREFS };
      if (HOLD_MODIFIERS.some((entry) => entry.id === value.holdModifier)) next.holdModifier = value.holdModifier;
      for (const key of ['workspaceLimit', 'sessionLimit']) {
        const limit = value[key];
        if (Number.isInteger(limit) && limit >= LIMIT_MIN && limit <= LIMIT_MAX) next[key] = limit;
      }
      return next;
    }

    function createPrefsStore() {
      let value = { ...DEFAULT_PREFS };
      try {
        if (typeof localStorage !== 'undefined') {
          const raw = localStorage.getItem(SETTINGS_KEY);
          if (raw) value = sanitizePrefs(JSON.parse(raw));
        }
      } catch (error) {
        value = { ...DEFAULT_PREFS };
      }
      const listeners = new Set();
      return {
        getSnapshot() { return value; },
        subscribe(listener) {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        update(patch) {
          const next = sanitizePrefs({ ...value, ...(patch && typeof patch === 'object' ? patch : {}) });
          if (next.holdModifier === value.holdModifier
            && next.workspaceLimit === value.workspaceLimit
            && next.sessionLimit === value.sessionLimit) return;
          value = next;
          try {
            if (typeof localStorage !== 'undefined') localStorage.setItem(SETTINGS_KEY, JSON.stringify(value));
          } catch (error) {
            // Storage unavailable: keep the change for this session only.
          }
          for (const listener of Array.from(listeners)) {
            try { listener(); } catch (error) { /* ignore listener errors */ }
          }
        },
      };
    }

    function createArrayStore(initial) {
      let value = Array.isArray(initial) ? initial : [];
      const listeners = new Set();
      return {
        getSnapshot() { return value; },
        subscribe(listener) {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        publish(next) {
          value = Array.isArray(next) ? next : [];
          for (const listener of Array.from(listeners)) {
            try { listener(); } catch (error) { /* ignore listener errors */ }
          }
        },
      };
    }

    function detectPlatform() {
      try {
        if (typeof navigator === 'undefined') return 'linux';
        const raw = String(navigator.platform || navigator.userAgent || '').toLowerCase();
        if (raw.indexOf('mac') !== -1 || raw.indexOf('iphone') !== -1 || raw.indexOf('ipad') !== -1) return 'macos';
        if (raw.indexOf('win') !== -1) return 'windows';
        return 'linux';
      } catch (error) {
        return 'linux';
      }
    }

    function isModifierHeld(event, modifier) {
      if (!event) return false;
      if (modifier === 'meta') return event.metaKey === true;
      if (modifier === 'ctrl') return event.ctrlKey === true;
      if (modifier === 'alt') return event.altKey === true;
      if (modifier === 'shift') return event.shiftKey === true;
      return false;
    }

    function isShortcutCodeAllowed(code) {
      if (typeof code !== 'string' || code === '') return false;
      if (NAMED_SHORTCUT_CODES.has(code)) return true;
      return /^Key[A-Z]$/.test(code) || /^Digit[0-9]$/.test(code) || /^F([1-9]|1[0-9]|2[0-4])$/.test(code);
    }

    function bindingFromEvent(event) {
      if (!event || !isShortcutCodeAllowed(event.code)) return null;
      const modifiers = [];
      if (event.ctrlKey) modifiers.push('control');
      if (event.altKey) modifiers.push('alt');
      if (event.shiftKey) modifiers.push('shift');
      if (event.metaKey) modifiers.push('meta');
      // A lone Shift+key would swallow ordinary typing; require a primary modifier.
      if (!modifiers.some((modifier) => modifier !== 'shift')) return null;
      return { code: event.code, modifiers };
    }

    function modifierDisplayName(modifier, platform) {
      if (platform === 'macos') {
        if (modifier === 'meta') return '⌘';
        if (modifier === 'ctrl') return '⌃';
        if (modifier === 'alt') return '⌥';
        if (modifier === 'shift') return '⇧';
        return modifier;
      }
      if (modifier === 'meta') return 'Meta';
      if (modifier === 'ctrl') return 'Ctrl';
      if (modifier === 'alt') return 'Alt';
      if (modifier === 'shift') return 'Shift';
      return modifier;
    }

    function useNow(intervalMs) {
      const [now, setNow] = useState(() => Date.now());
      useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), intervalMs);
        return () => clearInterval(timer);
      }, [intervalMs]);
      return now;
    }

    function SvgIcon({ size, className, children }) {
      return h('svg', {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: 'false',
        className,
        style: { display: 'block', flex: 'none' },
      }, children);
    }

    function InboxGlyph({ size }) {
      return h(SvgIcon, { size: typeof size === 'number' ? size : 18 },
        h('path', { d: 'M4 12.5h4l1.4 2.2h5.2l1.4-2.2H20v5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-5z' }),
        h('rect', { x: 7.5, y: 4.5, width: 9, height: 6, rx: 1.6 }),
        h('path', { d: 'M10 7.2h4' }),
      );
    }

    // Same artwork as the host's IconNewChatOutlineRegular (new-chat-outline,
    // regular stroke): the DSH "new session" icon used by workspace rows.
    function NewChatGlyph({ size }) {
      const edge = typeof size === 'number' ? size : 14;
      return h('svg', {
        viewBox: '0 0 16 16',
        width: edge,
        height: edge,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1,
        'aria-hidden': true,
        focusable: 'false',
        style: { display: 'block', flex: 'none' },
      },
        h('path', { vectorEffect: 'non-scaling-stroke', d: 'M2.37091 11.2501C1.58745 9.89288 1.32067 8.29835 1.61969 6.76006C1.91872 5.22177 2.76342 3.8433 3.99826 2.87846C5.2331 1.91362 6.77494 1.42737 8.33988 1.50925C9.90482 1.59113 11.3875 2.23562 12.5149 3.32406C13.6425 4.41269 14.3387 5.87206 14.4754 7.4334C14.612 8.99474 14.18 10.5529 13.2587 11.8209C12.3375 13.0888 10.9891 13.9813 9.46194 14.3337C8.18691 14.628 6.85895 14.5294 5.64989 14.0605C5.1712 13.8748 4.76962 13.4932 4.26534 13.3967C3.67413 13.2835 2.95257 13.5598 2.03794 14.3337', stroke: 'currentColor' }),
        h('path', { vectorEffect: 'non-scaling-stroke', d: 'M8 5V11', stroke: 'currentColor' }),
        h('path', { vectorEffect: 'non-scaling-stroke', d: 'M5 8H11', stroke: 'currentColor' }),
      );
    }

    const VISUALLY_HIDDEN = {
      position: 'absolute',
      width: 1,
      height: 1,
      padding: 0,
      margin: -1,
      overflow: 'hidden',
      clip: 'rect(0 0 0 0)',
      whiteSpace: 'nowrap',
      border: 0,
    };

    function GearGlyph() {
      return h(SvgIcon, { size: 16 },
        h('circle', { cx: 12, cy: 12, r: 3 }),
        h('path', { d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z' }),
      );
    }

    function WorkspaceHeaderButton({ openInboxPanel, t }) {
      return h('span', { className: 'sim-entryRoot' },
        h('style', null, ENTRY_CSS),
        h('button', {
          type: 'button',
          className: 'sim-entry',
          'aria-label': t('nav.label'),
          title: t('nav.label'),
          onClick: () => { openInboxPanel(); },
        }, h(InboxGlyph, { size: 16 })),
      );
    }

    function SessionCard({ item, now, t, onOpen, titleId, hint }) {
      const timeText = formatRelative(item.updatedAt, now, t);
      const workspaceText = item.workspaceName || (item.workspaceKey ? t(item.workspaceKey) : t('workspace.none'));
      const displayTitle = item.title || t('session.untitled');
      return h('article', {
        className: 'sim-card',
        'aria-labelledby': titleId,
        'data-tone': item.tone,
      },
        h('button', {
          type: 'button',
          className: 'sim-open',
          'data-sim-open': item.id,
          onClick: () => onOpen(item.id),
        },
          h('span', { className: 'sim-main' },
            h('span', { id: titleId, className: 'sim-name', title: displayTitle }, displayTitle),
            h('span', { className: 'sim-foot' },
              h('span', { className: 'sim-ws', title: workspaceText }, workspaceText),
              timeText
                ? h('time', {
                    className: 'sim-time',
                    dateTime: new Date(item.updatedAt).toISOString(),
                    title: new Date(item.updatedAt).toLocaleString(),
                  }, timeText)
                : null,
            ),
          ),
        ),
        item.bucket !== 'idle'
          ? h('span', { className: 'sim-tag sim-tag-' + item.tone }, t(item.statusKey))
          : null,
        hint
          ? h('span', { className: 'sim-hintOverlay', 'aria-hidden': true },
              h('span', { className: 'sim-hintNum' }, hint))
          : null,
      );
    }

    function SettingsPanel({
      t,
      prefs,
      shortcutEntry,
      platform,
      shortcutsAvailable,
      setInboxShortcut,
      resetInboxShortcut,
      updateInboxPrefs,
      inboxSetRecording,
      onNotice,
      onExit,
    }) {
      const [recording, setRecording] = useState(false);
      const [drafts, setDrafts] = useState(() => ({
        workspaces: String(prefs.workspaceLimit),
        sessions: String(prefs.sessionLimit),
      }));
      const [numberError, setNumberError] = useState(null);
      const live = useRef(null);
      if (live.current === null) {
        live.current = { recording: false, inboxSetRecording, onNotice };
      }
      live.current.shortcutEntry = shortcutEntry;
      live.current.setInboxShortcut = setInboxShortcut;
      live.current.inboxSetRecording = inboxSetRecording;
      live.current.onNotice = onNotice;
      live.current.onExit = onExit;

      const setRecordingState = (next) => {
        if (next && shortcutsAvailable === false) return;
        if (live.current.recording === next) return;
        live.current.recording = next;
        setRecording(next);
        try {
          const result = live.current.inboxSetRecording(next);
          if (result && typeof result.catch === 'function') result.catch(() => {});
        } catch (error) {
          // Recording pause is best-effort; keep the recorder usable.
        }
      };

      useEffect(() => {
        if (!recording || typeof window === 'undefined') return undefined;
        const onKeyDown = (event) => {
          event.preventDefault();
          event.stopPropagation();
          if (event.key === 'Escape' && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
            setRecordingState(false);
            return;
          }
          if (event.key === 'Meta' || event.key === 'Control' || event.key === 'Alt' || event.key === 'Shift') {
            return;
          }
          const binding = bindingFromEvent(event);
          if (!binding) {
            live.current.onNotice('error', 'settings.shortcut.invalid', {});
            return;
          }
          setRecordingState(false);
          Promise.resolve()
            .then(() => live.current.setInboxShortcut(binding))
            .then((saved) => {
              if (saved) live.current.onNotice('ok', 'settings.saved', {});
              else live.current.onNotice('error', 'settings.shortcut.failed', {});
            }, () => {
              live.current.onNotice('error', 'settings.shortcut.failed', {});
            });
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => {
          window.removeEventListener('keydown', onKeyDown, true);
          try { live.current.inboxSetRecording(false); } catch (error) { /* ignore */ }
        };
      }, [recording]);

      // Esc leaves the settings page and returns to the session list. While
      // recording, the recording listener above consumes Esc first so it only
      // cancels the recording.
      useEffect(() => {
        if (typeof window === 'undefined') return undefined;
        const onKeyDown = (event) => {
          if (event.key !== 'Escape' || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          if (live.current.recording) return;
          event.preventDefault();
          event.stopPropagation();
          if (typeof live.current.onExit === 'function') live.current.onExit();
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
      }, []);

      const commitNumber = (key, field) => {
        const value = Number(drafts[key]);
        if (!Number.isInteger(value) || value < LIMIT_MIN || value > LIMIT_MAX) {
          setNumberError(key);
          return;
        }
        setNumberError(null);
        updateInboxPrefs({ [field]: value });
        setDrafts((current) => ({ ...current, [key]: String(value) }));
      };

      const numberField = (key, field, settingKey, labelText, hintText) => {
        const inputId = 'sim-' + settingKey;
        const hintId = 'sim-hint-' + settingKey;
        const errorId = 'sim-error-' + settingKey;
        return h('div', { className: 'sim-setting', role: 'group', 'aria-labelledby': inputId + '-label' },
          h('div', { className: 'sim-settingText' },
            h('label', { className: 'sim-settingLabel', id: inputId + '-label', htmlFor: inputId }, labelText),
            h('p', { className: 'sim-settingHint', id: hintId }, hintText),
            numberError === key
              ? h('p', { className: 'sim-settingError', id: errorId, role: 'alert' }, t('settings.number.invalid'))
              : null,
          ),
          h('div', { className: 'sim-settingControl' },
            h('input', {
              id: inputId,
              className: 'sim-numberInput',
              type: 'number',
              min: LIMIT_MIN,
              max: LIMIT_MAX,
              step: 1,
              inputMode: 'numeric',
              value: drafts[key],
              'aria-invalid': numberError === key ? true : undefined,
              'aria-describedby': hintId + (numberError === key ? ' ' + errorId : ''),
              onChange: (event) => {
                const value = event && event.target ? event.target.value : '';
                setDrafts((current) => ({ ...current, [key]: value }));
                if (numberError === key) setNumberError(null);
              },
              onKeyDown: (event) => {
                if (event && event.key === 'Enter' && event.target && typeof event.target.blur === 'function') event.target.blur();
              },
              onBlur: () => { commitNumber(key, field); },
            }),
          ),
        );
      };

      const shortcutDisplay = shortcutEntry && Array.isArray(shortcutEntry.keys) && shortcutEntry.keys.length > 0
        ? shortcutEntry.keys.join('')
        : t('settings.shortcut.unset');

      const runShortcutEdit = (action) => {
        Promise.resolve()
          .then(() => action())
          .then((saved) => {
            onNotice(saved ? 'ok' : 'error', saved ? 'settings.saved' : 'settings.shortcut.failed', {});
          }, () => {
            onNotice('error', 'settings.shortcut.failed', {});
          });
      };

      return h('div', { className: 'sim-settings', role: 'group', 'aria-label': t('settings.title') },
        h('div', { className: 'sim-setting', role: 'group', 'aria-labelledby': 'sim-shortcut-label' },
          h('div', { className: 'sim-settingText' },
            h('span', { className: 'sim-settingLabel', id: 'sim-shortcut-label' }, t('settings.shortcut.label')),
            h('p', { className: 'sim-settingHint', id: 'sim-shortcut-hint' },
              shortcutsAvailable === false ? t('settings.shortcut.unavailable') : t('settings.shortcut.hint')),
          ),
          h('div', { className: 'sim-settingControl' },
            h('span', {
              className: 'sim-kbd' + (recording ? ' sim-kbdRecording' : ''),
              'aria-live': 'polite',
              'aria-describedby': 'sim-shortcut-hint',
            }, recording ? t('settings.shortcut.recording') : shortcutDisplay),
            h('button', {
              type: 'button',
              className: 'sim-btn',
              'aria-pressed': recording,
              disabled: shortcutsAvailable === false || undefined,
              onClick: () => { if (shortcutsAvailable !== false) setRecordingState(!recording); },
              onKeyDown: (event) => {
                if (recording && event && event.key === 'Escape') setRecordingState(false);
              },
            }, t('settings.shortcut.record')),
            h('button', {
              type: 'button',
              className: 'sim-btn sim-btnQuiet',
              disabled: shortcutsAvailable === false || undefined,
              onClick: () => {
                if (shortcutsAvailable === false) return;
                runShortcutEdit(() => resetInboxShortcut());
              },
            }, t('settings.shortcut.reset')),
          ),
        ),
        h('div', { className: 'sim-setting', role: 'group' },
          h('div', { className: 'sim-settingText' },
            h('label', { className: 'sim-settingLabel', htmlFor: 'sim-hold' }, t('settings.hold.label')),
            h('p', { className: 'sim-settingHint', id: 'sim-hold-hint' }, t('settings.hold.hint')),
          ),
          h('div', { className: 'sim-settingControl' },
            h('select', {
              id: 'sim-hold',
              className: 'sim-select',
              value: prefs.holdModifier,
              'aria-describedby': 'sim-hold-hint',
              onChange: (event) => {
                const value = event && event.target ? event.target.value : '';
                updateInboxPrefs({ holdModifier: value });
              },
            }, HOLD_MODIFIERS.map((entry) => h('option', { key: entry.id, value: entry.id }, t(entry.labelKey)))),
          ),
        ),
        numberField('workspaces', 'workspaceLimit', 'workspaces', t('settings.workspaces.label'), t('settings.workspaces.hint')),
        numberField('sessions', 'sessionLimit', 'sessions', t('settings.sessions.label'), t('settings.sessions.hint')),
      );
    }

    function SessionInboxPanel({
      useInboxSessions,
      useInboxWorkspaces,
      useInboxStatuses,
      useInboxPrefs,
      useInboxShortcuts,
      openInboxSession,
      startInboxSession,
      setInboxShortcut,
      resetInboxShortcut,
      updateInboxPrefs,
      inboxSetRecording,
      inboxShortcutPlatform,
      inboxShortcutsAvailable,
      closeInboxPanel,
      t,
    }) {
      const sessions = useInboxSessions((state) => state);
      const workspaces = useInboxWorkspaces((state) => state);
      const statuses = useInboxStatuses((state) => state);
      const prefs = useInboxPrefs((state) => state);
      const shortcutEntry = useInboxShortcuts((list) => {
        if (!Array.isArray(list)) return null;
        for (const entry of list) {
          if (entry && entry.id === SHORTCUT_ID) return entry;
        }
        return null;
      });
      const inbox = useMemo(
        () => deriveInbox(sessions, workspaces, statuses),
        [sessions, workspaces, statuses],
      );
      const now = useNow(30000);
      const uid = useId();
      const [filter, setFilter] = useState('all');
      const [viewMode, setViewMode] = useState('project');
      const [moreLevel, setMoreLevel] = useState(0);
      const [notice, setNotice] = useState(null);
      const [focusRequest, setFocusRequest] = useState(null);
      const rootRef = useRef(null);
      const focusSeq = useRef(0);
      const [settingsOpen, setSettingsOpen] = useState(false);
      const [holdActive, setHoldActive] = useState(false);
      const workspaceLimit = prefs.workspaceLimit;
      const sessionLimit = prefs.sessionLimit;

      const { counts, rows, pending, groups } = inbox;
      const workspacesReady = workspaces.phase === undefined || workspaces.phase === 'ready';
      const syncing = sessions.phase !== 'ready' || !workspacesReady;
      const countFor = (id) => (id === 'all' ? counts.all : counts[id]);
      const showPending = filter === 'all' || filter === 'action';
      // "按最近时间" replaces the grouped view in the "全部" tab with one flat
      // list of every visible main session, ordered by recent activity.
      const timeMode = filter === 'all' && viewMode === 'recent';
      const recentRows = timeMode ? rows : [];
      const isWorkspaceGroup = (group) => group.workspaceId !== null && group.workspaceId !== undefined;
      const workspaceGroups = groups.filter(isWorkspaceGroup);
      const extraGroups = groups.filter((group) => !isWorkspaceGroup(group));
      const needsWorkspaceStep = workspaceGroups.length > workspaceLimit;
      // The "全部" tab reveals content in two steps: first the rest of the
      // DSH workspaces, then the sessions that don't belong to any of them.
      const level = filter === 'all' ? (moreLevel === 0 && !needsWorkspaceStep ? 1 : moreLevel) : 0;
      let shownGroups;
      if (filter === 'action') {
        shownGroups = [];
      } else if (filter === 'all') {
        const visibleWorkspaces = level === 0 ? workspaceGroups.slice(0, workspaceLimit) : workspaceGroups;
        const visibleGroups = level >= 2 ? visibleWorkspaces.concat(extraGroups) : visibleWorkspaces;
        shownGroups = visibleGroups
          .map((group) => ({ group, total: group.rows.length, items: group.rows.slice(0, sessionLimit) }))
          .filter((entry) => entry.items.length > 0);
      } else {
        shownGroups = groups
          .map((group) => {
            const matching = group.rows.filter((row) => row.bucket === filter);
            return { group, total: matching.length, items: matching.slice(0, sessionLimit) };
          })
          .filter((entry) => entry.items.length > 0);
      }
      const moreWorkspaces = filter === 'all' && level === 0 && needsWorkspaceStep;
      const moreSessions = filter === 'all' && level < 2 && extraGroups.length > 0;
      const nextMore = timeMode ? null : (moreWorkspaces ? 'workspaces' : (moreSessions ? 'sessions' : null));
      // While the hold modifier is down, the grouped view numbers the first
      // three cards of the first three workspace groups; the time view numbers
      // its first nine cards in recency order. The pending strip is never
      // numbered.
      const hintTargets = {};
      if (timeMode) {
        recentRows.slice(0, 9).forEach((item, index) => {
          hintTargets[index + 1] = item.id;
        });
      } else {
        shownGroups.forEach((entry, groupIndex) => {
          if (groupIndex >= 3) return;
          entry.items.forEach((item, itemIndex) => {
            if (itemIndex >= 3) return;
            hintTargets[groupIndex * 3 + itemIndex + 1] = item.id;
          });
        });
      }
      const hintSignature = JSON.stringify(hintTargets);
      useEffect(() => {
        if (settingsOpen || typeof window === 'undefined') {
          setHoldActive(false);
          return undefined;
        }
        let targets = {};
        try { targets = JSON.parse(hintSignature); } catch (error) { targets = {}; }
        const modifier = prefs.holdModifier;
        const onKeyDown = (event) => {
          const held = isModifierHeld(event, modifier);
          setHoldActive(held);
          if (!held) return;
          const match = /^(?:Digit|Numpad)([1-9])$/.exec(event.code || '');
          if (!match) return;
          const target = targets[match[1]];
          if (!target) return;
          event.preventDefault();
          openInboxSession(target);
        };
        const onKeyUp = (event) => { setHoldActive(isModifierHeld(event, modifier)) };
        const onBlur = () => { setHoldActive(false) };
        window.addEventListener('keydown', onKeyDown, true);
        window.addEventListener('keyup', onKeyUp, true);
        window.addEventListener('blur', onBlur);
        return () => {
          window.removeEventListener('keydown', onKeyDown, true);
          window.removeEventListener('keyup', onKeyUp, true);
          window.removeEventListener('blur', onBlur);
        };
      }, [settingsOpen, prefs.holdModifier, hintSignature, openInboxSession]);

      // Esc closes the panel while it is showing the session list. On the
      // settings page the SettingsPanel owns Esc and returns to this list.
      useEffect(() => {
        if (settingsOpen || typeof window === 'undefined') return undefined;
        const onKeyDown = (event) => {
          if (event.key !== 'Escape' || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          if (event.defaultPrevented) return;
          event.preventDefault();
          event.stopPropagation();
          closeInboxPanel();
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
      }, [settingsOpen, closeInboxPanel]);

      useEffect(() => {
        if (!notice || notice.kind !== 'ok') return undefined;
        const timer = setTimeout(() => setNotice(null), 5000);
        return () => clearTimeout(timer);
      }, [notice]);

      useEffect(() => {
        if (!focusRequest) return undefined;
        const root = rootRef.current;
        if (!root || typeof root.querySelectorAll !== 'function') return undefined;
        let target = null;
        if (focusRequest.target) {
          // A pending session appears in both the top strip and its workspace
          // group. Group cards render after the strip, so search from the end
          // to keep keyboard focus in the workspace list instead of jumping up.
          const buttons = root.querySelectorAll('.sim-open');
          for (let index = buttons.length - 1; index >= 0; index -= 1) {
            const button = buttons[index];
            if (button && typeof button.getAttribute === 'function' && button.getAttribute('data-sim-open') === focusRequest.target) {
              target = button;
              break;
            }
          }
        }
        if (!target) {
          const buttons = root.querySelectorAll('.sim-filter');
          for (let index = 0; index < buttons.length; index += 1) {
            const button = buttons[index];
            if (button && typeof button.getAttribute === 'function' && button.getAttribute('aria-pressed') === 'true') {
              target = button;
              break;
            }
          }
        }
        if (target && typeof target.focus === 'function') target.focus();
        return undefined;
      }, [focusRequest]);

      const handleMore = () => {
        if (nextMore === 'workspaces') {
          const nextGroup = workspaceGroups[workspaceLimit];
          const target = nextGroup && nextGroup.rows.length > 0 ? nextGroup.rows[0].id : null;
          focusSeq.current += 1;
          setFocusRequest({ target, seq: focusSeq.current });
          setMoreLevel(1);
        } else if (nextMore === 'sessions') {
          const firstExtra = extraGroups[0];
          const target = firstExtra && firstExtra.rows.length > 0 ? firstExtra.rows[0].id : null;
          focusSeq.current += 1;
          setFocusRequest({ target, seq: focusSeq.current });
          setMoreLevel(2);
        }
      };

      const noticeSlot = h('div', { className: 'sim-noticeSlot', role: 'status', 'aria-live': 'polite' },
        notice
          ? h('span', { className: 'sim-notice sim-notice-' + notice.kind },
              h('span', { className: 'sim-noticeDot', 'aria-hidden': true }),
              t(notice.key, notice.params),
            )
          : null,
      );

      const toolbar = h('div', { className: 'sim-toolbar' },
        h('div', { className: 'sim-filters', role: 'group', 'aria-label': t('filters.label') },
          FILTERS.map((entry) => h('button', {
            key: entry.id,
            type: 'button',
            className: 'sim-filter' + (filter === entry.id ? ' sim-filterActive' : ''),
            'aria-pressed': filter === entry.id,
            onClick: () => { setFilter(entry.id); setMoreLevel(0); },
          },
            h('span', null, t(entry.labelKey)),
            h('span', { className: 'sim-filterCount' }, String(countFor(entry.id))),
          )),
        ),
        filter === 'all'
          ? h('div', { className: 'sim-modes', role: 'group', 'aria-label': t('mode.label') },
              VIEW_MODES.map((entry) => h('button', {
                key: entry.id,
                type: 'button',
                className: 'sim-mode' + (viewMode === entry.id ? ' sim-modeActive' : ''),
                'aria-pressed': viewMode === entry.id,
                onClick: () => { setViewMode(entry.id); setMoreLevel(0); },
              }, t(entry.labelKey))),
            )
          : null,
        noticeSlot,
      );

      let body;
      if (rows.length === 0 || syncing) {
        if (syncing) {
          body = h('div', { className: 'sim-empty' },
            h('span', { className: 'sim-emptyIcon', 'aria-hidden': true },
              h(SvgIcon, { size: 22, className: 'sim-spin' }, h('path', { d: 'M12 3.5a8.5 8.5 0 1 1-8.5 8.5' })),
            ),
            h('h2', { className: 'sim-emptyTitle' }, t('loading.sessions')),
          );
        } else {
          body = h('div', { className: 'sim-empty' },
            h('span', { className: 'sim-emptyIcon', 'aria-hidden': true }, h(InboxGlyph, { size: 24 })),
            h('h2', { className: 'sim-emptyTitle' }, t('empty.title')),
            h('p', { className: 'sim-emptyBody' }, t('empty.body')),
          );
        }
      } else {
        const sections = [];
        if (timeMode) {
          const recentHeadingId = 'sim-section-' + uid + '-recent';
          sections.push(h('section', {
            key: 'recent',
            className: 'sim-section',
            'aria-labelledby': recentHeadingId,
          },
            h('div', { className: 'sim-sectionHead' },
              h('h2', { id: recentHeadingId, className: 'sim-sectionTitle' },
                t('recent.title'),
                h('span', { style: VISUALLY_HIDDEN }, ' ' + t('group.countAria', { count: recentRows.length })),
              ),
              h('span', { className: 'sim-sectionCount', 'aria-hidden': true }, String(recentRows.length)),
            ),
            h('div', { className: 'sim-grid' },
              recentRows.map((item, index) => h(SessionCard, {
                key: item.id,
                item,
                now,
                t,
                onOpen: openInboxSession,
                titleId: 'sim-name-' + uid + '-recent-' + index,
                hint: holdActive && index < 9 ? String(index + 1) : null,
              })),
            ),
          ));
        } else if (showPending && (filter === 'action' || pending.length > 0)) {
          const pendingHeadingId = 'sim-section-' + uid + '-pending';
          sections.push(h('section', {
            key: 'pending',
            className: 'sim-pending',
            'aria-labelledby': pendingHeadingId,
          },
            h('div', { className: 'sim-pendingHead' },
              h('h2', { id: pendingHeadingId, className: 'sim-sectionTitle' },
                t('group.action'),
                pending.length > 0
                  ? h('span', { style: VISUALLY_HIDDEN }, ' ' + t('group.countAria', { count: pending.length }))
                  : null,
              ),
              pending.length > 0
                ? h('span', { className: 'sim-sectionCount', 'aria-hidden': true }, String(pending.length))
                : null,
            ),
            pending.length === 0
              ? h('p', { className: 'sim-sectionEmpty' }, t('empty.section'))
              : h('div', { className: 'sim-grid' },
                  pending.map((item, index) => h(SessionCard, {
                    key: item.id,
                    item,
                    now,
                    t,
                    onOpen: openInboxSession,
                    titleId: 'sim-name-' + uid + '-pending-' + index,
                  })),
                ),
          ));
        }
        if (!timeMode) shownGroups.forEach((entry, groupIndex) => {
          const { group, total, items } = entry;
          const headingId = 'sim-section-' + uid + '-g' + groupIndex;
          const groupLabel = group.name || (group.titleKey ? t(group.titleKey) : t('workspace.none'));
          const canCreate = typeof startInboxSession === 'function'
            && group.workspaceId !== null && group.workspaceId !== undefined;
          sections.push(h('section', { key: group.key, className: 'sim-section', 'aria-labelledby': headingId },
            h('div', { className: 'sim-sectionHead' },
              h('h2', { id: headingId, className: 'sim-sectionTitle', title: groupLabel },
                groupLabel,
                h('span', { style: VISUALLY_HIDDEN }, ' ' + t('group.countAria', { count: total })),
              ),
              h('span', { className: 'sim-sectionCount', 'aria-hidden': true }, String(total)),
              canCreate
                ? h('div', { className: 'sim-sectionActions' },
                    h('button', {
                      type: 'button',
                      className: 'sim-newSession',
                      'aria-label': t('group.newSessionAria', { name: groupLabel }),
                      title: t('group.newSession'),
                      onClick: () => startInboxSession(group.workspaceId),
                    }, h(NewChatGlyph, { size: 14 })),
                  )
                : null,
            ),
            h('div', { className: 'sim-row', role: 'group', 'aria-label': groupLabel },
              items.map((item, index) => h(SessionCard, {
                key: item.id,
                item,
                now,
                t,
                onOpen: openInboxSession,
                titleId: 'sim-name-' + uid + '-g' + groupIndex + '-' + index,
                hint: holdActive && groupIndex < 3 && index < 3
                  ? String(groupIndex * 3 + index + 1)
                  : null,
              })),
            ),
          ));
        });
        if (sections.length === 0 && !nextMore) {
          sections.push(h('p', { key: 'empty', className: 'sim-sectionEmpty' }, t('empty.section')));
        }
        const moreLabel = nextMore === 'workspaces'
          ? t('more.workspaces')
          : (nextMore === 'sessions' ? t('more.sessions') : null);
        body = h('div', { className: 'sim-body' },
          sections,
          nextMore
            ? h('div', { className: 'sim-more' },
                h('button', {
                  type: 'button',
                  className: 'sim-moreBtn',
                  title: nextMore === 'sessions' ? t('more.sessionsTitle') : undefined,
                  onClick: handleMore,
                }, moreLabel),
              )
            : null,
        );
      }

      const settingsBody = h('div', { className: 'sim-settingsBody' },
        noticeSlot,
        h(SettingsPanel, {
          t,
          prefs,
          shortcutEntry,
          platform: inboxShortcutPlatform,
          shortcutsAvailable: inboxShortcutsAvailable !== false,
          setInboxShortcut,
          resetInboxShortcut,
          updateInboxPrefs,
          inboxSetRecording,
          onExit: () => { setSettingsOpen(false); },
          onNotice: (kind, key, params) => { setNotice({ kind, key, params: params || {} }); },
        }),
      );
      const holdHint = !settingsOpen
        ? h('p', { className: 'sim-holdHint' }, t('hint.hold', {
            key: modifierDisplayName(prefs.holdModifier, inboxShortcutPlatform),
          }))
        : null;

      return h('div', { className: 'sim-page', ref: rootRef },
        h('style', null, CSS),
        h('div', { className: 'sim-inner' },
          h('header', { className: 'sim-head' },
            h('div', { className: 'sim-headText' },
              h('h1', { className: 'sim-title' }, t(settingsOpen ? 'settings.title' : 'page.title')),
              h('p', { className: 'sim-subtitle' }, settingsOpen
                ? t('settings.desc')
                : t('page.subtitle', {
                    attention: counts.attention,
                    running: counts.running,
                  })),
            ),
            h('button', {
              type: 'button',
              className: 'sim-settingsBtn',
              'aria-label': t(settingsOpen ? 'settings.close' : 'settings.open'),
              title: t(settingsOpen ? 'settings.close' : 'settings.open'),
              'aria-pressed': settingsOpen,
              onClick: () => {
                setSettingsOpen((open) => !open);
                setHoldActive(false);
                setNotice(null);
              },
            }, h(GearGlyph)),
          ),
          settingsOpen ? null : toolbar,
          settingsOpen ? settingsBody : body,
          settingsOpen ? null : holdHint,
          h('p', { className: 'sim-scope' }, t('scope.note')),
        ),
      );
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'workspaces', 'uiSession', 'uiSession:sessionStatus', 'uiWorkspace', 'layout'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICTIONARIES), 'session-inbox: dictionaries');
        const t = ctx.locale.bind(NS);
        const prefs = createPrefsStore();
        const activePanel = () => {
          const info = ctx.layout.panelInfo && ctx.layout.panelInfo.getSnapshot();
          return info ? info.activePanelId : null;
        };
        let lastPanelId = activePanel();
        if (lastPanelId === PANEL_ID) lastPanelId = null;
        ctx.effect(() => {
          const info = ctx.layout.panelInfo;
          if (!info || typeof info.subscribe !== 'function') return undefined;
          return info.subscribe(() => {
            const active = activePanel();
            if (active !== PANEL_ID) lastPanelId = active;
          });
        }, 'session-inbox: remember previous panel');
        const openPanel = () => { ctx.layout.selectPanel(PANEL_ID); };
        const closePanel = () => {
          const target = lastPanelId === PANEL_ID ? null : lastPanelId;
          try {
            ctx.layout.selectPanel(target);
          } catch (error) {
            ctx.layout.selectPanel(null);
          }
        };
        const togglePanel = () => {
          if (activePanel() === PANEL_ID) closePanel();
          else openPanel();
        };

        const shortcutCatalog = createArrayStore([]);
        const detectedPlatform = detectPlatform();
        let shortcutService = null;
        ctx.inject(['shortcuts'], (scope) => {
          const service = scope.shortcuts;
          shortcutService = service;
          const syncCatalog = () => {
            try {
              const list = service.catalog && typeof service.catalog.getSnapshot === 'function'
                ? service.catalog.getSnapshot()
                : [];
              shortcutCatalog.publish(Array.isArray(list) ? list : []);
            } catch (error) {
              shortcutCatalog.publish([]);
            }
          };
          syncCatalog();
          scope.effect(() => {
            const catalog = service.catalog;
            if (!catalog || typeof catalog.subscribe !== 'function') {
              return () => { shortcutService = null; shortcutCatalog.publish([]); };
            }
            const off = catalog.subscribe(syncCatalog);
            return () => {
              try { if (typeof off === 'function') off(); } catch (error) { /* ignore */ }
              shortcutService = null;
              shortcutCatalog.publish([]);
            };
          }, 'session-inbox: shortcut catalog');
          scope.effect(() => service.register({
            id: SHORTCUT_ID,
            label: () => t('shortcut.open'),
            aliases: [],
            defaults: {
              'desktop:macos': { code: 'KeyL', modifiers: ['primary'] },
              'desktop:windows': { code: 'KeyL', modifiers: ['primary'] },
              'desktop:linux': { code: 'KeyL', modifiers: ['primary'] },
            },
            regions: ['page', 'editable', 'terminal'],
            modals: [],
            resolve: () => ({ status: 'handled', run: togglePanel }),
          }), 'session-inbox: open shortcut');
        });

        const saveShortcutEdit = async (edit) => {
          const service = shortcutService;
          if (!service || typeof service.edit !== 'function') return false;
          for (let attempt = 0; attempt < 2; attempt += 1) {
            try {
              const snapshot = service.config.getSnapshot();
              const result = await service.edit(edit, snapshot.revision);
              if (result && result.status === 'saved') return true;
              if (result && result.status === 'stale') continue;
              return false;
            } catch (error) {
              return false;
            }
          }
          return false;
        };

        const setRecording = (active) => {
          const service = shortcutService;
          if (!service || typeof service.recording !== 'function') return undefined;
          try {
            const result = service.recording(active);
            if (result && typeof result.catch === 'function') result.catch(() => {});
            return result;
          } catch (error) {
            return undefined;
          }
        };

        const dataInject = () => ({
          hooks: {
            inboxSessions: ctx.sessions.list,
            inboxWorkspaces: ctx.workspaces.list,
            inboxStatuses: ctx.uiSession.sessionStatus,
            inboxPrefs: prefs,
            inboxShortcuts: shortcutCatalog,
          },
          openInboxSession: (sessionId) => ctx.uiWorkspace.openSession(sessionId),
          startInboxSession: (workspaceId) => ctx.uiWorkspace.startSession(workspaceId),
          setInboxShortcut: (binding) => saveShortcutEdit({ type: 'set', id: SHORTCUT_ID, binding }),
          resetInboxShortcut: () => saveShortcutEdit({ type: 'reset', id: SHORTCUT_ID }),
          updateInboxPrefs: (patch) => { prefs.update(patch); },
          inboxShortcutPlatform: (shortcutService && shortcutService.platform) || detectedPlatform,
          inboxShortcutsAvailable: shortcutService !== null,
          inboxSetRecording: setRecording,
          closeInboxPanel: closePanel,
        });

        ctx.slots.inject('sidebar.workspaces.header.action', () => ctx.slots.register({
          name: 'sidebar.workspaces.header.action',
          id: PANEL_ID,
          order: 0,
          locale: NS,
          label: () => t('nav.label'),
          inject: () => ({ openInboxPanel: togglePanel }),
        }, WorkspaceHeaderButton));

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: dataInject,
        }, SessionInboxPanel));
      },
    };
  },
});
