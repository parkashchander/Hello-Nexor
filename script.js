// Basic browser voice assistant using Web Speech API.
// WARNING: SpeechRecognition may not work in non-Chromium browsers.

const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const transcriptEl = document.getElementById('transcript');
const responseEl = document.getElementById('response');
const wakeWordInput = document.getElementById('wakeWord');

let recognition;
let listening = false;
let active = false; // turns true when wake word recognized

// Setup SpeechRecognition (cross-browser)
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SpeechRecognition) {
  transcriptEl.textContent = 'SpeechRecognition not supported in this browser. Use Chrome/Edge.';
} else {
  recognition = new SpeechRecognition();
  recognition.lang = 'en-IN'; // change to 'hi-IN' for Hindi
  recognition.interimResults = true;
  recognition.continuous = true;

  recognition.onresult = (event) => {
    const last = event.results[event.results.length - 1];
    const text = last[0].transcript.trim();
    transcriptEl.textContent = text;

    // wake-word detection (simple)
    const wakeWord = wakeWordInput.value.toLowerCase();
    if (!active && text.toLowerCase().includes(wakeWord)) {
      active = true;
      speak("Yes, I'm listening. What's your command?");
      responseEl.textContent = "Wake word detected — waiting for command...";
      return;
    }

    if (active && last.isFinal) {
      handleCommand(text);
      active = false; // require wake-word again (safer)
    }
  };

  recognition.onerror = (e) => {
    console.error('Recognition error', e);
  };

  recognition.onend = () => {
    listening = false;
    startBtn.disabled = false;
    stopBtn.disabled = true;
  };
}

// Start/stop buttons
startBtn.onclick = () => {
  if (!recognition) return;
  recognition.start();
  listening = true;
  startBtn.disabled = true;
  stopBtn.disabled = false;
  transcriptEl.textContent = 'Listening... say wake word: ' + wakeWordInput.value;
};

stopBtn.onclick = () => {
  if (!recognition) return;
  recognition.stop();
};

// Text-to-speech helper
function speak(text) {
  if (!window.speechSynthesis) {
    responseEl.textContent = 'TTS not supported.';
    return;
  }
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-IN'; // change to 'hi-IN' for Hindi voice
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
  responseEl.textContent = text;
}

// Very simple command handler
function handleCommand(text) {
  const lower = text.toLowerCase();
  // security demo: check access code phrase
  if (lower.includes('access code')) {
    if (lower.includes('nx501')) {
      speak('Access granted. How can I help?');
      return;
    } else {
      speak('Access denied. Invalid code.');
      return;
    }
  }

  if (lower.includes('time')) {
    const now = new Date();
    const t = now.toLocaleTimeString();
    speak('Current time is ' + t);
    return;
  }

  if (lower.includes('your name') || lower.includes('who are you')) {
    speak("I'm Nexor — your personal assistant prototype.");
    return;
  }

  // fallback
  speak("I heard: " + text + ". I can answer time, access code, or my name. Later we'll add LLM access.");
}
