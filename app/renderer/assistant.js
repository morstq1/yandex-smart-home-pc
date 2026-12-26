'use strict';

const api = window.yandexHome;
const chat = document.querySelector('#chat');
const input = document.querySelector('#input');
const orb = document.querySelector('#orb');
const statusEl = document.querySelector('#status');
const micBtn = document.querySelector('#micBtn');
let busy = false;
let recorder = null;
let chunks = [];

function addMessage(text, who) {
  const el = document.createElement('div');
  el.className = `msg msg--${who}`;
  el.textContent = text;
  chat.append(el);
  chat.scrollTop = chat.scrollHeight;
  return el;
}

function speak(text) {
  try {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ru-RU';
    utterance.rate = 1.02;
    const voice = speechSynthesis.getVoices().find((v) => /^ru/i.test(v.lang));
    if (voice) utterance.voice = voice;
    speechSynthesis.speak(utterance);
  } catch {}
}

async function ask(text, { voice = false } = {}) {
  const clean = String(text || '').trim();
  if (!clean || busy) return;
  busy = true;
  addMessage(clean, 'user');
  input.value = '';
  orb.classList.add('is-thinking');
  statusEl.textContent = 'Думаю…';
  try {
    const result = await api.assistantAsk(clean);
    addMessage(result.reply, 'alice');
    if (voice) speak(result.reply);
    statusEl.textContent = 'Слушаю команды дому · Ctrl+Alt+A';
  } catch (error) {
    const message = String(error?.message || 'Что-то пошло не так.').replace(/^Error invoking remote method '[^']+':\s*(Error:\s*)?/, '');
    addMessage(message, 'alice');
    statusEl.textContent = 'Слушаю команды дому · Ctrl+Alt+A';
  } finally {
    busy = false;
    orb.classList.remove('is-thinking');
    input.focus();
  }
}

document.querySelector('#composer').addEventListener('submit', (event) => {
  event.preventDefault();
  ask(input.value);
});
document.querySelector('#chips').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) ask(button.textContent);
});
document.querySelector('#closeBtn').addEventListener('click', () => api.assistantHide());

const memoryPanel = document.querySelector('#memoryPanel');
async function refreshMemory() {
  const facts = await api.assistantMemory();
  const list = document.querySelector('#memoryList');
  list.innerHTML = '';
  if (!facts.length) {
    const li = document.createElement('li');
    li.textContent = 'Пока пусто.';
    list.append(li);
  }
  for (const fact of facts) {
    const li = document.createElement('li');
    li.textContent = fact;
    list.append(li);
  }
}
document.querySelector('#memoryBtn').addEventListener('click', async () => {
  memoryPanel.hidden = !memoryPanel.hidden;
  if (!memoryPanel.hidden) await refreshMemory();
});
document.querySelector('#memoryClear').addEventListener('click', async () => {
  await api.assistantForgetAll();
  await refreshMemory();
  addMessage('Хорошо, я всё забыла.', 'alice');
});

async function toggleRecording() {
  if (recorder && recorder.state === 'recording') {
    recorder.stop();
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    chunks = [];
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
    recorder.onstop = async () => {
      stream.getTracks().forEach((track) => track.stop());
      micBtn.classList.remove('is-recording');
      orb.classList.remove('is-listening');
      const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
      if (blob.size < 1200) { statusEl.textContent = 'Не расслышала — попробуйте ещё раз'; return; }
      statusEl.textContent = 'Распознаю…';
      try {
        const buffer = await blob.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        const text = await api.assistantTranscribe(btoa(binary), blob.type);
        if (text) ask(text, { voice: true });
        else statusEl.textContent = 'Не расслышала — попробуйте ещё раз';
      } catch (error) {
        const message = String(error?.message || 'Голос не распознался.').replace(/^Error invoking remote method '[^']+':\s*(Error:\s*)?/, '');
        addMessage(message, 'alice');
        statusEl.textContent = 'Слушаю команды дому · Ctrl+Alt+A';
      }
    };
    recorder.start();
    micBtn.classList.add('is-recording');
    orb.classList.add('is-listening');
    statusEl.textContent = 'Слушаю… нажмите микрофон, чтобы закончить';
  } catch {
    addMessage('Не удалось включить микрофон. Разрешите доступ к микрофону для приложения в Windows.', 'alice');
  }
}
micBtn.addEventListener('click', toggleRecording);

// Hands-free conversation: listen -> silence -> transcribe -> answer aloud -> listen again.
let talking = false;
let talkStream = null;
const talkBtn = document.querySelector('#talkBtn');

function speakAndWait(text) {
  return new Promise((resolve) => {
    try {
      if (!('speechSynthesis' in window)) return resolve();
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ru-RU';
      utterance.rate = 1.02;
      const voice = speechSynthesis.getVoices().find((v) => /^ru/i.test(v.lang));
      if (voice) utterance.voice = voice;
      utterance.onend = resolve;
      utterance.onerror = resolve;
      speechSynthesis.speak(utterance);
      setTimeout(resolve, Math.min(30000, 2500 + text.length * 90));
    } catch { resolve(); }
  });
}

async function talkOnce() {
  const stream = talkStream;
  const chunksLocal = [];
  const rec = new MediaRecorder(stream);
  const audioCtx = new AudioContext();
  const analyser = audioCtx.createAnalyser();
  audioCtx.createMediaStreamSource(stream).connect(analyser);
  const data = new Uint8Array(analyser.fftSize);
  let heardVoice = false;
  let silentMs = 0;
  const started = Date.now();
  const done = new Promise((resolve) => { rec.onstop = resolve; });
  rec.ondataavailable = (event) => { if (event.data.size) chunksLocal.push(event.data); };
  rec.start();
  orb.classList.add('is-listening');
  statusEl.textContent = 'Разговор: слушаю…';
  while (talking && Date.now() - started < 30000) {
    analyser.getByteTimeDomainData(data);
    let sum = 0;
    for (const v of data) sum += Math.abs(v - 128);
    const level = sum / data.length;
    if (level > 4) { heardVoice = true; silentMs = 0; }
    else if (heardVoice) {
      silentMs += 120;
      if (silentMs >= 1100) break;
    }
    await new Promise((r) => setTimeout(r, 120));
  }
  if (rec.state === 'recording') rec.stop();
  await done;
  audioCtx.close().catch(() => {});
  orb.classList.remove('is-listening');
  if (!talking || !heardVoice) return;
  const blob = new Blob(chunksLocal, { type: rec.mimeType || 'audio/webm' });
  if (blob.size < 1200) return;
  statusEl.textContent = 'Разговор: думаю…';
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  const text = await api.assistantTranscribe(btoa(binary), blob.type);
  if (!text || !talking) return;
  addMessage(text, 'user');
  const result = await api.assistantAsk(text);
  addMessage(result.reply, 'alice');
  await speakAndWait(result.reply);
}

async function toggleTalk() {
  if (talking) {
    talking = false;
    talkBtn.classList.remove('is-recording');
    talkStream?.getTracks().forEach((t) => t.stop());
    talkStream = null;
    speechSynthesis?.cancel();
    statusEl.textContent = 'Слушаю команды дому · Ctrl+Alt+A';
    addMessage('Разговор закончили. Я рядом по Ctrl+Alt+A.', 'alice');
    return;
  }
  try {
    talkStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    addMessage('Не удалось включить микрофон. Разрешите доступ к микрофону для приложения в Windows.', 'alice');
    return;
  }
  talking = true;
  talkBtn.classList.add('is-recording');
  addMessage('Разговариваем. Просто говорите — я отвечу голосом. Нажмите кнопку разговора ещё раз, чтобы закончить.', 'alice');
  try {
    while (talking) await talkOnce();
  } catch (error) {
    const message = String(error?.message || 'Разговор прервался.').replace(/^Error invoking remote method '[^']+':\s*(Error:\s*)?/, '');
    addMessage(message, 'alice');
    if (talking) toggleTalk();
  }
}
talkBtn.addEventListener('click', toggleTalk);
// Phone button: voice conversation right in this chat, no external site.
document.querySelector('#callBtn').addEventListener('click', toggleTalk);
api.onAssistantStartTalk?.(() => { if (!talking) toggleTalk(); });

addMessage('Привет! Я ваша Алиса в этом приложении. Могу включать свет и устройства, запускать сценарии, запоминать важное и отвечать голосом. Скажите, например: «включи свет в кухне» или «запомни, что я люблю тёплый свет».', 'alice');
input.focus();
