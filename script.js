const questionBank = [
  { id:1, text:"Which language is primarily used for styling web pages?", options:["HTML","Python","CSS","C++"], correctIndex:2 },
  { id:2, text:"HTML stands for?", options:["HyperText Markup Language","HighText Machine Language","Home Tool Markup Language","Hyper Transfer Mark Language"], correctIndex:0 },
  { id:3, text:"Which tag is used to link an external CSS file?", options:["<style>","<link>","<css>","<script>"], correctIndex:1 },
  { id:4, text:"Which property changes text color in CSS?", options:["background-color","font-size","color","text"], correctIndex:2 },
  { id:5, text:"Which JavaScript method is used to write to console?", options:["print()","console.log()","write()","log.console()"], correctIndex:1 },
  { id:6, text:"What does CSS stand for?", options:["Color Style Sheet","Cascading Style Sheets","Code Style System","Creative Sheet System"], correctIndex:1 },
  { id:7, text:"Which attribute is used to add inline CSS?", options:["style","css","inline","design"], correctIndex:0 },
  { id:8, text:"How do you create a function in JavaScript?", options:["function = myFunc()","function myFunc()","create.myFunc()","def myFunc()"], correctIndex:1 },
  { id:9, text:"Which symbol is used for comments in JavaScript?", options:["//","#","<!-- -->","**"], correctIndex:0 },
  { id:10, text:"Which CSS property controls the size of text?", options:["text-size","font-style","font-size","size"], correctIndex:2 },
  { id:11, text:"How can we include JS in HTML?", options:["<script>","<javascript>","<js>","<code>"], correctIndex:0 },
  { id:12, text:"Which method selects an element by ID in JS?", options:["getElementByClass","querySelectorAll","getElementById","selectId"], correctIndex:2 },
  { id:13, text:"Which CSS property adds space **inside** an element border?", options:["padding","margin","spacing","indent"], correctIndex:0 },
  { id:14, text:"Which HTML tag creates a hyperlink?", options:["<link>","<href>","<a>","<url>"], correctIndex:2 },
  { id:15, text:"Which value is NOT a valid position in CSS?", options:["absolute","relative","fixed","vertical"], correctIndex:3 }
];
const TOTAL_TO_ASK = 15; 
let selectedQuestionIndexes = []; 
let current = 0;                 
let userAnswers = [];          
let timerEnabled = true;
let durationSeconds = 20 * 60;   
let timerInterval = null;
let secondsLeft = durationSeconds;


const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');

const startBtn = document.getElementById('start-btn');
const enableTimerSelect = document.getElementById('enable-timer');
const timeMinutesInput = document.getElementById('time-minutes');

const qNumber = document.getElementById('q-number');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const submitBtn = document.getElementById('submit-btn');
const timerDisplay = document.getElementById('timer-display');

const resultSummary = document.getElementById('result-summary');
const detailedResults = document.getElementById('detailed-results');
const retakeBtn = document.getElementById('retake-btn');
const startOverBtn = document.getElementById('start-over-btn');


function pickRandomIndexes(total, pick) {
  const arr = Array.from({length: total}, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, pick);
}

function formatTime(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}


function renderQuestion(index) {
  const bankIndex = selectedQuestionIndexes[index];
  const q = questionBank[bankIndex];
  qNumber.textContent = `Q${index + 1} of ${TOTAL_TO_ASK}`;
  questionText.textContent = q.text;

  optionsContainer.innerHTML = '';
  q.options.forEach((opt, idx) => {
    const id = `opt-${index}-${idx}`;
    const isChecked = userAnswers[index] === idx;
    const label = document.createElement('label');
    label.className = 'list-group-item option-label';
    label.setAttribute('for', id);
    label.innerHTML = `
      <input type="radio" name="option-${index}" id="${id}" value="${idx}" ${isChecked ? 'checked' : ''} />
      <span>${String.fromCharCode(65 + idx)}. ${opt}</span>
    `;
    label.addEventListener('click', () => {
      userAnswers[index] = idx;
      renderQuestion(index);
    });
    optionsContainer.appendChild(label);
  });

  prevBtn.disabled = index === 0;
  nextBtn.disabled = index === (TOTAL_TO_ASK - 1);
}

function renderResults() {
  let correct = 0;
  let attempted = 0;
  for (let i = 0; i < TOTAL_TO_ASK; i++) {
    const sel = userAnswers[i];
    if (sel !== null) attempted++;
    const bankIndex = selectedQuestionIndexes[i];
    const q = questionBank[bankIndex];
    if (sel === q.correctIndex) correct++;
  }

  const wrong = attempted - correct;
  const unattempted = TOTAL_TO_ASK - attempted;
  const percentage = Math.round((correct / TOTAL_TO_ASK) * 100);

  resultSummary.innerHTML = `
    <strong>Total:</strong> ${TOTAL_TO_ASK} &nbsp;&nbsp;
    <strong>Attempted:</strong> ${attempted} &nbsp;&nbsp;
    <strong>Correct:</strong> ${correct} &nbsp;&nbsp;
    <strong>Wrong:</strong> ${wrong} &nbsp;&nbsp;
    <strong>Unattempted:</strong> ${unattempted} &nbsp;&nbsp;
    <strong>Percentage:</strong> ${percentage}%
  `;

  detailedResults.innerHTML = '';
  for (let i = 0; i < TOTAL_TO_ASK; i++) {
    const bankIndex = selectedQuestionIndexes[i];
    const q = questionBank[bankIndex];
    const sel = userAnswers[i];
    const card = document.createElement('div');
    card.className = 'mb-2 p-2 border rounded';
    const yourAnswerText = sel === null ? 'Unattempted' : `${String.fromCharCode(65 + sel)}. ${q.options[sel]}`;
    const correctText = `${String.fromCharCode(65 + q.correctIndex)}. ${q.options[q.correctIndex]}`;
    const status = (sel === q.correctIndex) ? '<span class="badge bg-success">Correct</span>' :
                   (sel === null ? '<span class="badge bg-secondary">Unattempted</span>' : '<span class="badge bg-danger">Wrong</span>');
    card.innerHTML = `
      <div><strong>Q${i + 1}:</strong> ${q.text} ${status}</div>
      <div class="small-muted">Your answer: ${yourAnswerText}</div>
      <div class="small-muted">Correct answer: ${correctText}</div>
    `;
    detailedResults.appendChild(card);
  }
}

function startTimer() {
  if (!timerEnabled) return;
  stopTimer();
  secondsLeft = durationSeconds;
  timerDisplay.textContent = formatTime(secondsLeft);
  timerInterval = setInterval(() => {
    secondsLeft--;
    if (secondsLeft < 0) {
      stopTimer();
      alert('Time is up. The test will be submitted automatically.');
      submitTest();
      return;
    }
    timerDisplay.textContent = formatTime(secondsLeft);
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

startBtn.addEventListener('click', () => {
  timerEnabled = (enableTimerSelect.value === 'true');
  const minutes = Math.max(1, parseInt(timeMinutesInput.value, 10) || 20);
  durationSeconds = minutes * 60;

  selectedQuestionIndexes = pickRandomIndexes(questionBank.length, TOTAL_TO_ASK);
  userAnswers = new Array(TOTAL_TO_ASK).fill(null);
  current = 0;

  startScreen.classList.add('d-none');
  resultScreen.classList.add('d-none');
  quizScreen.classList.remove('d-none');

  if (timerEnabled) {
    timerDisplay.parentElement.style.display = 'block';
    startTimer();
  } else {
    timerDisplay.parentElement.style.display = 'none';
    stopTimer();
  }

  renderQuestion(current);
});

prevBtn.addEventListener('click', (e) => {
  e.preventDefault();
  if (current > 0) {
    current--;
    renderQuestion(current);
  }
});

nextBtn.addEventListener('click', (e) => {
  e.preventDefault();
  if (current < TOTAL_TO_ASK - 1) {
    current++;
    renderQuestion(current);
  }
});

submitBtn.addEventListener('click', (e) => {
  e.preventDefault();
  if (!confirm('Are you sure you want to submit the test?')) return;
  submitTest();
});

retakeBtn.addEventListener('click', () => {
  selectedQuestionIndexes = pickRandomIndexes(questionBank.length, TOTAL_TO_ASK);
  userAnswers = new Array(TOTAL_TO_ASK).fill(null);
  current = 0;
  quizScreen.classList.remove('d-none');
  resultScreen.classList.add('d-none');
  startScreen.classList.add('d-none');
  if (timerEnabled) startTimer();
  renderQuestion(current);
});

startOverBtn.addEventListener('click', () => {
  stopTimer();
  startScreen.classList.remove('d-none');
  quizScreen.classList.add('d-none');
  resultScreen.classList.add('d-none');
});


function submitTest() {
  stopTimer();
  quizScreen.classList.add('d-none');
  renderResults();
  resultScreen.classList.remove('d-none');
}


window.addEventListener('beforeunload', () => stopTimer());

