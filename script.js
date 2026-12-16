/* ---------- 1. Checklist (saved on the visitor's device) ---------- */
const boxes = document.querySelectorAll('#checklist input');

function loadChecks() {
  try { return JSON.parse(localStorage.getItem('packsmart-checks')) || []; }
  catch { return []; }
}
function saveChecks() {
  try {
    localStorage.setItem('packsmart-checks', JSON.stringify([...boxes].map(b => b.checked)));
  } catch { /* storage is blocked, the checklist still works */ }
}
function updateProgress() {
  const done = [...boxes].filter(b => b.checked).length;
  document.getElementById('packedCount').textContent = done;
  document.getElementById('totalCount').textContent = boxes.length;
  document.getElementById('progressBar').style.width = (done / boxes.length * 100) + '%';
}

const saved = loadChecks();
boxes.forEach((box, i) => {
  box.checked = !!saved[i];
  box.addEventListener('change', () => { saveChecks(); updateProgress(); });
});
document.getElementById('resetList').addEventListener('click', () => {
  boxes.forEach(b => b.checked = false);
  saveChecks();
  updateProgress();
});
updateProgress();


/* ---------- 2. Quiz ----------
   To change a question, edit the text here.
   "correct" is the position of the right answer, counting from 0. */
const questions = [
  { q: 'What should you do before you start picking clothes?',
    answers: ['Buy a bigger suitcase', 'Check how long you\'re going, the weather and your plans', 'Pack all your shoes'],
    correct: 1, why: 'Your trip decides what you need. Start there.' },
  { q: 'What\'s the best way to pack a t-shirt and save space?',
    answers: ['Roll it tightly', 'Ball it up', 'Leave it on a hanger'],
    correct: 0, why: 'A tight roll takes up less room and is easy to line up in the bag.' },
  { q: 'Where should your shoes go in a rolling suitcase?',
    answers: ['On the very top', 'In the middle', 'At the bottom, near the wheels'],
    correct: 2, why: 'Heavy items near the wheels keep the suitcase from tipping.' },
  { q: 'For a U.S. flight, what\'s the standard size limit for a bottle of shampoo in your carry-on?',
    answers: ['8 oz', '3.4 oz', 'There is no limit'],
    correct: 1, why: 'That\'s the "3" in the 3-1-1 rule: 3.4 oz (100 ml) or less.' },
  { q: 'Where does your power bank go?',
    answers: ['In your checked bag', 'In your carry-on', 'Either one'],
    correct: 1, why: 'Spare lithium batteries, including power banks, must be in your carry-on.' }
];

const quiz = document.getElementById('quiz');
let current = 0, score = 0;

function showQuestion() {
  const item = questions[current];
  quiz.innerHTML = `
    <div>Question ${current + 1} of ${questions.length}</div>
    <h3>${item.q}</h3>
    ${item.answers.map((a, i) => `<button class="answer" data-i="${i}">${a}</button>`).join('')}
  `;
  quiz.querySelectorAll('.answer').forEach(btn =>
    btn.addEventListener('click', () => checkAnswer(Number(btn.dataset.i))));
}

function checkAnswer(choice) {
  const item = questions[current];
  const buttons = quiz.querySelectorAll('.answer');
  buttons.forEach(b => b.disabled = true);
  buttons[item.correct].classList.add('right');
  if (choice === item.correct) score++;
  else buttons[choice].classList.add('wrong');

  const last = current === questions.length - 1;
  quiz.insertAdjacentHTML('beforeend', `
    <p class="feedback"><strong>${choice === item.correct ? 'Correct!' : 'Not quite.'}</strong> ${item.why}</p>
    <button class="btn btn-ink" id="next">${last ? 'See my score' : 'Next question'}</button>
  `);
  document.getElementById('next').addEventListener('click', () => {
    current++;
    last ? showScore() : showQuestion();
  });
}

function showScore() {
  const message = score === questions.length ? 'You\'re a PackSmart pro.'
    : score >= 3 ? 'Nice work. You\'re almost ready to fly.'
    : 'Go back through the tutorial and give it another shot.';
  quiz.innerHTML = `
    <h3>You got ${score} out of ${questions.length}</h3>
    <p>${message}</p>
    <button class="btn btn-ink" id="again">Try again</button>
  `;
  document.getElementById('again').addEventListener('click', () => {
    current = 0; score = 0; showQuestion();
  });
}
showQuestion();


/* ---------- 3. Show the video and audio once the files exist ---------- */
['video', 'audio'].forEach(id => {
  const player = document.getElementById(id);
  const slot = document.querySelector(`[data-for="${id}"]`);
  const show = () => { player.hidden = false; slot.hidden = true; };
  player.addEventListener('loadedmetadata', show);
  if (player.readyState >= 1) show();
});


/* ---------- 4. Close the phone menu after tapping a link ---------- */
document.querySelectorAll('#menu .nav-link').forEach(link =>
  link.addEventListener('click', () => {
    const menu = document.getElementById('menu');
    if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  }));


/* ---------- 5. PWA: register the service worker ---------- */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .catch(err => console.log('Service worker failed:', err));
  });
}


/* ---------- 6. PWA: the "Install app" button ----------
   Chrome and Edge fire this event when the site can be installed. */
let installEvent = null;
const installBtn = document.getElementById('installBtn');

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installEvent = event;
  installBtn.hidden = false;
});
installBtn.addEventListener('click', async () => {
  if (!installEvent) return;
  installEvent.prompt();
  await installEvent.userChoice;
  installEvent = null;
  installBtn.hidden = true;
});
window.addEventListener('appinstalled', () => { installBtn.hidden = true; });
