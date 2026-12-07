'use strict';
/* Entry point. The code lives in js/ (ES modules); this file only holds the version (read by the update check) and wires things up. */
import { $ } from './js/dom.js';
import './js/zxing.js';
import { applyLang } from './js/i18n.js';
import { applyTheme } from './js/theme.js';
import { initUpdate, checkUpdate } from './js/update.js';
import './js/pipeline.js';
import './js/output.js';
import './js/reset.js';
import './js/live.js';
import './js/settings.js';

const VERSION = '1.2.6';
$('ver').textContent = VERSION; $('ver2').textContent = VERSION;
initUpdate(VERSION);

applyTheme();
applyLang();
checkUpdate(); // silent background check on start: shows a dot on the gear if an update exists

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
