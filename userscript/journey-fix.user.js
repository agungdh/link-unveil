// ==UserScript==
// @name         Link Unveil — Journey Gate Fix
// @namespace    https://github.com/agungdh/link-unveil
// @version      1.0.0
// @description  Neutralises the ShrinkMe-style "Click to verify" journey gate by forcing its adblock mode off before the page script runs.
// @match        *://*/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

/*
 * Why this works
 * --------------
 * The journey page script reads the attribute once and keeps it in a closure:
 *
 *   var adblockMode = root.getAttribute('data-adblock') || 'off';
 *   var blocked = false;
 *   ...
 *   startBtn.addEventListener('click', function () {
 *     if (blocked && 'block' === adblockMode) return;   // <-- dead button
 *     ...
 *   });
 *
 * When its probe detects an ad blocker it sets `blocked = true` and shows the
 * overlay. Removing the overlay does NOT reset that closure variable, so the
 * "Click to verify" button keeps returning early and does nothing.
 *
 * Forcing `data-adblock` to "off" makes the page skip the whole detection
 * block, so `blocked` never becomes true and the button behaves normally.
 *
 * Requires a reload after installing (the script runs at document-start).
 */

(function () {
  'use strict';

  var originalGetAttribute = Element.prototype.getAttribute;

  Element.prototype.getAttribute = function (name) {
    if (name === 'data-adblock' && this.id === 'j-journey') {
      return 'off';
    }
    return originalGetAttribute.call(this, name);
  };

  // Optional: keep the first button press from opening the sponsor tab.
  document.addEventListener('DOMContentLoaded', function () {
    var start = document.getElementById('j-start');
    var next = document.getElementById('j-next');
    if (start) start.removeAttribute('data-links');
    if (next) next.removeAttribute('data-links');
  });
})();
