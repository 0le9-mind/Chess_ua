/* trainer.js - "Тренування": daily puzzle, league puzzles, puzzle rush, custom puzzles, coach Mar'yana. Needs tchess.js, puzzles.js, store.js, window.__app (set by app.js). */
(function () {
  'use strict';
  const C = window.TChess, Store = window.Store, safe = Store.safe;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const A = () => window.__app;
  const lang = () => (A() && A().lang()) || 'uk';

  /* ------------------------------------------------------------------ texts (uk / en) */
  const TX = {
    uk: {
      title: 'Тренування', daily: 'Щоденне тренування', dailySub: 'Одна задача на день', puzzles: 'Головоломки', rush: 'Головоломкоманія', custom: 'Власні головоломки',
      streak: 'Серія', days: 'Днів тренувань', solved: 'Розв’язано', back: 'Назад', hint: 'Підказка', next: 'Далі', again: 'Ще раз', close: 'Закрити', start: 'Почати', play: 'Грати', continue: 'Продовжити',
      doneToday: 'Сьогодні виконано ✓', newToday: 'Нова задача', todayN: 'Сьогодні', level: 'Рівень', league: 'Ліга', levelDone: 'Пройдено', comeBack: 'Повертайтеся завтра за новими задачами.', bonus: 'Бонус',
      best: 'Рекорд', min: 'хв', strikes: 'Помилки', score: 'Результат', mins3: '3 хвилини', mins5: '5 хвилин', rushRules: 'Розв’язуйте якнайбільше задач. Три помилки — і гру закінчено. Кожна задача — одне очко. Складність росте.',
      customRules: 'Оберіть, що має бути в задачах. На день — три задачі й три спроби. Якщо спроби закінчилися раніше, гра завершується.', themes: 'Теми', all: 'Усі', diff: 'Складність', dEasy: 'Легко', dMid: 'Середньо', dHard: 'Складно', dAny: 'Будь-яка',
      lives: 'Спроби', todaySet: 'Добірка на сьогодні', newSet: 'Нова добірка', setDone: 'Добірку виконано', setOver: 'Спроби закінчилися',
      dayN: 'день', gameOver: 'Гру завершено', timeUp: 'Час вийшов', solvedN: 'Розв’язано задач', newRecord: 'Новий рекорд!', pts: 'очок', white: 'білі', black: 'чорні',
      th_mate1: 'Мат в 1 хід', th_mate2: 'Мат у 2 ходи', th_mate3: 'Мат у 3 ходи', th_fork: 'Вилка', th_hanging: 'Незахищена фігура', th_sacrifice: 'Жертва', th_quiet: 'Тихий хід', th_backrank: 'Мат на останній горизонталі', th_promotion: 'Перетворення пішака', th_endgame: 'Ендшпіль', th_material: 'Виграш матеріалу',
      lg0: 'Дерев’яна', lg1: 'Бронзова', lg2: 'Срібна', lg3: 'Золота', lg4: 'Платинова', lg5: 'Діамантова', lg6: 'Чемпіонська', lg7: 'Легенда',
      greet: ['Привіт! Я Мар’яна, ваш тренер. Сьогодні потренуємося?', 'Добре, що ви тут! Кожна розв’язана задача робить вас сильнішим гравцем.', 'Привіт! Шахи люблять регулярність — навіть одна задача на день дає результат.'],
      greetStreak: 'Уже {n} {d} поспіль — так тримати!',
      // coach lines
      i_mate1: 'Мат в один хід. Ходять {side}. Шукайте хід, після якого королю суперника нікуди йти, і ніхто не може закрити чи побити шах.',
      i_mate2: 'Мат у два ходи. Ходять {side}. Часто починають із шаху або тихого ходу, після якого захисту вже немає.',
      i_mate3: 'Мат у три ходи. Ходять {side}. Рахуйте форсовані шахи й відрізайте королю шляхи відходу.',
      i_backrank: 'Король суперника замурований власними пішаками. Ходять {side}. Скористайтеся цим на останній горизонталі.',
      i_fork: 'Ходять {side}. Знайдіть хід, який нападає одразу на дві цінні фігури — це вилка. Суперник встигне врятувати лише одну.',
      i_sacrifice: 'Ходять {side}. Інколи треба віддати матеріал, щоб здобути більше. Знайдіть жертву, яка виграє партію.',
      i_hanging: 'Ходять {side}. Одна з фігур суперника стоїть без захисту. Знайдіть її, але спершу перевірте, чи нема підступу.',
      i_promotion: 'Ходять {side}. Пішак близько до кінця дошки — це серйозна сила. Допоможіть йому стати ферзем.',
      i_quiet: 'Ходять {side}. Тут сильний хід — тихий: без шаху й без взяття. Подумайте, що загрожує суперник і що він не встигне.',
      i_endgame: 'Ендшпіль: кожен хід на вагу золота. Ходять {side}. Знайдіть найточніший хід.',
      i_material: 'Ходять {side}. Знайдіть хід, який виграє матеріал. Перевірте шахи, взяття й загрози.',
      h1_mate: 'Підказка: перевірте всі шахи. Найчастіше мат починається з них.', h1_fork: 'Підказка: який хід нападає на дві фігури одночасно?', h1_hanging: 'Підказка: яка фігура суперника нічим не захищена?',
      h1_sacrifice: 'Підказка: розгляньте хід, що віддає матеріал, але відкриває лінію чи король.', h1_quiet: 'Підказка: шукайте спокійний хід, після якого загроза не має відповіді.', h1_promotion: 'Підказка: пішак має дійти до останньої горизонталі.', h1_def: 'Підказка: подивіться на підсвічену фігуру — саме нею треба ходити.', h1_on: 'Я підсвітила фігуру, якою варто ходити.',
      h2: 'Тепер подивіться, куди саме вона піде.',
      ok1: ['Так! Рухаємося далі.', 'Правильно!', 'Гарний хід! Дивимося, що відповість суперник.', 'Саме так.'], ok_last: ['Блискуче! Задачу розв’язано.', 'Чудово! Так тримати.', 'Бездоганно! Ви знайшли головну ідею.'],
      bad: ['Не зовсім. Подумайте ще: які є шахи, взяття та загрози?', 'Ні, цей хід не веде до мети. Спробуйте інший.', 'Майже! Але є точніший хід.'],
      opp: 'Суперник відповів. Ваш хід.',
      lesson_mate: 'Урок: перед кожним ходом перевіряйте шахи, взяття і загрози. Так знаходять мат.', lesson_fork: 'Урок: вилка найкраще працює конем, але її може створити будь-яка фігура. Шукайте поля, з яких видно дві цілі.',
      lesson_hanging: 'Урок: перед кожним ходом питайте себе — чи є в суперника незахищена фігура? І чи нема її у вас?', lesson_sacrifice: 'Урок: жертва виправдана, якщо ви бачите конкретний виграш — мат чи більше матеріалу.',
      lesson_quiet: 'Урок: сильні тихі ходи зменшують можливості суперника й готують удар.', lesson_backrank: 'Урок: залишайте для свого короля віконце (хід пішаком h3/g3), щоб не потрапити під такий мат.',
      lesson_promotion: 'Урок: прохідний пішак у ендшпілі часто вирішує долю партії.', lesson_endgame: 'Урок: в ендшпілі король — активна фігура. Ведіть його до центру.', lesson_material: 'Урок: матеріал виграють тактикою — перевіряйте шахи, взяття, загрози.',
      surv: 'Виживання', survSub: 'Без часу, три помилки, задачі дедалі складніші', survTitle: 'Виживання', def5: 'за замовчуванням',
      cg: 'Партія з тренером', cgSub: 'Грайте з Мар’яною — вона підлаштовується під вас', cg_level: 'Рівень Мар’яни', cg_white: 'Білі', cg_black: 'Чорні', cg_rand: 'Випадково', cg_start: 'Почати партію', cg_intro: 'Зіграємо? Я підлаштовуюсь під ваш рівень, а за потреби підкажу.', cg_hint: 'Підказка', cg_resign: 'Здатися', cg_undo: 'Повернути хід', cg_hl: 'Підказок', cg_ul: 'Повернень',
      cg_start_w: 'Ваш хід — ви граєте білими.', cg_start_b: 'Я починаю. Ви граєте чорними.', cg_think: 'Думаю…', cg_check: 'Шах! Обережно.', cg_icheck: 'Шах вам!', cg_cap: 'Ой, ви забрали мою фігуру!', cg_mycap: 'Я забрала вашу фігуру. Дивіться за захистом!',
      cg_blunder: 'Хм, схоже, цей хід послаблює позицію. Можу повернути його — натисніть «Повернути хід».', cg_good: ['Гарний хід!', 'Влучно!', 'Мені подобається ваш план.'], cg_hint1: 'Подивіться на цю фігуру — з неї варто почати.', cg_hint2: 'Ось куди її варто піти.', cg_nohint: 'Підказки закінчились — ви впораєтесь самі!',
      cg_win: 'Ви перемогли! Браво! Наступного разу буду грати сильніше.', cg_lose: 'Цього разу виграла я. Не засмучуйтесь — наступного разу зіграю м’якше.', cg_draw: 'Нічия. Гідна партія!', cg_lvlup: 'Рівень', cg_resigned: 'Ви здались. Будемо тренуватися!', cg_over: 'Партію завершено',
      lg_intro2: 'Кожна задача — з першої спроби. Помилка або підказка — задачу не зараховано, а спроба за сьогодні згоряє. Щодня 3 спроби.', lg_fail: 'Помилка — задачу не зараховано. Подивіться розв’язок і завтра спробуйте знову.', lg_good: 'З першої спроби! Зараховано.', lg_lvlup: 'Рівень пройдено! Бонус +100 очок.', lg_left: 'Спроб сьогодні',  lg_need: 'Зараховано',  lg_noTry: 'На сьогодні спроби закінчились. Повертайтесь завтра!', lg_btn: 'Розв’язуйте головоломки', lg_wait: 'Завтра — нові спроби', lg_pick: 'Ліга', lg_replay: 'Повторення (без очок)', lg_failed_st: 'Не зараховано',
      lg_intro: 'Щодня — три задачі свого рівня. Розв’яжіть усі три, щоб отримати +100 очок і відкрити наступний рівень.', lg_win: 'Три з трьох! Рівень пройдено, бонус +100 очок. Нові задачі будуть завтра.', lg_one: 'Ще {n} {t} на сьогодні. Продовжимо?', daily_win: 'Задачу дня розв’язано! Серія: {n} {d}.', rush_go: 'Готові? Час пішов!', rush_end: 'Чудова спроба! Тренуйтеся щодня — і результат зросте.',
      cust_over: 'Спроби закінчилися. Не засмучуйтеся — завтра нова добірка.', cust_win: 'Добірку виконано! Чудова робота.'
    },
    en: {
      title: 'Training', daily: 'Daily training', dailySub: 'One puzzle a day', puzzles: 'Puzzles', rush: 'Puzzle Rush', custom: 'Custom puzzles',
      streak: 'Streak', days: 'Training days', solved: 'Solved', back: 'Back', hint: 'Hint', next: 'Next', again: 'Again', close: 'Close', start: 'Start', play: 'Play', continue: 'Continue',
      doneToday: 'Done today ✓', newToday: 'New puzzle', todayN: 'Today', level: 'Level', league: 'League', levelDone: 'Completed', comeBack: 'Come back tomorrow for new puzzles.', bonus: 'Bonus',
      best: 'Best', min: 'min', strikes: 'Mistakes', score: 'Score', mins3: '3 minutes', mins5: '5 minutes', rushRules: 'Solve as many puzzles as you can. Three mistakes and it is over. Each puzzle is one point. Difficulty rises.',
      customRules: 'Choose what the puzzles should contain. Each day: three puzzles and three attempts. If the attempts run out early, the run ends.', themes: 'Themes', all: 'All', diff: 'Difficulty', dEasy: 'Easy', dMid: 'Medium', dHard: 'Hard', dAny: 'Any',
      lives: 'Attempts', todaySet: 'Today’s set', newSet: 'New set', setDone: 'Set completed', setOver: 'Out of attempts',
      dayN: 'day', gameOver: 'Game over', timeUp: 'Time is up', solvedN: 'Puzzles solved', newRecord: 'New record!', pts: 'pts', white: 'White', black: 'Black',
      th_mate1: 'Mate in 1', th_mate2: 'Mate in 2', th_mate3: 'Mate in 3', th_fork: 'Fork', th_hanging: 'Loose piece', th_sacrifice: 'Sacrifice', th_quiet: 'Quiet move', th_backrank: 'Back-rank mate', th_promotion: 'Promotion', th_endgame: 'Endgame', th_material: 'Win material',
      lg0: 'Wood', lg1: 'Bronze', lg2: 'Silver', lg3: 'Gold', lg4: 'Platinum', lg5: 'Diamond', lg6: 'Champion', lg7: 'Legend',
      greet: ['Hi! I am Maryana, your coach. Shall we train today?', 'Glad you are here! Every solved puzzle makes you a stronger player.', 'Hello! Chess loves regularity — even one puzzle a day gives results.'],
      greetStreak: '{n} {d} in a row — keep it up!',
      i_mate1: 'Mate in one. {side} to move. Look for the move after which the enemy king has nowhere to go and the check cannot be blocked or captured.',
      i_mate2: 'Mate in two. {side} to move. Often it starts with a check or a quiet move that leaves no defence.',
      i_mate3: 'Mate in three. {side} to move. Count the forcing checks and cut off the king’s escape squares.',
      i_backrank: 'The enemy king is boxed in by its own pawns. {side} to move. Use the back rank.',
      i_fork: '{side} to move. Find the move that attacks two valuable pieces at once — a fork. The opponent can only save one.',
      i_sacrifice: '{side} to move. Sometimes you must give material to gain more. Find the winning sacrifice.',
      i_hanging: '{side} to move. One of the enemy pieces is undefended. Find it — but check for tricks first.',
      i_promotion: '{side} to move. A pawn close to the last rank is a real force. Help it become a queen.',
      i_quiet: '{side} to move. The strong move here is quiet: no check, no capture. Think about what the opponent threatens and cannot stop.',
      i_endgame: 'Endgame: every move counts. {side} to move. Find the most accurate move.',
      i_material: '{side} to move. Find the move that wins material. Check checks, captures and threats.',
      h1_mate: 'Hint: check every check. Mate usually starts with one.', h1_fork: 'Hint: which move attacks two pieces at once?', h1_hanging: 'Hint: which enemy piece is not defended?',
      h1_sacrifice: 'Hint: consider a move that gives up material but opens a line or the king.', h1_quiet: 'Hint: look for a calm move after which the threat cannot be met.', h1_promotion: 'Hint: the pawn must reach the last rank.', h1_def: 'Hint: look at the highlighted piece — it makes the move.', h1_on: 'I highlighted the piece you should move.',
      h2: 'Now look where exactly it should go.',
      ok1: ['Yes! Let us go on.', 'Correct!', 'Nice move! Let us see the reply.', 'Exactly.'], ok_last: ['Brilliant! Puzzle solved.', 'Great! Keep it up.', 'Flawless! You found the key idea.'],
      bad: ['Not quite. Think again: which checks, captures and threats exist?', 'No, that move does not lead anywhere. Try another.', 'Close! But there is a more accurate move.'],
      opp: 'The opponent replied. Your move.',
      lesson_mate: 'Lesson: before every move check checks, captures and threats. That is how mates are found.', lesson_fork: 'Lesson: knights fork best, but any piece can. Look for squares that see two targets.',
      lesson_hanging: 'Lesson: before each move ask — does the opponent have a loose piece? And do I?', lesson_sacrifice: 'Lesson: a sacrifice is justified when you see a concrete win — mate or more material.',
      lesson_quiet: 'Lesson: strong quiet moves limit the opponent and prepare the strike.', lesson_backrank: 'Lesson: give your own king a flight square (h3/g3) to avoid this mate.',
      lesson_promotion: 'Lesson: a passed pawn often decides the endgame.', lesson_endgame: 'Lesson: in the endgame the king is an active piece. Bring it to the centre.', lesson_material: 'Lesson: material is won by tactics — check checks, captures, threats.',
      surv: 'Survival', survSub: 'No clock, three mistakes, puzzles keep getting harder', survTitle: 'Survival', def5: 'default',
      cg: 'Game with the coach', cgSub: 'Play Mar’yana — she adapts to your level', cg_level: 'Mar’yana’s level', cg_white: 'White', cg_black: 'Black', cg_rand: 'Random', cg_start: 'Start game', cg_intro: 'Shall we play? I adapt to your level and can give a hint if needed.', cg_hint: 'Hint', cg_resign: 'Resign', cg_undo: 'Take back', cg_hl: 'Hints', cg_ul: 'Take-backs',
      cg_start_w: 'Your move — you play White.', cg_start_b: 'I start. You play Black.', cg_think: 'Thinking…', cg_check: 'Check! Careful.', cg_icheck: 'Check to you!', cg_cap: 'Oh, you took my piece!', cg_mycap: 'I took your piece. Watch your defence!',
      cg_blunder: 'Hm, that move seems to weaken your position. I can take it back — press “Take back”.', cg_good: ['Nice move!', 'Well played!', 'I like your plan.'], cg_hint1: 'Look at this piece — start with it.', cg_hint2: 'Here is where it should go.', cg_nohint: 'No hints left — you can do it yourself!',
      cg_win: 'You won! Bravo! I will play stronger next time.', cg_lose: 'I won this time. Do not be upset — I will play softer next time.', cg_draw: 'A draw. A worthy game!', cg_lvlup: 'Level', cg_resigned: 'You resigned. We will keep practising!', cg_over: 'Game over',
      lg_intro2: 'Every puzzle must be solved on the first try. A mistake or a hint means it does not count, and the attempt is spent. 3 attempts per day.', lg_fail: 'Mistake — the puzzle does not count. Study the solution and try again tomorrow.', lg_good: 'First try! Counted.', lg_lvlup: 'Level cleared! Bonus +100 points.', lg_left: 'Attempts today', lg_need: 'Counted', lg_noTry: 'No attempts left today. Come back tomorrow!', lg_btn: 'Solve puzzles', lg_wait: 'New attempts tomorrow', lg_pick: 'League', lg_replay: 'Replay (no points)', lg_failed_st: 'Not counted',
      lg_intro: 'Every day: three puzzles of your level. Solve all three to earn +100 points and unlock the next level.', lg_win: 'Three out of three! Level cleared, bonus +100 points. New puzzles tomorrow.', lg_one: '{n} more {t} today. Continue?', daily_win: 'Daily puzzle solved! Streak: {n} {d}.', rush_go: 'Ready? Time is running!', rush_end: 'Great run! Train every day and the score will grow.',
      cust_over: 'Out of attempts. Do not worry — a new set tomorrow.', cust_win: 'Set completed! Great job.'
    },
  };
  const t = (k, p) => { let s = (TX[lang()][k] != null ? TX[lang()][k] : TX.uk[k]); if (s == null) return k; if (typeof s === 'string' && p) for (const x in p) s = s.split('{' + x + '}').join(p[x]); return s; };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const dayWord = (n) => (lang() === 'en' ? (n === 1 ? 'day' : 'days') : n === 1 ? 'день' : n < 5 ? 'дні' : 'днів');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ------------------------------------------------------------------ coach: Maryana (own SVG drawing) */
  function coachSVG(mood) {
    const mouth = mood === 'happy' ? '<path d="M41 61q9 9 18 0q-9 3-18 0z" fill="#b3303f" stroke="#8d2230" stroke-width="1" stroke-linejoin="round"/><path d="M43.5 61.6q6.5 2 13 0" stroke="#fff" stroke-width="1.6" fill="none"/>'
      : mood === 'sad' ? '<path d="M42 64q8-6 16 0" stroke="#a63a46" stroke-width="2" fill="none" stroke-linecap="round"/>'
      : mood === 'think' ? '<path d="M43 63q7 2.5 14 0" stroke="#a63a46" stroke-width="2" fill="none" stroke-linecap="round"/>'
      : '<path d="M42 61q8 6.5 16 0" stroke="#a63a46" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    const brows = mood === 'sad' ? '<path d="M36 40q4-3 8-1M64 40q-4-3-8-1" stroke="#b07a1a" stroke-width="2" fill="none" stroke-linecap="round"/>'
      : mood === 'think' ? '<path d="M36 39q4-3 8-2M56 37q4-1 8 2" stroke="#b07a1a" stroke-width="2" fill="none" stroke-linecap="round"/>'
      : '<path d="M36 39q4-3 8-1M64 39q-4-3-8-1" stroke="#b07a1a" stroke-width="2" fill="none" stroke-linecap="round"/>';
    return `<svg viewBox="0 0 100 100" class="coachsvg">
      <rect width="100" height="100" fill="#8fb3e0"/>
      <g opacity=".22"><rect x="6" y="8" width="12" height="12" fill="#fff"/><rect x="30" y="8" width="12" height="12" fill="#fff"/><rect x="18" y="20" width="12" height="12" fill="#fff"/><rect x="82" y="68" width="12" height="12" fill="#fff"/></g>
      <path d="M22 52c-4 22 0 38 8 46l40 0c8-8 12-24 8-46c-1-22-14-34-28-34s-27 12-28 34z" fill="#f0c04f"/>
      <path d="M18 100c1-14 12-20 32-20s31 6 32 20z" fill="#fff" stroke="#d8dee9" stroke-width="1.2"/>
      <path d="M38 80l12 11l12-11l-5-3l-7 7l-7-7z" fill="#eef1f7" stroke="#cfd6e4" stroke-width="1"/>
      <path d="M50 91l-3 8h6z" fill="#e8ecf5"/>
      <rect x="43" y="66" width="14" height="15" rx="5" fill="#f2c8a2"/>
      <ellipse cx="50" cy="48" rx="19.5" ry="22.5" fill="#f8d5b4"/>
      <path d="M30.5 46c0-17 8-24 19.5-24s19.5 7 19.5 24c-4-9-9-13-12-15c-9 6-19 7-27 15z" fill="#f0c04f"/>
      <path d="M30 48c2-5 6-9 6-9c-3 7-4 14-1 22c-4-3-6-8-5-13z" fill="#e8b84c"/>
      <ellipse cx="41" cy="48" rx="3.1" ry="3.6" fill="#fff"/><ellipse cx="59" cy="48" rx="3.1" ry="3.6" fill="#fff"/>
      <circle cx="41.4" cy="48.4" r="2.3" fill="#2f6fb5"/><circle cx="59.4" cy="48.4" r="2.3" fill="#2f6fb5"/><circle cx="41.4" cy="48.4" r="1.1" fill="#12213a"/><circle cx="59.4" cy="48.4" r="1.1" fill="#12213a"/><circle cx="42.2" cy="47.4" r=".7" fill="#fff"/><circle cx="60.2" cy="47.4" r=".7" fill="#fff"/>
      <path d="M37.6 44.6q3.4-2 6.8 0M55.6 44.6q3.4-2 6.8 0" stroke="#3b2a14" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      ${brows}
      <path d="M50 51c-1 3-1.5 5 .8 5.4" stroke="#d9a47a" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <circle cx="36" cy="57" r="3.4" fill="#f4a39a" opacity=".5"/><circle cx="64" cy="57" r="3.4" fill="#f4a39a" opacity=".5"/>
      ${mouth}
      <path d="M33 38c4-11 12-15 17-15c6 0 14 5 17 15c-3-5-8-8-12-9c-5 6-15 9-22 9z" fill="#f0c04f" opacity=".0"/></svg>`;
  }
  const BOARD_MOODS = ['normal', 'happy', 'sad', 'think'];
  window.TrainCoach = { svg: coachSVG, moods: BOARD_MOODS };

  /* ------------------------------------------------------------------ data: puzzles, profile-synced training record */
  let PUZ = [], SORTED = [];
  function prep() {
    if (PUZ.length) return;
    PUZ = (window.PUZZLES || []).map((p, i) => ({ id: i, f: p.f, s: p.s.split(' '), th: p.t.split(','), r: p.r }));
    PUZ.forEach((p) => { p.n = Math.ceil(p.s.length / 2); p.side = p.f.split(' ')[1] === 'b' ? -1 : 1; });
    SORTED = PUZ.slice().sort((a, b) => a.r - b.r || a.id - b.id);
  }
  const pad = (n) => (n < 10 ? '0' : '') + n;
  const dkey = (d) => { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const dayNum = (key) => { const [y, m, d] = key.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
  const hash = (n) => { let x = (n | 0) + 0x9e3779b9; x = Math.imul(x ^ (x >>> 16), 0x85ebca6b); x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35); return (x ^ (x >>> 16)) >>> 0; };
  const P = () => A().Profile;
  function tr() { const d = P().data; if (!d.tr) d.tr = {}; const r = d.tr; r.days = r.days || {}; r.dly = r.dly || {}; r.sol = r.sol || 0; r.r3 = r.r3 || 0; r.r5 = r.r5 || 0; r.lvl = r.lvl || 1; return r; }
  let pushT = null;
  function commit() { P().save(); clearTimeout(pushT); pushT = setTimeout(() => P().push(), 600); }
  function markDay() { const r = tr(), k = dkey(); if (!r.days[k]) { r.days[k] = 1; const ks = Object.keys(r.days).sort(); while (ks.length > 800) delete r.days[ks.shift()]; } commit(); }
  function streakOf(r) {
    const days = r.days; let d = new Date(); if (!days[dkey(d)]) d.setDate(d.getDate() - 1);
    let n = 0; while (days[dkey(d)]) { n++; d.setDate(d.getDate() - 1); } return n;
  }
  function stats() { const r = tr(); return { days: Object.keys(r.days).length, streak: streakOf(r), sol: r.sol, r3: r.r3, r5: r.r5, rs: r.rs || 0, lvl: r.lvl }; }
  let S = null;                                           // device-local session state (today's sets, custom choices)
  function st() { const uid = A().me.id; if (!S || S.uid !== uid) { S = safe.get('chess.train.' + uid, null) || {}; S.uid = uid; } return S; }
  const saveS = () => safe.set('chess.train.' + st().uid, S);

  function levelSet(lvl) {
    prep(); const N = SORTED.length; if (!N) return [];
    const k = Math.min(159, Math.max(0, lvl - 1)), a = Math.floor((k * N) / 160), b = Math.max(a + 3, Math.floor(((k + 1) * N) / 160));
    const chunk = SORTED.slice(a, Math.min(N, b)); while (chunk.length < 3) chunk.push(SORTED[(a + chunk.length) % N]);
    const out = [], used = new Set(); let i = hash(lvl * 31);
    const order = chunk.map((p, j) => [hash(i + j), p]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
    for (const p of order) { if (out.length < 3 && !out.some((q) => q.th[0] === p.th[0]) && !used.has(p.id)) { out.push(p); used.add(p.id); } }
    for (const p of order) { if (out.length < 3 && !used.has(p.id)) { out.push(p); used.add(p.id); } }
    return out.sort((x, y) => x.r - y.r);
  }
  function dailyPuzzle() {
    prep(); const pool = SORTED.filter((p) => p.r >= 700 && p.r <= 1500 && p.n <= 3); const arr = pool.length ? pool : SORTED;
    return arr[hash(dayNum(dkey())) % arr.length];
  }
  const sideName = (p) => (p.side === 1 ? t('white') : t('black'));
  function introText(p) {
    const th = p.th; const key = th.includes('backrank') ? 'backrank' : th.find((x) => /^mate\d$/.test(x)) || ['fork', 'sacrifice', 'hanging', 'promotion', 'quiet', 'endgame'].find((x) => th.includes(x)) || 'material';
    return t('i_' + key, { side: sideName(p) });
  }
  function lessonText(p) { const th = p.th; const k = th.some((x) => /^mate\d$/.test(x)) ? 'mate' : ['fork', 'sacrifice', 'hanging', 'promotion', 'quiet', 'backrank', 'endgame'].find((x) => th.includes(x)) || 'material'; return t('lesson_' + (th.includes('backrank') ? 'backrank' : k)); }
  function hintText(p) { const th = p.th; const k = th.some((x) => /^mate\d$/.test(x)) ? 'mate' : ['fork', 'hanging', 'sacrifice', 'quiet', 'promotion'].find((x) => th.includes(x)); return t('h1_' + (k || 'def')); }
  const themeLabel = (p) => t('th_' + (p.th.find((x) => /^mate\d$/.test(x)) || p.th[0]));

  /* ------------------------------------------------------------------ puzzle player (board + coach) */
  const Pz = { p: null, bd: null, idx: 0, flip: false, sel: -1, targets: {}, last: null, busy: false, mistakes: 0, hints: 0, hintLv: 0, opts: null, done: false, els: {}, sqs: {}, timers: [], drag: null };
  const ALL = (() => { const a = []; for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) a.push(r * 16 + f); return a; })();
  const colOf = (s) => (Pz.flip ? 7 - (s & 7) : s & 7), rowOf = (s) => (Pz.flip ? s >> 4 : 7 - (s >> 4));
  const place = (el, s) => { el.style.transform = `translate(${colOf(s) * 100}%,${rowOf(s) * 100}%)`; };
  const later = (fn, ms) => { const id = setTimeout(fn, ms); Pz.timers.push(id); return id; };
  function clearTimers() { Pz.timers.forEach(clearTimeout); Pz.timers = []; }
  function coachSay(text, mood) { const av = $('#pzAv'); if (av && av.dataset.mood !== mood) { av.innerHTML = coachSVG(mood || 'normal'); av.dataset.mood = mood || 'normal'; } const m = $('#pzMsg'); if (m) { m.textContent = text; m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); } }
  function buildBoard() {
    const bd = $('#pBoard'); bd.innerHTML = ''; Pz.sqs = {}; Pz.els = {};
    for (const s of ALL) {
      const d = document.createElement('div'); d.className = 'sq'; d.style.left = colOf(s) * 12.5 + '%'; d.style.top = rowOf(s) * 12.5 + '%';
      const dark = ((s & 7) + (s >> 4)) % 2 === 0;
      if (colOf(s) === 0) { const c = document.createElement('div'); c.className = 'coord r'; c.textContent = (s >> 4) + 1; c.style.color = dark ? 'var(--coord-d)' : 'var(--coord-l)'; d.appendChild(c); }
      if (rowOf(s) === 7) { const c = document.createElement('div'); c.className = 'coord f'; c.textContent = 'abcdefgh'[s & 7]; c.style.color = dark ? 'var(--coord-d)' : 'var(--coord-l)'; d.appendChild(c); }
      bd.appendChild(d); Pz.sqs[s] = d;
    }
    for (const s of ALL) { const v = Pz.bd.sq[s]; if (!v) continue; const el = document.createElement('div'); el.className = 'pc'; el.innerHTML = window.pieceSVG(Math.abs(v), v > 0 ? 1 : -1); place(el, s); bd.appendChild(el); Pz.els[s] = el; }
    paint();
  }
  function paint() {
    for (const s of ALL) Pz.sqs[s].className = 'sq';
    if (Pz.last) { Pz.sqs[C.mFrom(Pz.last)].classList.add('last'); Pz.sqs[C.mTo(Pz.last)].classList.add('last'); }
    if (Pz.sel >= 0) { Pz.sqs[Pz.sel].classList.add('sel'); for (const k in Pz.targets) { Pz.sqs[k].classList.add('hint'); if (Pz.bd.sq[k]) Pz.sqs[k].classList.add('cap'); } }
    if (Pz.bd.inCheck()) Pz.sqs[Pz.bd.king[Pz.bd.turn === 1 ? 0 : 1]].classList.add('chk');
    if (Pz.hintFrom != null && Pz.hintFrom >= 0) Pz.sqs[Pz.hintFrom].classList.add('hsq');
    if (Pz.hintTo != null && Pz.hintTo >= 0) Pz.sqs[Pz.hintTo].classList.add('hsq');
  }
  function visual(m) {
    const from = C.mFrom(m), to = C.mTo(m), pr = C.mPromo(m), p = Pz.bd.sq[from], us = Pz.bd.turn, el = Pz.els[from]; delete Pz.els[from];
    if (Pz.els[to]) { Pz.els[to].remove(); delete Pz.els[to]; }
    if (Math.abs(p) === C.P && (from & 7) !== (to & 7) && !Pz.bd.sq[to]) { const cs = to - 16 * us; if (Pz.els[cs]) { Pz.els[cs].remove(); delete Pz.els[cs]; } }
    if (Math.abs(p) === C.K && Math.abs(to - from) === 2) { const rf = to > from ? from + 3 : from - 4, rt = to > from ? from + 1 : from - 1; if (Pz.els[rf]) { Pz.els[rt] = Pz.els[rf]; delete Pz.els[rf]; place(Pz.els[rt], rt); } }
    if (el) { Pz.els[to] = el; el.classList.remove('drag'); el.style.zIndex = ''; place(el, to); if (pr) el.innerHTML = window.pieceSVG(pr, us); }
  }
  function sound(m, mate) { const S_ = A().Sound; if (!S_) return; const cap = Pz.bd.sq[C.mTo(m)] !== 0; try { S_.play(mate ? 'mate' : Pz.bd.inCheck() ? 'check' : cap ? 'capture' : 'move'); } catch (e) { /* ignore */ } }
  function apply(m) { // animate + make
    visual(m); const cap = Pz.bd.sq[C.mTo(m)] !== 0; Pz.bd.make(m); Pz.last = m; Pz.sel = -1; Pz.targets = {}; Pz.hintFrom = Pz.hintTo = -1;
    const mate = !Pz.bd.moves().length && Pz.bd.inCheck(); const S_ = A().Sound;
    if (S_) { try { S_.play(mate ? 'mate' : Pz.bd.inCheck() ? 'check' : cap ? 'capture' : 'move'); } catch (e) { /* ignore */ } }
    paint(); return mate;
  }
  function legalFor(from) { const t_ = {}; for (const m of Pz.bd.moves()) if (C.mFrom(m) === from) (t_[C.mTo(m)] = t_[C.mTo(m)] || []).push(m); return t_; }
  function judge(m) {
    const exp = Pz.p.s[Pz.idx]; if (C.uci(m) === exp) return true;
    if (Pz.p.th.some((x) => /^mate\d$/.test(x))) { Pz.bd.make(m); const mate = !Pz.bd.moves().length && Pz.bd.inCheck(); Pz.bd.unmake(); if (mate) return true; }
    return false;
  }
  function attempt(from, to) {
    if (Pz.game) return cgAttempt(from, to);
    if (Pz.busy || Pz.done) return;
    const cands = Pz.targets[to] || legalFor(from)[to]; if (!cands) return;
    let m = cands[0]; if (cands.length > 1) { const exp = Pz.p.s[Pz.idx]; m = cands.find((x) => C.uci(x) === exp) || cands.find((x) => C.mPromo(x) === C.Q) || cands[0]; }
    if (judge(m)) {
      Pz.busy = true; const mate = apply(m); Pz.idx = judgeIdxAfter(m);
      if (Pz.idx >= Pz.p.s.length || mate) return solved();
      coachSay(pick(t('ok1')), 'happy');
      later(() => { const rep = Pz.bd.findMove(Pz.p.s[Pz.idx]); if (rep) apply(rep); Pz.idx++; Pz.busy = false; if (Pz.idx >= Pz.p.s.length) return solved(); coachSay(t('opp'), 'normal'); paint(); }, 520);
    } else {
      Pz.mistakes++; Pz.sel = -1; Pz.targets = {}; const sq = Pz.sqs[to]; paint(); if (sq) { sq.classList.add('bad'); setTimeout(() => sq.classList.remove('bad'), 420); }
      const el = Pz.els[from]; if (el) { place(el, from); }
      const S_ = A().Sound; if (S_) { try { S_.play('over'); } catch (e) { /* ignore */ } }
      coachSay(pick(t('bad')), 'sad'); if (Pz.opts && Pz.opts.onWrong) Pz.opts.onWrong(Pz.mistakes);
    }
  }
  const judgeIdxAfter = () => Pz.idx + 1;
  function solved() {
    Pz.done = true; Pz.busy = false;
    const lines = Pz.opts && Pz.opts.quiet ? [pick(t('ok_last'))] : [pick(t('ok_last')), lessonText(Pz.p)];
    coachSay(lines.join(' '), 'happy'); setNext(true); if (Pz.opts && Pz.opts.onSolved) Pz.opts.onSolved({ mistakes: Pz.mistakes, hints: Pz.hints });
  }
  function setNext(on) { const b = $('#pzNext'); if (b) { b.hidden = !on; b.textContent = (Pz.opts && Pz.opts.nextLabel) || t('next'); } const h = $('#pzHint'); if (h) h.hidden = on || !!(Pz.opts && Pz.opts.noHint); }
  function hint() {
    if (Pz.done || Pz.busy) return; Pz.hints++; if (Pz.opts && Pz.opts.onHint) Pz.opts.onHint(); const mv = Pz.bd.findMove(Pz.p.s[Pz.idx]); if (!mv) return;
    if (Pz.hintLv === 0) { Pz.hintLv = 1; Pz.hintFrom = C.mFrom(mv); Pz.hintTo = -1; coachSay(hintText(Pz.p) + ' ' + t('h1_on'), 'think'); }
    else { Pz.hintLv = 2; Pz.hintFrom = C.mFrom(mv); Pz.hintTo = C.mTo(mv); coachSay(t('h2'), 'think'); }
    paint();
  }
  /* pointer input: tap-tap or drag */
  function sqAt(e) { const r = $('#pBoard').getBoundingClientRect(); let c = Math.floor(((e.clientX - r.left) / r.width) * 8), rw = Math.floor(((e.clientY - r.top) / r.height) * 8); if (c < 0 || c > 7 || rw < 0 || rw > 7) return -1; return Pz.flip ? (rw * 16 + (7 - c)) : ((7 - rw) * 16 + c); }
  function onDown(e) {
    if (!Pz.p || Pz.busy || Pz.done) return; const s = sqAt(e); if (s < 0) return; const v = Pz.bd.sq[s]; e.preventDefault();
    if (Pz.sel >= 0 && Pz.targets[s]) { const f = Pz.sel; attempt(f, s); return; }
    if (v && (v > 0) === (Pz.bd.turn > 0)) { Pz.sel = s; Pz.targets = legalFor(s); Pz.hintFrom = Pz.hintTo = -1; paint(); const el = Pz.els[s]; Pz.drag = { s, el, x: e.clientX, y: e.clientY, moved: false }; try { $('#pBoard').setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } }
    else { Pz.sel = -1; Pz.targets = {}; paint(); }
  }
  function onMove(e) {
    const d = Pz.drag; if (!d) return; if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) return; d.moved = true;
    const r = $('#pBoard').getBoundingClientRect(), w = r.width / 8; d.el.classList.add('drag'); d.el.style.transform = `translate(${((e.clientX - r.left - w / 2) / w) * 100}%,${((e.clientY - r.top - w / 2) / w) * 100}%)`;
  }
  function onUp(e) {
    const d = Pz.drag; Pz.drag = null; if (!d) return; d.el.classList.remove('drag');
    if (!d.moved) return; const s = sqAt(e);
    if (s >= 0 && s !== d.s && Pz.targets[s]) attempt(d.s, s); else { place(d.el, d.s); }
  }
  function pzStart(p, opts) {
    prep(); clearTimers(); Pz.p = p; Pz.bd = new C.Board(p.f); Pz.idx = 0; Pz.flip = p.side === -1; Pz.sel = -1; Pz.targets = {}; Pz.last = null; Pz.busy = false; Pz.mistakes = 0; Pz.hints = 0; Pz.hintLv = 0; Pz.hintFrom = Pz.hintTo = -1; Pz.opts = opts || {}; Pz.done = false; Pz.game = !!(opts && opts.game);
    $('#pzTitle').textContent = Pz.opts.title || ''; $('#pzStat').innerHTML = Pz.opts.stat || ''; $('#pzProg').innerHTML = Pz.opts.prog || '';
    A().show('puzScr'); setNext(false); buildBoard();
    const b = $('#pBoard'); if (!b.dataset.bound) { b.dataset.bound = 1; b.addEventListener('pointerdown', onDown); b.addEventListener('pointermove', onMove); b.addEventListener('pointerup', onUp); b.addEventListener('pointercancel', onUp); }
    coachSay(Pz.opts.intro || introText(p), 'think');
  }

  /* ------------------------------------------------------------------ icons + hub UI */
  const IC = {
    daily: '<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#f0b429"/><circle cx="24" cy="24" r="8.5" fill="#fff6d6"/><g stroke="#fff6d6" stroke-width="3" stroke-linecap="round"><path d="M24 6v5M24 37v5M6 24h5M37 24h5M11.3 11.3l3.5 3.5M33.2 33.2l3.5 3.5M11.3 36.7l3.5-3.5M33.2 14.8l3.5-3.5"/></g></svg>',
    puzzles: '<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#6fae3f"/><path d="M13 17h7a4 4 0 1 1 8 0h7v7a4 4 0 1 0 0 8v7H13v-7a4 4 0 1 0 0-8z" transform="translate(0 -3) scale(1 1.08)" fill="#fff" opacity=".95"/></svg>',
    surv: '<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#c0392b"/><path d="M24 40C11 30 9 21 14 15c4-4 8-2 10 2 2-4 6-6 10-2 5 6 3 15-10 25z" fill="#fff"/></svg>',
    cg: '<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#8e5bd6"/><path d="M24 9a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM17 38c0-7 3-10 5-14h4c2 4 5 7 5 14z" fill="#fff"/></svg>',
    rush: '<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#e8742c"/><path d="M27 6L12 27h9l-3 15 17-23h-10z" fill="#fff4e0"/></svg>',
    custom: '<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#3d86d6"/><g stroke="#e8f2ff" stroke-width="3.2" stroke-linecap="round"><path d="M10 15h28M10 24h28M10 33h28"/></g><g fill="#fff" stroke="#3d86d6" stroke-width="2"><circle cx="18" cy="15" r="4.2"/><circle cx="31" cy="24" r="4.2"/><circle cx="22" cy="33" r="4.2"/></g></svg>',
  };
  const LGCOL = ['#a9744a', '#cd7f32', '#c3cad3', '#f0c24b', '#7fd6e8', '#5aa7ff', '#c15bff', '#ff5a4d'];
  const badge = (lg, n, size) => `<svg viewBox="0 0 40 46" width="${size || 40}" height="${Math.round((size || 40) * 1.15)}"><path d="M20 2l16 5v14c0 11-7 18-16 23C11 39 4 32 4 21V7z" fill="${LGCOL[lg]}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/><path d="M20 6l12 3.8V21c0 8.6-5.2 14.2-12 18.2" fill="rgba(255,255,255,.18)"/><text x="20" y="28" text-anchor="middle" font-size="16" font-weight="800" font-family="sans-serif" fill="#fff" stroke="rgba(0,0,0,.35)" stroke-width=".6">${n}</text></svg>`;
  let page = 'hub';
  const body = () => $('#trainBody');
  function coachCard(text, mood) { return `<div class="coach"><div class="cav" data-mood="${mood || 'happy'}">${coachSVG(mood || 'happy')}</div><div class="cbub">${esc(text)}</div></div>`; }
  function renderHub() {
    prep(); page = 'hub'; const s = stats(), k = dkey(), dailyDone = !!tr().dly[k], lvl = tr().lvl, lg = Math.min(7, Math.floor((lvl - 1) / 20)), lk = ((lvl - 1) % 20) + 1;
    const lgUsed = st().lgDay && st().lgDay.date === k ? st().lgDay.used : 0;
    const g = pick(TX[lang()].greet) + (s.streak > 1 ? ' ' + t('greetStreak', { n: s.streak, d: dayWord(s.streak) }) : '');
    body().innerHTML = `<h2 class="title">${t('title')}</h2>${coachCard(g, 'happy')}
      <div class="trstats"><div><b>🔥 ${s.streak}</b><small>${t('streak')}</small></div><div><b>📅 ${s.days}</b><small>${t('days')}</small></div><div><b>🧩 ${s.sol}</b><small>${t('solved')}</small></div></div>
      <button class="trcard" data-act="daily"><i>${IC.daily}</i><span><b>${t('daily')}</b><small>${dailyDone ? t('doneToday') : t('dailySub')}</small></span><em class="${dailyDone ? 'ok' : ''}">${dailyDone ? '✓' : '›'}</em></button>
      <button class="trcard" data-act="league"><i>${IC.puzzles}</i><span><b>${t('puzzles')}</b><small>${t('lg' + lg)} · ${t('level')} ${lk}/20 · ${t('lg_left')}: ${3 - lgUsed}/3</small></span><em>${badge(lg, lk, 30)}</em></button>
      <button class="trcard" data-act="rush"><i>${IC.rush}</i><span><b>${t('rush')}</b><small>${t('best')}: 3 ${t('min')} — ${s.r3} · 5 ${t('min')} — ${s.r5}</small></span><em>›</em></button>
      <button class="trcard" data-act="cg"><i>${IC.cg}</i><span><b>${t('cg')}</b><small>${t('cgSub')}</small></span><em>›</em></button>
      <button class="trcard" data-act="custom"><i>${IC.custom}</i><span><b>${t('custom')}</b><small>${t('customRules').split('.')[0]}.</small></span><em>›</em></button>
      <button class="big ghost" data-act="home">${t('back')}</button>`;
  }
  function navTo(p) { if (p === 'hub') renderHub(); else if (p === 'league') renderLeague(); else if (p === 'rush') renderRush(); else if (p === 'cg') renderCoachGame(); else if (p === 'custom') renderCustom(); A().show('trainScr', true); }
  function back() { // returns true when handled inside the trainer
    const scr = document.querySelector('.screen.active'); const id = scr && scr.id;
    if (id === 'puzScr') { endRushQuiet(); if (Pz.game) { CG.on = false; CG.over = true; clearTimers(); } const to = Pz.opts && Pz.opts.backTo; navTo(to || 'hub'); return true; }
    if (id === 'trainScr' && page !== 'hub') { navTo('hub'); return true; }
    return false;
  }
  const $act = (e) => { const b = e.target.closest('[data-act]'); return b ? b.dataset.act : null; };

  /* ------------------------------------------------------------------ mode: daily */
  function openDaily() {
    const p = dailyPuzzle(), k = dkey(), was = !!tr().dly[k];
    pzStart(p, { title: t('daily'), backTo: 'hub', prog: '', nextLabel: t('close'),
      onSolved: (i) => { const r = tr(); if (!r.dly[k]) { r.dly[k] = 1; r.sol++; const ks = Object.keys(r.dly).sort(); while (ks.length > 60) delete r.dly[ks.shift()]; markDay(); if (!was) { const sv = streakOf(r); coachSay(t('daily_win', { n: sv, d: dayWord(sv) }) + ' ' + lessonText(p), 'happy'); } } },
    });
    $('#pzNext').onclick = () => navTo('hub'); $('#pzHint').onclick = hint;
  }

  /* ------------------------------------------------------------------ mode: leagues (map of levels, first-try only, 3 attempts a day) */
  let viewLg = -1, lastCur = -1;
  const needFor = (lvl) => 5 + Math.min(7, Math.floor((lvl - 1) / 20));
  function levelSeq(lvl) { // pool of puzzles near this level's difficulty, stable order
    prep(); const N = SORTED.length; if (!N) return [];
    const c = Math.floor(((lvl - 1) * N) / 160), out = [];
    for (let d = 0; d < 16 && out.length < 12; d++) { const i = c + (d % 2 ? -((d + 1) >> 1) : d >> 1); if (i >= 0 && i < N) out.push(SORTED[i]); }
    return out.map((p, j) => [hash(lvl * 17 + j), p]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  }
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join(''); };
  const THEME = [ // ground colour, road, decorations
    { bg: '#5f8f3b', road: '#a9744a', deco: ['hut', 'tree', 'hut', 'tree'] }, { bg: '#6a8f4a', road: '#cd7f32', deco: ['house', 'tree', 'house', 'tree'] },
    { bg: '#6f8f98', road: '#c3cad3', deco: ['tower', 'house', 'tower', 'tree'] }, { bg: '#b6a257', road: '#f0c24b', deco: ['dome', 'house', 'dome', 'palm'] },
    { bg: '#7aa6bb', road: '#7fd6e8', deco: ['spire', 'crystal', 'spire', 'tree'] }, { bg: '#4f7fc4', road: '#5aa7ff', deco: ['crystal', 'tower', 'crystal', 'spire'] },
    { bg: '#6a4f9c', road: '#c15bff', deco: ['castle', 'tower', 'castle', 'spire'] }, { bg: '#0f9ae0', road: '#ffffff', deco: [] } ];
  function deco(kind, col) {
    const w = '#e9dcc3', wd = '#c9b894', d = shade(col, .7), L = shade(col, 1.15), g = '#3f7a2e';
    const S = {
      hut: `<path d="M8 40V24l20-14 20 14v16z" fill="${w}"/><path d="M4 26L28 8l24 18z" fill="${d}"/><rect x="23" y="28" width="9" height="12" fill="#6b4a2a"/>`,
      house: `<rect x="8" y="22" width="40" height="18" fill="${w}"/><path d="M4 24L28 6l24 18z" fill="${col}"/><rect x="12" y="27" width="8" height="8" fill="#6aa9d6"/><rect x="34" y="27" width="8" height="8" fill="#6aa9d6"/><rect x="24" y="28" width="8" height="12" fill="#6b4a2a"/>`,
      tower: `<rect x="16" y="14" width="24" height="26" fill="${w}"/><path d="M12 14h32l-4-8h-4v4h-4V6h-8v4h-4V6h-4z" fill="${wd}"/><rect x="25" y="22" width="6" height="10" rx="3" fill="#44566a"/><rect x="16" y="14" width="24" height="3" fill="${col}"/>`,
      dome: `<rect x="10" y="24" width="36" height="16" fill="${w}"/><path d="M10 24a18 18 0 0 1 36 0z" fill="${col}"/><rect x="26" y="4" width="4" height="8" fill="${L}"/><rect x="22" y="28" width="12" height="12" rx="6" fill="#6b4a2a"/>`,
      spire: `<rect x="18" y="20" width="20" height="20" fill="${w}"/><path d="M14 20L28 0l14 20z" fill="${col}"/><rect x="25" y="27" width="6" height="13" fill="#44566a"/>`,
      crystal: `<path d="M28 2l14 16-6 22H20L14 18z" fill="${col}"/><path d="M28 2l-6 16 6 22 8-22z" fill="${L}" opacity=".7"/><path d="M14 18h28" stroke="#fff" stroke-opacity=".5"/>`,
      castle: `<rect x="8" y="18" width="40" height="22" fill="${w}"/><path d="M8 18V8h6v4h6V8h6v4h6V8h6v4h4V8h4v10z" fill="${wd}"/><path d="M22 40V30a6 6 0 0 1 12 0v10z" fill="#44566a"/><path d="M28 0v8" stroke="${col}" stroke-width="2"/><path d="M28 0l10 3-10 3z" fill="${col}"/>`,
      tree: `<rect x="25" y="28" width="6" height="12" fill="#6b4a2a"/><circle cx="28" cy="20" r="14" fill="${g}"/><circle cx="22" cy="24" r="9" fill="#4f9238"/>`,
      palm: `<path d="M28 40c-2-10 0-20 2-28" stroke="#8a6a3a" stroke-width="4" fill="none"/><path d="M30 12c-10-8-20-2-22 2M30 12c10-8 18-2 20 2M30 12c-6-12-16-10-18-8M30 12c6-12 16-10 18-8" stroke="#4f9238" stroke-width="5" fill="none" stroke-linecap="round"/>` };
    return `<svg viewBox="0 0 56 44" class="mdeco">${S[kind] || ''}</svg>`;
  }
  function altar(col) {
    const L = shade(col, 1.2), d = shade(col, .65);
    return `<svg viewBox="0 0 120 100" class="maltar"><ellipse cx="60" cy="90" rx="52" ry="8" fill="rgba(0,0,0,.25)"/><path d="M12 88l8-12h80l8 12z" fill="#cfc6b3"/><path d="M24 76l8-10h56l8 10z" fill="#e4dccb"/><rect x="42" y="38" width="36" height="28" fill="#efe8d8"/><rect x="38" y="30" width="44" height="10" rx="3" fill="#d6ccb6"/><path d="M42 30c0-12 6-14 18-14s18 2 18 14z" fill="${d}"/><path d="M60 0l10 14-10 14-10-14z" fill="${col}"/><path d="M60 0l-10 14 10 14z" fill="${L}"/><circle cx="60" cy="14" r="22" fill="${col}" opacity=".18"/></svg>`;
  }
  function gate() {
    return `<svg viewBox="0 0 140 110" class="maltar"><ellipse cx="70" cy="102" rx="60" ry="7" fill="rgba(0,0,0,.2)"/><rect x="10" y="30" width="22" height="70" fill="#eef6fb"/><rect x="108" y="30" width="22" height="70" fill="#eef6fb"/><path d="M10 40a60 40 0 0 1 120 0v-14a60 36 0 0 0-120 0z" fill="#d9ecf8"/><path d="M10 34a60 38 0 0 1 120 0" stroke="#fff" stroke-width="10" fill="none"/><circle cx="70" cy="18" r="14" fill="#f6c744" stroke="#e0a21c" stroke-width="3"/><path d="M63 21l7-9 7 9z" fill="#fff"/><rect x="34" y="52" width="72" height="48" fill="#0d6fa8" opacity=".55"/><path d="M70 52v48M34 76h72" stroke="#f6c744" stroke-width="3"/></svg>`;
  }
  function cloud(kind, label) {
    const col = kind === 'dn' ? ['#f6c744', '#e0a21c'] : kind === 'cur' ? ['#ffffff', '#cfe6f7'] : ['#d9ecf8', '#a9cde6'];
    const body = `<g fill="${col[1]}"><circle cx="24" cy="46" r="15"/><circle cx="56" cy="46" r="15"/><circle cx="40" cy="52" r="17"/></g><g fill="${col[0]}"><circle cx="22" cy="40" r="15"/><circle cx="58" cy="40" r="15"/><circle cx="40" cy="30" r="19"/><circle cx="40" cy="46" r="17"/></g>`;
    const mark = kind === 'dn' ? '<path d="M27 40l9 9 18-20" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' : `<text x="40" y="49" text-anchor="middle" font-size="24" font-weight="900" fill="${kind === 'cur' ? '#2a6aa5' : '#5f8fb3'}">${label}</text>`;
    return `<svg viewBox="0 0 80 72" class="cld">${body}${mark}</svg>`;
  }
  function tile(kind, label, lg) {
    const c = LGCOL[lg], top = kind === 'dn' ? c : kind === 'cur' ? shade(c, 1.25) : '#9aa3ab', side = shade(top, .62), op = kind === 'lk' ? '.85' : '1';
    const mark = kind === 'dn' ? '<path d="M28 31l9 9 17-19" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' : `<text x="40" y="39" text-anchor="middle" font-size="22" font-weight="900" fill="${kind === 'cur' ? '#fff' : '#eef1f4'}" stroke="rgba(0,0,0,.35)" stroke-width=".8">${label}</text>`;
    return `<svg viewBox="0 0 80 72" class="cld" opacity="${op}"><path d="M40 16L74 36 40 56 6 36z" fill="${side}" transform="translate(0 8)"/><path d="M6 44v-8L40 56v8z" fill="${side}"/><path d="M74 44v-8L40 56v8z" fill="${shade(side, .85)}"/><path d="M40 12L74 32 40 52 6 32z" fill="${top}" stroke="rgba(255,255,255,.35)" stroke-width="1.5"/>${mark}</svg>`;
  }
  const PAWN = '<svg viewBox="0 0 40 52" class="mpawn"><ellipse cx="20" cy="48" rx="15" ry="4" fill="rgba(0,0,0,.25)"/><path d="M12 46c0-9 5-12 5-18h6c0 6 5 9 5 18z" fill="#6fae3f"/><circle cx="20" cy="14" r="9" fill="#7cc245"/><ellipse cx="20" cy="27" rx="9" ry="3.5" fill="#5c9a33"/><circle cx="17" cy="11" r="3" fill="#a5dd7a" opacity=".7"/></svg>';
  const STEP = 86, TOP = 110;
  function renderLeague() {
    prep(); page = 'league'; const r = tr(), s = st(), k = dkey(), lvl = r.lvl, curLg = Math.min(7, Math.floor((lvl - 1) / 20));
    if (viewLg < 0 || viewLg > curLg || lastCur !== curLg) viewLg = curLg; lastCur = curLg;
    const used = s.lgDay && s.lgDay.date === k ? s.lgDay.used : 0, left = Math.max(0, 3 - used), need = needFor(lvl), prog = (s.lgProg && s.lgProg[lvl]) || 0;
    const cur = viewLg === curLg, X = [50, 70, 50, 30], TH = THEME[viewLg], legend = viewLg === 7, H = TOP + 20 * STEP + 40;
    let nodes = '', pts = [], decos = '';
    for (let j = 20; j >= 1; j--) {
      const L = viewLg * 20 + j, kind = L < lvl ? 'dn' : L === lvl ? 'cur' : 'lk', idx = 20 - j, x = X[j % 4], y = TOP + idx * STEP; pts.push([x, y + 40]);
      const av = kind === 'cur' ? `<div class="mav">${(A().me.photo ? `<img src="${esc(A().me.photo)}" alt="">` : `<b>${esc((A().me.name || '?').slice(0, 1))}</b>`)}</div>${PAWN}` : '';
      nodes += `<button class="mnode ${kind}" data-act="lv" data-l="${L}" style="left:${x}%;top:${y}px" ${kind === 'lk' ? 'disabled' : ''}>${av}${legend ? cloud(kind, j) : tile(kind, j, viewLg)}</button>`;
      if (!legend && j % 2 === 0) { const dx = x >= 50 ? 14 : 86, kd = TH.deco[(j / 2) % TH.deco.length]; decos += `<div class="mdc" style="left:${dx}%;top:${y + 10}px">${deco(kd, LGCOL[viewLg])}</div>`; }
    }
    let road = ''; if (!legend) { let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const p0 = pts[i - 1], p1 = pts[i], my = (p0[1] + p1[1]) / 2; d += ` C${p0[0]} ${my} ${p1[0]} ${my} ${p1[0]} ${p1[1]}`; } const rc = TH.road; road = `<svg class="mroad" viewBox="0 0 100 ${H}" preserveAspectRatio="none"><path d="${d}" stroke="${shade(rc, .6)}" stroke-width="34" fill="none" vector-effect="non-scaling-stroke" stroke-linecap="round"/><path d="${d}" stroke="${rc}" stroke-width="26" fill="none" vector-effect="non-scaling-stroke" stroke-linecap="round"/><path d="${d}" stroke="rgba(255,255,255,.4)" stroke-width="3" stroke-dasharray="3 9" fill="none" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>`; }
    const goal = `<div class="mgoal" style="left:50%;top:6px">${legend ? gate() : altar(LGCOL[viewLg])}</div>`;
    const pct = cur ? Math.round((prog / need) * 100) : 100;
    body().innerHTML = `<div class="lgmap"><div class="mhead">${badge(viewLg, viewLg + 1, 34)}<b>${t('lg' + viewLg)}</b></div>
      <div class="mscroll" id="mScroll" style="background-color:${TH.bg}"><div class="mfield" style="height:${H}px">${road}${decos}${goal}${nodes}</div></div>
      <div class="mstat"><b>${P().data.pts}</b><span>🔥 ${stats().streak}</span><span>${t('lg_left')}: ${left}/3</span><div class="mbar"><i style="width:${pct}%"></i><em>${cur ? prog + '/' + need : ''}</em></div></div>
      <div class="mfoot"><button class="mlist" data-act="lgpick" aria-label="${t('lg_pick')}">☰</button>${left > 0 && cur ? `<button class="mgo" data-act="lgplay">${t('lg_btn')}</button>` : `<button class="mgo off" disabled>${cur ? t('lg_wait') : t('lg_replay')}</button>`}</div>
      <div class="mhint">${t('lg_intro2')}</div><button class="big ghost" data-act="hub">${t('back')}</button></div>`;
    const sc = $('#mScroll'); if (sc) { const cy = cur ? TOP + (20 - ((lvl - 1) % 20 + 1)) * STEP : 0; sc.scrollTop = Math.max(0, cy - 170); }
  }
  function pickLeague() {
    const lvl = tr().lvl, curLg = Math.min(7, Math.floor((lvl - 1) / 20)); let h = '';
    for (let i = 0; i <= curLg; i++) h += `<button class="big ${i === viewLg ? 'primary' : 'ghost'}" data-v="${i}">${t('lg' + i)}</button>`;
    A().showModal(`<h3>${t('lg_pick')}</h3>${h}<button class="big" id="lgX">${t('close')}</button>`, (box) => {
      box.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => { viewLg = +b.dataset.v; A().hideModal(); renderLeague(); }; });
      box.querySelector('#lgX').onclick = () => A().hideModal();
    });
  }
  function playLevel(lvl, replay) {
    const s = st(), k = dkey(), seq = levelSeq(lvl); if (!seq.length) return;
    s.lgTry = s.lgTry || {}; s.lgProg = s.lgProg || {}; let p;
    if (replay) p = seq[hash(Date.now() >> 10) % seq.length];
    else {
      if (!s.lgDay || s.lgDay.date !== k) s.lgDay = { date: k, used: 0 };
      if (s.lgDay.used >= 3) { A().toast(t('lg_noTry')); return renderLeague(); }
      const n = s.lgTry[lvl] || 0; p = seq[n % seq.length]; s.lgTry[lvl] = n + 1; s.lgDay.used++; saveS();
    }
    const lg = Math.min(7, Math.floor((lvl - 1) / 20)), lk = ((lvl - 1) % 20) + 1; let failed = false;
    const markFail = () => { if (failed || replay) return; failed = true; $('#pzProg').innerHTML = '<span class="pfail">✗ ' + t('lg_failed_st') + '</span>'; };
    pzStart(p, { title: `${t('lg' + lg)} · ${t('level')} ${lk}`, backTo: 'league', nextLabel: t('close'), prog: replay ? t('lg_replay') : '',
      onWrong: () => { markFail(); coachSay(t('lg_fail'), 'sad'); },
      onHint: markFail,
      onSolved: (res) => {
        $('#pzNext').onclick = () => navTo('league');
        if (replay) return;
        const r = tr(); r.sol++; markDay();
        if (failed || res.mistakes || res.hints) { saveS(); commit(); coachSay(t('lg_fail'), 'sad'); return; }
        s.lgProg[lvl] = (s.lgProg[lvl] || 0) + 1; const need = needFor(lvl); let msg = t('lg_good');
        $('#pzProg').innerHTML = `<span class="pgood">✓ ${s.lgProg[lvl]}/${need}</span>`;
        if (s.lgProg[lvl] >= need) { const added = P().award('lg:' + lvl, 100); if (lvl === r.lvl) r.lvl = Math.min(160, r.lvl + 1); msg = t('lg_lvlup'); if (added) A().toast('+100 ' + t('pts')); }
        saveS(); commit(); coachSay(msg, 'happy');
      } });
    $('#pzNext').onclick = () => navTo('league'); $('#pzHint').onclick = hint;
  }

  /* ------------------------------------------------------------------ mode: puzzle rush (3 / 5 min, 3 strikes) */
  let Rush = null;
  function endRushQuiet() { if (Rush && Rush.timer) clearInterval(Rush.timer); Rush = null; }
  function renderRush() {
    page = 'rush'; const s = stats();
    body().innerHTML = `<h2 class="title">${t('rush')}</h2>${coachCard(t('rushRules'), 'happy')}
      <button class="trcard def" data-act="rush5"><i>${IC.rush}</i><span><b>${t('mins5')}</b><small>${t('best')}: ${s.r5} · ${t('def5')}</small></span><em>›</em></button>
      <button class="trcard" data-act="rush3"><i>${IC.rush}</i><span><b>${t('mins3')}</b><small>${t('best')}: ${s.r3}</small></span><em>›</em></button>
      <button class="trcard" data-act="rushS"><i>${IC.surv}</i><span><b>${t('surv')}</b><small>${t('survSub')} · ${t('best')}: ${s.rs}</small></span><em>›</em></button>
      <button class="big ghost" data-act="hub">${t('back')}</button>`;
  }
  function rushPick() {
    const mx = Rush.mins === 's' ? 3 : 2, pool = PUZ.filter((p) => p.n <= mx && !Rush.seen.has(p.id)); const arr = pool.length ? pool : PUZ.filter((p) => p.n <= mx);
    const target = 520 + Rush.score * (Rush.mins === 's' ? 40 : 26); const near = arr.slice().sort((a, b) => Math.abs(a.r - target) - Math.abs(b.r - target)).slice(0, 10); return pick(near);
  }
  function rushStat() { const inf = Rush.mins === 's', left = Math.max(0, Rush.end - Date.now()), m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000); return `<span class="rtime">${inf ? '∞' : m + ':' + pad(s)}</span> <span class="rstr">${'✖'.repeat(Rush.strikes)}${'<s>✖</s>'.repeat(3 - Rush.strikes)}</span> <b class="rscore">${Rush.score}</b>`; }
  function openRush(mins) {
    prep(); endRushQuiet(); Rush = { mins, end: mins === 's' ? Infinity : Date.now() + mins * 60000, score: 0, strikes: 0, seen: new Set(), over: false };
    const next = () => { if (!Rush || Rush.over) return; const p = rushPick(); Rush.seen.add(p.id);
      pzStart(p, { title: mins === 's' ? t('surv') : t('rush') + ' · ' + mins + ' ' + t('min'), backTo: 'rush', quiet: true, noHint: true, stat: rushStat(), intro: Rush.score ? pick(t('ok1')) : t('rush_go'),
        onSolved: () => { if (!Rush) return; Rush.score++; later(next, 450); },
        onWrong: () => { if (!Rush) return; Rush.strikes++; $('#pzStat').innerHTML = rushStat(); if (Rush.strikes >= 3) { Pz.busy = true; later(() => endRush(t('gameOver')), 600); } else { Pz.busy = true; later(next, 650); } } });
      $('#pzNext').hidden = true; $('#pzHint').hidden = true; };
    Rush.timer = setInterval(() => { if (!Rush) return; $('#pzStat').innerHTML = rushStat(); if (Date.now() >= Rush.end && !Rush.over) endRush(t('timeUp')); }, 250);
    next();
  }
  function endRush(why) {
    if (!Rush || Rush.over) return; Rush.over = true; clearInterval(Rush.timer); Pz.busy = true; Pz.done = true; clearTimers();
    const r = tr(), key = Rush.mins === 3 ? 'r3' : Rush.mins === 's' ? 'rs' : 'r5', score = Rush.score, rec = score > r[key]; if (rec) r[key] = score; if (score > 0) { r.sol += score; markDay(); } commit();
    A().showModal(`<h3>${esc(why)}</h3><div class="pts">${score}</div><p>${t('solvedN')}${rec ? '<br><b>' + t('newRecord') + '</b>' : '<br>' + t('best') + ': ' + r[key]}</p><p>${t('rush_end')}</p>
      <button class="big primary" id="rAgain">${t('again')}</button><button class="big" id="rClose">${t('close')}</button>`, (box) => { $('#rAgain', box).onclick = () => { A().hideModal(); openRush(Rush ? Rush.mins : 5); }; $('#rClose', box).onclick = () => { A().hideModal(); endRushQuiet(); navTo('rush'); }; });
    const mins = Rush.mins; $('#rAgain') && ($('#rAgain').onclick = () => { A().hideModal(); openRush(mins); });
  }

  /* ------------------------------------------------------------------ mode: game with the coach (adaptive, with hints) */
  const EV = [0, 100, 320, 330, 500, 900, 0];
  const PS = { 1: [0,0,0,0,0,0,0,0, 5,10,10,-20,-20,10,10,5, 5,-5,-10,0,0,-10,-5,5, 0,0,0,20,20,0,0,0, 5,5,10,25,25,10,5,5, 10,10,20,30,30,20,10,10, 50,50,50,50,50,50,50,50, 0,0,0,0,0,0,0,0],
    2: [-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,5,5,0,-20,-40,-30,5,10,15,15,10,5,-30,-30,0,15,20,20,15,0,-30,-30,5,15,20,20,15,5,-30,-30,0,10,15,15,10,0,-30,-40,-20,0,0,0,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
    3: [-20,-10,-10,-10,-10,-10,-10,-20,-10,5,0,0,0,0,5,-10,-10,10,10,10,10,10,10,-10,-10,0,10,10,10,10,0,-10,-10,5,5,10,10,5,5,-10,-10,0,5,10,10,5,0,-10,-10,0,0,0,0,0,0,-10,-20,-10,-10,-10,-10,-10,-10,-20] };
  let SN = 0, SCAP = 1e9, SABORT = false;
  function evalB(b) { let s = 0; const sq = b.sq; for (let i = 0; i < 128; i++) { if (i & 0x88) { i += 7; continue; } const p = sq[i]; if (!p) continue; const ty = Math.abs(p); let v = EV[ty]; const idx = p > 0 ? i : (7 - (i >> 4)) * 16 + (i & 7); const pt = PS[ty]; if (pt) v += pt[(idx >> 4) * 8 + (idx & 7)]; s += p > 0 ? v : -v; } return b.turn === 1 ? s : -s; }
  function order(b, ms) { const sq = b.sq; return ms.map((m) => { const to = C.mTo(m), fr = C.mFrom(m); let sc = 0; const cap = sq[to] || ((Math.abs(sq[fr]) === C.P && (fr & 7) !== (to & 7)) ? C.P : 0); if (cap) sc = 10 * EV[Math.abs(cap)] - EV[Math.abs(sq[fr])] + 1000; if (C.mPromo(m)) sc += 800; return [sc, m]; }).sort((x, y) => y[0] - x[0]).map((x) => x[1]); }
  function qsr(b, a, be, d) { if (++SN > SCAP) { SABORT = true; return 0; } const st_ = evalB(b); if (st_ >= be) return st_; if (st_ > a) a = st_; if (d <= -5) return st_; const sq = b.sq, us = b.turn;
    const ps = b.pseudo().filter((m) => { const to = C.mTo(m); return sq[to] || C.mPromo(m) || (Math.abs(sq[C.mFrom(m)]) === C.P && (C.mFrom(m) & 7) !== (to & 7)); });
    for (const m of order(b, ps)) { b.make(m); if (b.attacked(b.king[us === 1 ? 0 : 1], -us)) { b.unmake(); continue; } const v = -qsr(b, -be, -a, d - 1); b.unmake(); if (SABORT) return 0; if (v >= be) return v; if (v > a) a = v; } return a; }
  function abr(b, d, a, be, ply) { if (++SN > SCAP) { SABORT = true; return 0; } const us = b.turn, chk = b.inCheck(); if (chk) d++; if (d <= 0) return qsr(b, a, be, 0); if (b.half >= 100) return 0; let any = false;
    for (const m of order(b, b.pseudo())) { b.make(m); if (b.attacked(b.king[us === 1 ? 0 : 1], -us)) { b.unmake(); continue; } any = true; const v = -abr(b, d - 1, -be, -a, ply + 1); b.unmake(); if (SABORT) return 0; if (v >= be) return v; if (v > a) a = v; }
    if (!any) return chk ? -29000 + ply : 0; return a; }
  function rootScores(b, d, cap) { SN = 0; SCAP = cap || 1e9; SABORT = false; const out = []; for (const m of order(b, b.moves())) { b.make(m); const v = -abr(b, d - 1, -30000, 30000, 1); b.unmake(); if (SABORT) return null; out.push([m, v]); } return out.sort((x, y) => y[1] - x[1]); }
  const gauss = () => { let s = 0; for (let i = 0; i < 4; i++) s += Math.random(); return (s - 2) * 1.7; };
  const CG = { on: false, bd: null, color: 1, L: 3, hints: 3, undos: 2, rep: {}, snaps: [], an: null, over: false, hl: 0 };
  const cgGet = () => { const s = st(); if (!s.cg) s.cg = { L: 3, g: 0, w: 0, d: 0, l: 0 }; return s.cg; };
  const posKey = (b) => b.fen().split(' ').slice(0, 4).join(' ');
  function insufficient(b) { let n = 0; for (const s of ALL) { const p = Math.abs(b.sq[s]); if (!p || p === C.K) continue; if (p === C.P || p === C.R || p === C.Q) return false; n++; } return n <= 1; }
  function cgState() { const b = CG.bd; const r = b.result(); if (r === 'mate') return b.turn === CG.color ? 'lose' : 'win'; if (r === 'stalemate' || r === 'draw' || insufficient(b) || (CG.rep[posKey(b)] || 0) >= 3) return 'draw'; return null; }
  function cgStat() { return `<span class="rstr">💡${CG.hints} ↩${CG.undos}</span>`; }
  function cgProg() { $('#pzProg').innerHTML = CG.snaps.length && CG.undos > 0 && !CG.over ? `<button class="cgundo" id="cgU">↩ ${t('cg_undo')}</button>` : ''; const u = $('#cgU'); if (u) u.onclick = cgUndo; $('#pzStat').innerHTML = cgStat(); }
  function renderCoachGame() {
    page = 'cg'; const c = cgGet();
    body().innerHTML = `<h2 class="title">${t('cg')}</h2>${coachCard(t('cg_intro'), 'happy')}
      <div class="lgnow"><div><b>${t('cg_level')}: ${c.L.toFixed(1)} / 10</b><div class="mbar"><i style="width:${c.L * 10}%"></i></div><small>${c.w} 🏆 · ${c.d} 🤝 · ${c.l} ✖</small></div></div>
      <button class="big primary" data-act="cgw">♔ ${t('cg_white')}</button><button class="big" data-act="cgb">♚ ${t('cg_black')}</button><button class="big" data-act="cgr">🎲 ${t('cg_rand')}</button>
      <button class="big ghost" data-act="hub">${t('back')}</button>`;
  }
  function startCoachGame(color) {
    prep(); const c = cgGet(); if (color === 0) color = Math.random() < 0.5 ? 1 : -1;
    CG.on = true; CG.color = color; CG.L = c.L; CG.hints = 3; CG.undos = 2; CG.rep = {}; CG.snaps = []; CG.an = null; CG.over = false; CG.hl = 0;
    pzStart({ f: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', side: color, th: [], s: [], id: 'game' }, { title: t('cg'), backTo: 'cg', game: true, intro: color === 1 ? t('cg_start_w') : t('cg_start_b'), prog: '' });
    Pz.game = true; CG.bd = Pz.bd; CG.rep[posKey(CG.bd)] = 1; setNext(true); const nb = $('#pzNext'); nb.textContent = t('cg_resign'); nb.onclick = cgResign; const hb = $('#pzHint'); hb.hidden = false; hb.textContent = t('cg_hint'); hb.onclick = cgHint; cgProg();
    if (color === -1) { Pz.busy = true; later(cgReply, 500); } else cgAnalyze();
  }
  function cgAnalyze() { Pz.timers.push(setTimeout(() => { if (!CG.on || CG.over || CG.bd.turn !== CG.color) return; CG.an = { fen: CG.bd.fen(), sc: rootScores(CG.bd, 2, 60000) }; }, 60)); }
  function cgReply() {
    if (!CG.on || CG.over) return; const b = CG.bd; const L = CG.L; Pz.busy = true; coachSay(t('cg_think'), 'think');
    Pz.timers.push(setTimeout(() => {
      if (!CG.on || CG.over) return; let sc = rootScores(b, 2, 90000); if (!sc || !sc.length) return cgEnd();
      if (L >= 7) { const s3 = rootScores(b, 3, 140000); if (s3 && s3.length) sc = s3; }
      const sd = 320 * (1 - L / 10) + 8, depthBonus = L >= 9 ? 0 : 1; void depthBonus;
      let best = null, bv = -1e9; for (const [m, v] of sc) { const nv = v + gauss() * sd; if (nv > bv) { bv = nv; best = m; } }
      const cap = b.sq[C.mTo(best)] !== 0; const mate = apply(best); const k = posKey(b); CG.rep[k] = (CG.rep[k] || 0) + 1; Pz.busy = false;
      const stt = cgState(); if (stt) return cgEnd();
      coachSay(b.inCheck() ? t('cg_icheck') : cap ? t('cg_mycap') : pick(t('opp') ? [t('opp')] : ['']), b.inCheck() || cap ? 'normal' : 'think'); void mate; cgProg(); cgAnalyze();
    }, 420));
  }
  function cgAttempt(from, to) {
    if (Pz.busy || CG.over) return; const cands = Pz.targets[to] || legalFor(from)[to]; if (!cands) return;
    const m = cands.find((x) => C.mPromo(x) === C.Q) || cands[0]; const b = CG.bd; const before = CG.an && CG.an.fen === b.fen() ? CG.an.sc : null;
    CG.snaps.push(b.fen()); const cap = b.sq[C.mTo(m)] !== 0;
    let loss = 0; if (before) { const bs = before[0][1], me_ = (before.find((x) => x[0] === m) || [0, bs])[1]; loss = bs - me_; }
    apply(m); const k = posKey(b); CG.rep[k] = (CG.rep[k] || 0) + 1; CG.an = null;
    const stt = cgState(); if (stt) return cgEnd();
    Pz.busy = true; cgProg();
    if (loss > 220 && CG.undos > 0) coachSay(t('cg_blunder'), 'sad'); else if (b.inCheck()) coachSay(t('cg_check'), 'normal'); else if (cap) coachSay(t('cg_cap'), 'happy'); else if (loss < 25 && Math.random() < 0.35) coachSay(pick(t('cg_good')), 'happy');
    later(cgReply, loss > 220 && CG.undos > 0 ? 1600 : 450);
  }
  function cgUndo() {
    if (CG.over || !CG.snaps.length || CG.undos <= 0) return; clearTimers(); const fen = CG.snaps.pop(); CG.undos--;
    CG.bd.load(fen); Pz.bd = CG.bd; Pz.last = null; Pz.sel = -1; Pz.targets = {}; Pz.hintFrom = Pz.hintTo = -1; Pz.busy = false; CG.rep = {}; CG.rep[posKey(CG.bd)] = 1; buildBoard(); cgProg(); coachSay(t('cg_start_w').length ? t('opp') : '', 'normal'); cgAnalyze();
  }
  function cgHint() {
    if (CG.over || Pz.busy || CG.bd.turn !== CG.color) return; if (CG.hints <= 0) return coachSay(t('cg_nohint'), 'normal');
    let sc = CG.an && CG.an.fen === CG.bd.fen() ? CG.an.sc : null; const s3 = rootScores(CG.bd, 3, 120000); if (s3 && s3.length) sc = s3; if (!sc || !sc.length) return;
    const m = sc[0][0]; CG.hints--; Pz.hintFrom = C.mFrom(m); Pz.hintTo = C.mTo(m); paint(); coachSay(t('cg_hint1') + ' ' + t('cg_hint2'), 'think'); cgProg();
  }
  function cgResign() { if (CG.over) return; cgEnd('resign'); }
  function cgEnd(how) {
    if (CG.over) return; CG.over = true; Pz.busy = true; Pz.done = true; clearTimers(); const stt = how === 'resign' ? 'lose' : cgState() || 'draw'; const c = cgGet(), old = c.L;
    c.g++; if (stt === 'win') { c.w++; c.L = Math.min(10, c.L + 0.7); } else if (stt === 'lose') { c.l++; c.L = Math.max(1, c.L - (how === 'resign' ? 0.3 : 0.7)); } else { c.d++; c.L = Math.max(1, Math.min(10, c.L + (CG.hl ? 0 : 0.1))); }
    saveS(); const r = tr(); markDay(); commit(); const msg = how === 'resign' ? t('cg_resigned') : stt === 'win' ? t('cg_win') : stt === 'lose' ? t('cg_lose') : t('cg_draw');
    coachSay(msg, stt === 'win' ? 'happy' : stt === 'lose' ? 'normal' : 'happy'); void r; cgProg();
    try { A().Sound.play(stt === 'win' ? 'mate' : 'over'); } catch (e) { /* ignore */ }
    A().showModal(`<h3>${stt === 'win' ? '🏆' : stt === 'lose' ? '😔' : '🤝'} ${esc(t('cg_over'))}</h3><p>${esc(msg)}</p><p>${t('cg_lvlup')}: ${old.toFixed(1)} → <b>${c.L.toFixed(1)}</b></p><button class="big primary" id="cgA">${t('again')}</button><button class="big" id="cgC">${t('close')}</button>`,
      (box) => { $('#cgA', box).onclick = () => { A().hideModal(); CG.on = false; renderCoachGame(); A().show('trainScr', true); }; $('#cgC', box).onclick = () => { A().hideModal(); CG.on = false; navTo('cg'); }; });
  }

  /* ------------------------------------------------------------------ mode: custom (choose themes, 3 puzzles + 3 attempts a day) */
  const THEMES = ['mate1', 'mate2', 'mate3', 'backrank', 'fork', 'hanging', 'sacrifice', 'quiet', 'promotion', 'endgame', 'material'];
  function renderCustom() {
    prep(); page = 'custom'; const s = st(), k = dkey(), cs = s.cust || (s.cust = { sel: ['all'], diff: 'any' }), run = s.custRun && s.custRun.date === k ? s.custRun : null;
    const selAll = cs.sel.includes('all'); const chips = [`<button class="chip ${selAll ? 'on' : ''}" data-act="cth" data-v="all">${t('all')}</button>`].concat(THEMES.map((x) => `<button class="chip ${!selAll && cs.sel.includes(x) ? 'on' : ''}" data-act="cth" data-v="${x}">${t('th_' + x)}</button>`)).join('');
    const diffs = [['any', 'dAny'], ['easy', 'dEasy'], ['mid', 'dMid'], ['hard', 'dHard']].map(([v, l]) => `<button class="chip ${cs.diff === v ? 'on' : ''}" data-act="cdf" data-v="${v}">${t(l)}</button>`).join('');
    let status = ''; if (run) { const dn = run.done.filter(Boolean).length; status = `<div class="lgnow"><div><b>${t('todaySet')}</b><small>${run.over ? t('setOver') : dn === 3 ? t('setDone') : dn + '/3'} · ${t('lives')}: ${'♥'.repeat(run.lives)}${'♡'.repeat(3 - run.lives)}</small></div></div>`; }
    const finished = run && (run.over || run.done.every(Boolean));
    body().innerHTML = `<h2 class="title">${t('custom')}</h2>${coachCard(t('customRules'), 'normal')}${status}
      <h3 class="trh">${t('themes')}</h3><div class="chips">${chips}</div><h3 class="trh">${t('diff')}</h3><div class="chips">${diffs}</div>
      ${finished ? `<button class="big" disabled>${t('comeBack')}</button>` : `<button class="big primary" data-act="cplay">${run ? t('continue') : t('start')}</button>`}
      <button class="big ghost" data-act="hub">${t('back')}</button>`;
  }
  function buildCustom() {
    const cs = st().cust, selAll = cs.sel.includes('all'); let pool = PUZ.filter((p) => selAll || p.th.some((x) => cs.sel.includes(x)));
    const band = (p) => (cs.diff === 'easy' ? p.r < 850 : cs.diff === 'mid' ? p.r >= 850 && p.r < 1200 : cs.diff === 'hard' ? p.r >= 1200 : true);
    let f = pool.filter(band); if (f.length < 3) f = pool; if (f.length < 3) f = PUZ;
    const out = [], used = new Set(); const sh = f.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    for (const p of sh) if (out.length < 3 && !used.has(p.id)) { out.push(p.id); used.add(p.id); }
    return { date: dkey(), ids: out, done: [0, 0, 0], lives: 3, over: false };
  }
  function playCustom() {
    const s = st(), k = dkey(); if (!s.custRun || s.custRun.date !== k) { s.custRun = buildCustom(); saveS(); }
    const run = s.custRun; if (run.over || run.done.every(Boolean)) return navTo('custom');
    const i = run.done.findIndex((x) => !x), p = PUZ[run.ids[i]];
    const stat = () => '<span class="rstr">' + '♥'.repeat(run.lives) + '♡'.repeat(3 - run.lives) + '</span>';
    const dots = () => '<span class="pdots">' + run.done.map((x, j) => `<i class="${x ? 'on' : j === run.done.findIndex((y) => !y) ? 'cur' : ''}"></i>`).join('') + '</span>';
    pzStart(p, { title: t('custom'), backTo: 'custom', stat: stat(), prog: dots(), nextLabel: t('next'),
      onSolved: () => { run.done[i] = 1; const r = tr(); r.sol++; markDay(); saveS(); $('#pzProg').innerHTML = dots();
        if (run.done.every(Boolean)) { coachSay(t('cust_win'), 'happy'); $('#pzNext').textContent = t('close'); $('#pzNext').onclick = () => navTo('custom'); } else $('#pzNext').onclick = playCustom; },
      onWrong: () => { run.lives--; saveS(); $('#pzStat').innerHTML = stat(); if (run.lives <= 0) { run.over = true; saveS(); Pz.busy = true; Pz.done = true; coachSay(t('cust_over'), 'sad'); const nb = $('#pzNext'); nb.hidden = false; nb.textContent = t('close'); nb.onclick = () => navTo('custom'); $('#pzHint').hidden = true; } } });
    $('#pzNext').onclick = playCustom; $('#pzHint').onclick = hint;
  }

  /* ------------------------------------------------------------------ wiring */
  function bind() {
    const tb = $('#trainBody'); if (!tb || tb.dataset.bound) return; tb.dataset.bound = 1;
    tb.addEventListener('click', (e) => {
      const a = $act(e); if (!a) return; const v = e.target.closest('[data-act]');
      if (a === 'home') return A().show('home'); if (a === 'hub') return navTo('hub'); if (a === 'daily') return openDaily(); if (a === 'league') return navTo('league'); if (a === 'rush') return navTo('rush'); if (a === 'custom') return navTo('custom');
      if (a === 'lgplay') return playLevel(tr().lvl, false); if (a === 'lgpick') return pickLeague(); if (a === 'lgv') { viewLg = +v.dataset.v; A().hideModal && A().hideModal(); return renderLeague(); } if (a === 'lv') { const L = +v.dataset.l; return playLevel(L, L < tr().lvl); }
      if (a === 'cg') return navTo('cg'); if (a === 'cgw') return startCoachGame(1); if (a === 'cgb') return startCoachGame(-1); if (a === 'cgr') return startCoachGame(0); if (a === 'rushS') return openRush('s'); if (a === 'rush3') return openRush(3); if (a === 'rush5') return openRush(5);
      if (a === 'cth') { const cs = st().cust, x = v.dataset.v; if (x === 'all') cs.sel = ['all']; else { cs.sel = cs.sel.filter((y) => y !== 'all'); const i = cs.sel.indexOf(x); if (i >= 0) cs.sel.splice(i, 1); else cs.sel.push(x); if (!cs.sel.length) cs.sel = ['all']; } saveS(); return renderCustom(); }
      if (a === 'cdf') { st().cust.diff = v.dataset.v; saveS(); return renderCustom(); }
      if (a === 'cplay') return playCustom();
    });
    $('#pzBack').onclick = () => back();
    $('#pzHint').onclick = hint;
  }
  window.Trainer = { open() { prep(); bind(); renderHub(); A().show('trainScr', true); }, back, stats, renderHub, bind, _pz: Pz, _levelSet: levelSet, _daily: dailyPuzzle, _count: () => (prep(), PUZ.length) };
})();
