// 🎈 app.js - 뽀로롱 구구단 나라 스크립트 🎈

// 1. 상태 변수 정의
let currentTab = 'study';
let selectedDan = 2;
let isPlayingAll = false;
let currentPlaybackMult = 1;
let currentPlaybackTimeout = null;

// 퀴즈 관련 상태
let quizDifficulty = 'easy';
let quizQuestions = [];
let currentQuestionIndex = 0;
let quizScore = 0;
let isAnswered = false;
let selectedOptionIdx = -1;

// 스티커 데이터
const ALL_STICKERS = [
  { id: 'bunny', emoji: '🐰', name: '쫑긋 토끼', desc: '첫 100점 기념!' },
  { id: 'bear', emoji: '🐻', name: '뚱뚱 곰돌이', desc: '구구단을 좋아하는 곰' },
  { id: 'lion', emoji: '🦁', name: '용감 사자', desc: '백수의 왕 사자' },
  { id: 'hamster', emoji: '🐹', name: '먹보 햄찌', desc: '도토리가 좋은 햄찌' },
  { id: 'unicorn', emoji: '🦄', name: '꿈나라 유니콘', desc: '무지개를 건너는 유니콘' },
  { id: 'tiger', emoji: '🐯', name: '듬직 호랑이', desc: '어흥 호랑이' },
  { id: 'panda', emoji: '🐼', name: '뒹굴 팬더', desc: '대나무 먹는 팬더' },
  { id: 'koala', emoji: '🐨', name: '느긋 코알라', desc: '유칼립투스를 냠냠' }
];
let unlockedStickers = [];

// 오디오 컨텍스트 (Web Audio API)
let audioCtx = null;
let soundEnabled = true;

// 2. 초기화 작업
window.addEventListener('DOMContentLoaded', () => {
  initBubbles();
  loadStickers();
  setupSpeechSynthesis();
  initSoundToggle();
  
  // 첫 페이지 진입 시 2단 기본 렌더링
  selectStudyDan(2);
  
  // 창 크기 변경 시 컨페티 캔버스 리사이즈
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
});

// Sound Toggle Button
function initSoundToggle() {
  const btn = document.getElementById('soundToggleBtn');
  btn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    btn.querySelector('.icon').textContent = soundEnabled ? '🔊' : '🔇';
    btn.style.background = soundEnabled ? 'var(--color-mint)' : '#cbd5e1';
    btn.style.boxShadow = soundEnabled ? '0 6px 0 var(--color-mint-dark)' : '0 6px 0 #94a3b8';
    playSound('click');
  });
}

// 3. 버블 배경 기능
function initBubbles() {
  const bg = document.getElementById('bubbleBg');
  const count = 15;
  for (let i = 0; i < count; i++) {
    createBubble(bg);
  }
}

function createBubble(container) {
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  const size = Math.random() * 50 + 30; // 30px ~ 80px
  bubble.style.width = `${size}px`;
  bubble.style.height = `${size}px`;
  bubble.style.left = `${Math.random() * 100}%`;
  bubble.style.animationDuration = `${Math.random() * 6 + 7}s`; // 7s ~ 13s
  bubble.style.animationDelay = `${Math.random() * 8}s`;
  container.appendChild(bubble);
}

// 4. Web Audio API 사운드 합성기
function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playSound(type) {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'click') {
      // 뽀롱! 귀여운 거품 터지는 소리
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(1000, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'correct') {
      // 띵동댕! 기분 좋은 차임 소리
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === 'incorrect') {
      // 뿡~ 실패 소리
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now); // A3
      osc.frequency.linearRampToValueAtTime(140, now + 0.25);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === 'fanfare') {
      // 100점 축하 팡파르!
      const notes = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50];
      const durations = [0.1, 0.1, 0.1, 0.15, 0.1, 0.3];
      let delay = 0;
      notes.forEach((freq, idx) => {
        const oscN = ctx.createOscillator();
        const gainN = ctx.createGain();
        oscN.connect(gainN);
        gainN.connect(ctx.destination);
        
        oscN.type = 'triangle';
        oscN.frequency.setValueAtTime(freq, now + delay);
        gainN.gain.setValueAtTime(0.12, now + delay);
        gainN.gain.exponentialRampToValueAtTime(0.01, now + delay + durations[idx]);
        
        oscN.start(now + delay);
        oscN.stop(now + delay + durations[idx]);
        delay += durations[idx] - 0.02;
      });
    }
  } catch (e) {
    console.warn('Sound synthesis error:', e);
  }
}

// 5. 색종이(Confetti) 효과
const canvas = document.getElementById('confettiCanvas');
const ctx = canvas.getContext('2d');
let confettiParticles = [];
let confettiFrameId = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

class ConfettiParticle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height - canvas.height;
    this.r = Math.random() * 8 + 6;
    this.dx = Math.random() * 4 - 2;
    this.dy = Math.random() * 5 + 4;
    this.color = `hsl(${Math.random() * 360}, 95%, 70%)`;
    this.rotation = Math.random() * 360;
    this.rotationSpeed = Math.random() * 10 - 5;
  }
  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.rotation * Math.PI) / 180);
    ctx.fillStyle = this.color;
    ctx.fillRect(-this.r / 2, -this.r / 2, this.r, this.r);
    ctx.restore();
  }
  update() {
    this.x += this.dx;
    this.y += this.dy;
    this.rotation += this.rotationSpeed;
  }
}

function startConfetti() {
  if (confettiFrameId) {
    cancelAnimationFrame(confettiFrameId);
  }
  confettiParticles = [];
  for (let i = 0; i < 80; i++) {
    confettiParticles.push(new ConfettiParticle());
  }
  animateConfetti();
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  let hasActiveParticles = false;
  confettiParticles.forEach((p) => {
    p.update();
    p.draw();
    if (p.y < canvas.height + 20) {
      hasActiveParticles = true;
    }
  });
  if (hasActiveParticles) {
    confettiFrameId = requestAnimationFrame(animateConfetti);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

// 6. 한국어 구구단 구연동화식 매핑 (음성 합성용)
function numToKorean(n) {
  const units = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
  if (n === 0) return "영";
  if (n < 10) return units[n];
  if (n === 10) return "십";
  const ten = Math.floor(n / 10);
  const unit = n % 10;
  const tenStr = ten === 1 ? "십" : units[ten] + "십";
  return tenStr + units[unit];
}

function getGugudanSpeechText(dan, mult) {
  const danKr = numToKorean(dan);
  const multKr = numToKorean(mult);
  const resultKr = numToKorean(dan * mult);
  
  if (mult === 1) {
    return `${danKr} 일은 ${resultKr}`;
  } else if (mult === 2) {
    return `${danKr} 이는 ${resultKr}`;
  } else if (mult === 3) {
    return `${danKr} 삼은 ${resultKr}`;
  } else if (mult === 4 && dan === 2) {
    return `이 사 팔`;
  } else {
    return `${danKr} ${multKr} ${resultKr}`;
  }
}

function setupSpeechSynthesis() {
  // 브라우저 음성 지원 확인 및 초기 설정
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function speakGugudan(dan, mult, onEndCallback) {
  if (!('speechSynthesis' in window)) {
    if (onEndCallback) onEndCallback();
    return;
  }
  
  window.speechSynthesis.cancel();
  
  const text = getGugudanSpeechText(dan, mult);
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ko-KR';
  utterance.rate = 0.95; // 어린이가 알아듣기 편하게 살짝 느리고 또박또박하게
  utterance.pitch = 1.35; // 귀엽고 높은 톤 설정
  
  utterance.onend = () => {
    if (onEndCallback) onEndCallback();
  };
  utterance.onerror = (e) => {
    console.error("Speech error", e);
    if (onEndCallback) onEndCallback();
  };
  
  window.speechSynthesis.speak(utterance);
}

// 7. 탭 전환 제어
function switchTab(tabId) {
  playSound('click');
  
  // 모든 탭 버튼 비활성화
  document.getElementById('tabStudy').classList.remove('active');
  document.getElementById('tabQuiz').classList.remove('active');
  document.getElementById('tabStickers').classList.remove('active');
  
  // 모든 섹션 비활성화
  document.getElementById('sectStudy').classList.remove('active');
  document.getElementById('sectQuiz').classList.remove('active');
  document.getElementById('sectStickers').classList.remove('active');
  
  // 선택한 탭 활성화
  if (tabId === 'study') {
    document.getElementById('tabStudy').classList.add('active');
    document.getElementById('sectStudy').classList.add('active');
  } else if (tabId === 'quiz') {
    document.getElementById('tabQuiz').classList.add('active');
    document.getElementById('sectQuiz').classList.add('active');
    // 퀴즈 탭 활성화 시 기본 초기화 상태로 유도
    quitQuiz();
  } else if (tabId === 'stickers') {
    document.getElementById('tabStickers').classList.add('active');
    document.getElementById('sectStickers').classList.add('active');
    renderStickerBoard();
  }
  
  // 학습 재생 멈춤
  stopStudyTTS();
  currentTab = tabId;
}

// 8. 구구단 공부 모드 동작
function selectStudyDan(dan) {
  playSound('click');
  stopStudyTTS();
  selectedDan = dan;
  
  // 활성화된 단 선택 표시
  const selectBtns = document.querySelectorAll('.num-selector-btn');
  selectBtns.forEach(btn => btn.classList.remove('active-color'));
  
  // index.html에서 해당 단 버튼 하이라이트
  const clickedBtn = document.querySelector(`.col-${dan}`);
  if (clickedBtn) {
    clickedBtn.classList.add('active-color');
  }
  
  document.getElementById('studyTitle').textContent = `💡 ${dan}단 모험 중!`;
  document.getElementById('studyBoard').classList.remove('hidden');
  
  renderCards(dan);
}

function renderCards(dan) {
  const grid = document.getElementById('cardGrid');
  grid.innerHTML = '';
  
  for (let mult = 1; mult <= 9; mult++) {
    const result = dan * mult;
    const card = document.createElement('div');
    card.className = 'study-card';
    card.id = `card-${dan}-${mult}`;
    
    card.innerHTML = `
      <div class="card-formula">${dan} × ${mult}</div>
      <div class="card-equal">=</div>
      <div class="card-result">${result}</div>
      <div class="card-speaker">🔊 듣기</div>
    `;
    
    // 개별 카드 클릭 시 단일 낭독
    card.addEventListener('click', () => {
      playSound('click');
      stopStudyTTS();
      
      // 카드 임시 하이라이트
      const cards = document.querySelectorAll('.study-card');
      cards.forEach(c => c.classList.remove('active-playback'));
      card.classList.add('active-playback');
      
      speakGugudan(dan, mult, () => {
        card.classList.remove('active-playback');
      });
    });
    
    grid.appendChild(card);
  }
}

// 전체 듣기 자동 재생 기능
function playAllStudyDan() {
  playSound('click');
  isPlayingAll = true;
  currentPlaybackMult = 1;
  
  document.getElementById('ttsPlayAllBtn').classList.add('hidden');
  document.getElementById('ttsStopBtn').classList.remove('hidden');
  
  playNextCardInLoop();
}

function playNextCardInLoop() {
  if (!isPlayingAll) return;
  
  if (currentPlaybackMult > 9) {
    stopStudyTTS();
    return;
  }
  
  // 이전 하이라이트 리셋
  const cards = document.querySelectorAll('.study-card');
  cards.forEach(c => c.classList.remove('active-playback'));
  
  // 현재 카드 하이라이트 및 스크롤 포커스
  const card = document.getElementById(`card-${selectedDan}-${currentPlaybackMult}`);
  if (card) {
    card.classList.add('active-playback');
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  
  speakGugudan(selectedDan, currentPlaybackMult, () => {
    if (isPlayingAll) {
      currentPlaybackMult++;
      currentPlaybackTimeout = setTimeout(playNextCardInLoop, 500); // 0.5초 간격으로 다음 카드 읽기
    }
  });
}

function stopStudyTTS() {
  isPlayingAll = false;
  if (currentPlaybackTimeout) {
    clearTimeout(currentPlaybackTimeout);
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  
  // 모든 카드 하이라이트 제거
  const cards = document.querySelectorAll('.study-card');
  cards.forEach(c => c.classList.remove('active-playback'));
  
  // 컨트롤 버튼 초기화
  document.getElementById('ttsPlayAllBtn').classList.remove('hidden');
  document.getElementById('ttsStopBtn').classList.add('hidden');
}

// 9. 퀴즈 모드 로직
function startQuiz(difficulty) {
  playSound('click');
  quizDifficulty = difficulty;
  quizScore = 0;
  currentQuestionIndex = 0;
  
  document.getElementById('quizSetup').classList.add('hidden');
  document.getElementById('quizPlay').classList.remove('hidden');
  document.getElementById('quizResult').classList.add('hidden');
  
  // 퀴즈 문제 생성
  generateQuizQuestions(difficulty);
  
  // 첫 문제 표시
  showQuestion();
}

function generateQuizQuestions(difficulty) {
  quizQuestions = [];
  
  if (difficulty === 'easy') {
    // 2~9단 중 랜덤으로 1개 단을 정한 뒤 1~9 순서대로 출제 (총 9문제지만 10문제 포맷을 위해 랜덤 복제 하나 추가)
    const dan = Math.floor(Math.random() * 8) + 2;
    for (let mult = 1; mult <= 9; mult++) {
      quizQuestions.push({ dan, mult, type: 'standard' });
    }
    // 10번째는 마무리 보너스 문제 (섞인 곱셈)
    const extraDan = Math.floor(Math.random() * 8) + 2;
    const extraMult = Math.floor(Math.random() * 9) + 1;
    quizQuestions.push({ dan: extraDan, mult: extraMult, type: 'standard' });
  } 
  else if (difficulty === 'normal') {
    // 완전 뒤죽박죽 10문제 생성
    for (let i = 0; i < 10; i++) {
      const dan = Math.floor(Math.random() * 8) + 2;
      const mult = Math.floor(Math.random() * 9) + 1;
      quizQuestions.push({ dan, mult, type: 'standard' });
    }
  } 
  else {
    // 빈칸 채우기 고급 10문제 생성 (3 * ? = 12 또는 ? * 4 = 12)
    for (let i = 0; i < 10; i++) {
      const dan = Math.floor(Math.random() * 8) + 2;
      const mult = Math.floor(Math.random() * 9) + 1;
      // blank가 1이면 곱셈수를 빈칸으로 (? × 4 = 12), 2면 뒤의 수 빈칸 (3 × ? = 12)
      const blankType = Math.random() < 0.5 ? 1 : 2;
      quizQuestions.push({ dan, mult, type: 'blank', blankType });
    }
  }
}

function showQuestion() {
  isAnswered = false;
  selectedOptionIdx = -1;
  
  // 힌트 박스 닫기
  document.getElementById('quizHintBox').classList.add('hidden');
  document.getElementById('hintToggleBtn').textContent = '💡 힌트 보기';
  
  const q = quizQuestions[currentQuestionIndex];
  const correctAnswer = q.dan * q.mult;
  
  // 1. 프로그레스 표시
  document.getElementById('currentQuestionNum').textContent = currentQuestionIndex + 1;
  document.getElementById('currentQuizScore').textContent = quizScore;
  const progressPercent = ((currentQuestionIndex) / 10) * 100;
  document.getElementById('progressBar').style.width = `${progressPercent}%`;
  
  // 2. 질문 텍스트 설정
  const questionTextEl = document.getElementById('quizQuestionText');
  if (q.type === 'blank') {
    if (q.blankType === 1) {
      questionTextEl.innerHTML = `<span style="color:#ec4899">?</span> × ${q.mult} = ${correctAnswer}`;
    } else {
      questionTextEl.innerHTML = `${q.dan} × <span style="color:#ec4899">?</span> = ${correctAnswer}`;
    }
  } else {
    questionTextEl.textContent = `${q.dan} × ${q.mult} = ?`;
  }
  
  // 3. 힌트 콘텐츠 생성
  generateHintMarkup(q.dan, q.mult);
  
  // 4. 보기 옵션들 생성
  const options = generateOptions(q);
  
  // 5. 보기 버튼 초기화
  for (let i = 0; i < 4; i++) {
    const btn = document.getElementById(`opt${i}`);
    btn.textContent = options[i];
    btn.className = 'option-btn bubble-btn'; // 스타일 초기화
    btn.dataset.value = options[i];
    btn.dataset.correct = options[i] === (q.type === 'blank' ? (q.blankType === 1 ? q.dan : q.mult) : correctAnswer);
  }
}

// 힌트 영역 묶음 처리 (시각 교육적)
function generateHintMarkup(dan, mult) {
  const content = document.getElementById('hintContent');
  content.innerHTML = '';
  
  const fruits = ['🍓', '🍌', '🍎', '🍇', '🍊', '🍒', '🍋', '🍍', '🍉', '🥝'];
  const randFruit = fruits[Math.floor(Math.random() * fruits.length)];
  
  // 예: 3 x 4 -> "3개씩 4묶음"
  const hintText = document.createElement('div');
  hintText.style.width = '100%';
  hintText.style.marginBottom = '10px';
  hintText.style.fontSize = '1.3rem';
  hintText.style.fontWeight = 'bold';
  hintText.textContent = `${dan}개씩 ${mult}묶음이 들어있어! 같이 세어볼까?`;
  content.appendChild(hintText);
  
  for (let m = 1; m <= mult; m++) {
    const group = document.createElement('div');
    group.className = 'hint-group';
    
    // 과일 이모지 줄 생성
    const fruitRow = document.createElement('div');
    fruitRow.className = 'hint-fruit-row';
    let rowContent = '';
    for (let d = 0; d < dan; d++) {
      rowContent += randFruit;
    }
    fruitRow.textContent = rowContent;
    
    // 누적 카운트 뱃지
    const badge = document.createElement('div');
    badge.className = 'hint-count-badge';
    badge.textContent = `${m}묶음 (${dan * m}개)`;
    
    group.appendChild(fruitRow);
    group.appendChild(badge);
    content.appendChild(group);
  }
}

function generateOptions(q) {
  // 빈칸 모드인 경우 타겟 답이 dan 또는 mult가 됨
  let targetCorrectVal;
  if (q.type === 'blank') {
    targetCorrectVal = q.blankType === 1 ? q.dan : q.mult;
  } else {
    targetCorrectVal = q.dan * q.mult;
  }
  
  const optionsSet = new Set();
  optionsSet.add(targetCorrectVal);
  
  // 오답 보기 생성 규칙
  while (optionsSet.size < 4) {
    let wrongVal;
    if (q.type === 'blank') {
      // 1~9 사이의 수로 채움
      wrongVal = Math.floor(Math.random() * 9) + 1;
    } else {
      // 원래 정답 근처의 구구단 값들로 유도
      const offset = (Math.floor(Math.random() * 5) - 2) * q.dan; // -2*dan, -1*dan, +1*dan, +2*dan 등 인접 구구단 유도
      const randOffset = Math.floor(Math.random() * 6) - 3; // 단순 +-3 정밀오차
      
      if (Math.random() < 0.6) {
        wrongVal = targetCorrectVal + offset;
      } else {
        wrongVal = targetCorrectVal + randOffset;
      }
      
      // 오답이 0 이하이거나 너무 크면 조절
      if (wrongVal <= 0 || wrongVal > 100) {
        wrongVal = Math.floor(Math.random() * 80) + 2;
      }
    }
    
    if (wrongVal !== targetCorrectVal) {
      optionsSet.add(wrongVal);
    }
  }
  
  // 무작위 셔플
  const optionsArr = Array.from(optionsSet);
  return optionsArr.sort(() => Math.random() - 0.5);
}

// 힌트 보기 토글
function toggleHint() {
  playSound('click');
  const hintBox = document.getElementById('quizHintBox');
  const btn = document.getElementById('hintToggleBtn');
  
  if (hintBox.classList.contains('hidden')) {
    hintBox.classList.remove('hidden');
    btn.textContent = '🙈 힌트 숨기기';
    hintBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } else {
    hintBox.classList.add('hidden');
    btn.textContent = '💡 힌트 보기';
  }
}

// 보기 클릭 정답 체크
function selectOption(optIndex) {
  if (isAnswered) return; // 이미 대답했으면 대기
  
  isAnswered = true;
  selectedOptionIdx = optIndex;
  
  const selectedBtn = document.getElementById(`opt${optIndex}`);
  const isCorrect = selectedBtn.dataset.correct === 'true';
  
  if (isCorrect) {
    playSound('correct');
    startConfetti();
    selectedBtn.classList.add('correct-choice');
    quizScore += 10;
  } else {
    playSound('incorrect');
    selectedBtn.classList.add('incorrect-choice');
    // 정답 버튼도 녹색으로 함께 보여줌으로써 피드백 제공
    for (let i = 0; i < 4; i++) {
      const btn = document.getElementById(`opt${i}`);
      if (btn.dataset.correct === 'true') {
        btn.classList.add('correct-choice');
      }
    }
  }
  
  // 1.5초 후 다음 문제 또는 결과 화면으로 이동
  setTimeout(() => {
    currentQuestionIndex++;
    if (currentQuestionIndex < 10) {
      showQuestion();
    } else {
      showQuizResult();
    }
  }, 1600);
}

function quitQuiz() {
  playSound('click');
  document.getElementById('quizSetup').classList.remove('hidden');
  document.getElementById('quizPlay').classList.add('hidden');
  document.getElementById('quizResult').classList.add('hidden');
}

// 10. 퀴즈 완료 화면 렌더링
function showQuizResult() {
  document.getElementById('quizPlay').classList.add('hidden');
  document.getElementById('quizResult').classList.remove('hidden');
  
  document.getElementById('finalScore').textContent = quizScore;
  
  const feedbackEl = document.getElementById('resultFeedback');
  if (quizScore === 100) {
    playSound('fanfare');
    feedbackEl.innerHTML = "✨ 우와! 100점 만점이에요! 대단한 <strong>구구단 박사님</strong>이시네요! 👑";
    startConfetti();
    
    // 100점 보상 스티커 지급!
    awardRandomSticker();
  } else if (quizScore >= 70) {
    playSound('correct');
    feedbackEl.innerHTML = "👍 참 잘했어요! 조금만 더 도전하면 만점을 받을 수 있어요! 🌟";
    document.getElementById('newStickerNotification').classList.add('hidden');
  } else {
    playSound('incorrect');
    feedbackEl.innerHTML = "🧸 햄찌랑 공부 더 하고 다시 와볼까? 계속 연습하면 백점 맞을 수 있어! 파이팅! 💪";
    document.getElementById('newStickerNotification').classList.add('hidden');
  }
}

function restartQuiz() {
  playSound('click');
  startQuiz(quizDifficulty);
}

// 11. 스티커 시스템 로직
function loadStickers() {
  const data = localStorage.getItem('gugudan_stickers');
  if (data) {
    try {
      unlockedStickers = JSON.parse(data);
    } catch (e) {
      unlockedStickers = [];
    }
  } else {
    unlockedStickers = [];
  }
}

function saveStickers() {
  localStorage.setItem('gugudan_stickers', JSON.stringify(unlockedStickers));
}

function awardRandomSticker() {
  // 아직 잠겨있는 스티커 필터링
  const lockedStickers = ALL_STICKERS.filter(s => !unlockedStickers.includes(s.id));
  
  if (lockedStickers.length === 0) {
    // 모든 스티커를 다 모은 상태
    document.getElementById('newStickerNotification').classList.remove('hidden');
    document.getElementById('rewardStickerIcon').textContent = '👑';
    document.getElementById('rewardStickerName').textContent = '스티커 왕 마스터!';
    document.getElementById('newStickerNotification').querySelector('h3').textContent = '🏆 이미 모든 스티커를 다 모았어요! 대단해요! 🏆';
    return;
  }
  
  // 랜덤으로 하나 획득
  const awarded = lockedStickers[Math.floor(Math.random() * lockedStickers.length)];
  unlockedStickers.push(awarded.id);
  saveStickers();
  
  // 알림 보드 노출
  const alertEl = document.getElementById('newStickerNotification');
  alertEl.querySelector('h3').textContent = '🎁 특별 선물 칭찬 스티커 획득!';
  document.getElementById('rewardStickerIcon').textContent = awarded.emoji;
  document.getElementById('rewardStickerName').textContent = awarded.name;
  alertEl.classList.remove('hidden');
}

function renderStickerBoard() {
  const grid = document.getElementById('stickerGrid');
  grid.innerHTML = '';
  
  document.getElementById('collectedStickersCount').textContent = unlockedStickers.length;
  document.getElementById('totalStickersCount').textContent = ALL_STICKERS.length;
  
  ALL_STICKERS.forEach(s => {
    const isUnlocked = unlockedStickers.includes(s.id);
    const item = document.createElement('div');
    item.className = `sticker-item ${isUnlocked ? 'unlocked' : 'locked'}`;
    
    if (isUnlocked) {
      item.innerHTML = `
        <div class="sticker-emoji">${s.emoji}</div>
        <div class="sticker-name">${s.name}</div>
        <div style="font-size:0.9rem; color:#888; text-align:center; margin-top:2px;">${s.desc}</div>
      `;
    } else {
      item.innerHTML = `
        <div class="sticker-emoji">❓</div>
        <div class="sticker-name">???</div>
        <div class="sticker-lock-icon">🔒</div>
      `;
    }
    
    grid.appendChild(item);
  });
}

function resetStickers() {
  if (confirm('모은 스티커를 모두 지우고 스티커판을 새롭게 리셋할까요? 🥺')) {
    unlockedStickers = [];
    saveStickers();
    playSound('incorrect');
    renderStickerBoard();
  }
}
