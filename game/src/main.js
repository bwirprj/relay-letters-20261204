// Relay Letters: the screen flow and the clock.
import { OPENERS } from './word-list.js';
import { checkStep, TARGET_LENGTH, START_SECONDS, START_HEARTS } from './rules.js';

const el = (id) => document.getElementById(id);
const screens = ['how', 'play', 'end'];
const state = {
  opener: '', chain: [], hearts: START_HEARTS, seconds: START_SECONDS,
  timer: null, running: false,
};

function show(name) {
  screens.forEach((s) => el(`screen-${s}`).classList.toggle('hidden', s !== name));
}

function randomOpener() {
  return OPENERS[Math.floor(Math.random() * OPENERS.length)];
}

function render() {
  el('chain-count').textContent = `${state.chain.length} / ${TARGET_LENGTH}`;
  el('time-value').textContent = String(state.seconds);
  el('hearts').textContent = '\u2665'.repeat(state.hearts) + '\u2661'.repeat(START_HEARTS - state.hearts);
  const last = state.chain[state.chain.length - 1] || state.opener;
  el('current-word').textContent = last.toUpperCase();
  el('chain').innerHTML = state.chain.map((w, i) => `<span class="chain-chip ${i === state.chain.length - 1 ? 'active' : ''}">${w}</span>`).join('');
}

function feedback(text, bad) {
  const box = el('feedback');
  box.textContent = text;
  box.classList.toggle('bad', !!bad);
}

function stopClock() {
  if (state.timer) clearInterval(state.timer);
  state.timer = null;
  state.running = false;
}

function finish(won) {
  stopClock();
  el('end-title').textContent = won ? 'Relay complete' : 'The relay ended';
  el('end-line').textContent = won
    ? `Four words, four borrowed letters, ${state.seconds} seconds to spare.`
    : (state.hearts <= 0 ? 'Three wrong steps. The chain stops here.' : 'Time ran out before the fourth word.');
  const chain = [state.opener, ...state.chain];
  el('final-chain').innerHTML = chain.map((w, i) => {
    const letters = i === 0 ? w : w.split('').map((c) => c).join('');
    return `${i ? '<b>&rarr;</b>' : ''}<span>${letters}</span>`;
  }).join('') + `<em>${state.chain.length} steps</em>`;
  el('end-stats').textContent = `${state.chain.length} / ${TARGET_LENGTH} words linked - ${START_SECONDS - state.seconds} seconds used - ${state.hearts} hearts left`;
  show('end');
}

function start() {
  state.opener = randomOpener();
  state.chain = [];
  state.hearts = START_HEARTS;
  state.seconds = START_SECONDS;
  el('guess').value = '';
  render();
  feedback('Borrow one letter from the word above. Bring in two new ones.');
  show('play');
  el('guess').focus();
  stopClock();
  state.running = true;
  state.timer = setInterval(() => {
    if (!state.running) return;
    state.seconds -= 1;
    el('time-value').textContent = String(state.seconds);
    if (state.seconds <= 0) finish(false);
  }, 1000);
}

function submitGuess(event) {
  event.preventDefault();
  if (!state.running) return;
  const word = el('guess').value.trim().toLowerCase();
  const previous = state.chain[state.chain.length - 1] || state.opener;
  const verdict = checkStep(previous, word, [state.opener, ...state.chain]);
  if (!verdict.ok) {
    state.hearts -= 1;
    feedback(verdict.reason, true);
    render();
    if (state.hearts <= 0) finish(false);
    return;
  }
  state.chain.push(word);
  render();
  feedback(verdict.ok && verdict.reason);
  el('guess').value = '';
  el('guess').focus();
  if (state.chain.length >= TARGET_LENGTH) finish(true);
}

function buildKeypad() {
  el('keypad').innerHTML = 'abcdefghijklmnopqrstuvwxyz'.split('').map((c) => `<button type="button" data-letter="${c}">${c}</button>`).join('') + '<button type="button" data-letter="del">&larr;</button>';
  el('keypad').addEventListener('click', (e) => {
    const key = e.target.getAttribute('data-letter');
    if (!key) return;
    const input = el('guess');
    input.value = key === 'del' ? input.value.slice(0, -1) : input.value + key;
    input.focus();
  });
}

el('start-btn').addEventListener('click', start);
el('again-btn').addEventListener('click', start);
el('guess-form').addEventListener('submit', submitGuess);
buildKeypad();
show('how');
