import React, { useEffect, useMemo, useState } from "react";

const sections = [
  { id: "home", label: "Home", icon: "🏡" },
  { id: "calendar", label: "Calendar", icon: "🗓️" },
  { id: "school", label: "School", icon: "🎒" },
  { id: "edugames", label: "Edu Games", icon: "🎮" },
  { id: "books", label: "Books", icon: "📚" },
  { id: "achievements", label: "Achievements", icon: "🏆" },
  { id: "coding", label: "Coding Lab", icon: "🤖", earnsStar: true },
  { id: "math", label: "Math Games", icon: "🧩", earnsStar: true },
  { id: "feelings", label: "Emotions", icon: "😊", earnsStar: true },
  { id: "future", label: "Professions", icon: "🌍", earnsStar: true },
  { id: "food", label: "Food", icon: "🍎", earnsStar: true },
  { id: "stars", label: "My Stars", icon: "⭐" },
];

const questions = [
  { question: "What is 8 + 7?", answers: ["14", "15", "16"], correct: "15", explanation: "8 + 7 = 15. You can make 10 first: 8 + 2 + 5!" },
  { question: "What is 20 − 6?", answers: ["13", "14", "15"], correct: "14", explanation: "20 − 6 = 14. Great thinking!" },
  { question: "What is 5 × 3?", answers: ["8", "15", "20"], correct: "15", explanation: "5 groups of 3 make 15!" },
  { question: "What comes next? 2, 4, 6, 8, …", answers: ["9", "10", "12"], correct: "10", explanation: "We are counting in twos: 2, 4, 6, 8, 10." },
  { question: "What is 30 + 25?", answers: ["45", "55", "65"], correct: "55", explanation: "30 + 20 + 5 = 55!" },
  { question: "Which number is the biggest?", answers: ["49", "94", "59"], correct: "94", explanation: "94 has 9 tens, so it is the biggest." },
  { question: "What is 100 − 25?", answers: ["65", "75", "85"], correct: "75", explanation: "100 − 25 = 75. You did it!" },
];

const codingLinks = [
  { name: "Code.org", url: "https://studio.code.org/courses/coursec-2025/units/1", icon: "💻" },
  { name: "Scratch · Meet and Do", url: "https://scratch.mit.edu/", icon: "🐱" },
];

const mathLinks = [
  { name: "Matific", detail: "Interactive maths activities and games.", url: "https://www.matific.com/", icon: "🎲" },
  { name: "Math Is Fun", detail: "Friendly explanations, puzzles and number games.", url: "https://www.mathsisfun.com/", icon: "🔢" },
];

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem("aisha-dashboard-progress") || "{}");
    const firstStarDate = (saved.history || []).map(item => item.date).filter(Boolean).sort()[0];
    return { stars: 0, completed: [], history: [], achievements: [], cycleStartedAt: firstStarDate || new Date().toISOString(), celebrationPending: false, ...saved };
  } catch {
    return { stars: 0, completed: [], history: [], achievements: [], cycleStartedAt: new Date().toISOString(), celebrationPending: false };
  }
}

function App() {
  const validPages = ["home", "school", "edugames", "books", "video-books", "achievements", "future", "food", "feelings", "coding", "math", "calendar", "stars"];
  const [active, setActive] = useState(() => validPages.includes(window.location.hash.slice(1)) ? window.location.hash.slice(1) : "home");
  const [progress, setProgress] = useState(readSaved);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [roundScore, setRoundScore] = useState(0);
  const [roundFinished, setRoundFinished] = useState(false);


  useEffect(() => {
    localStorage.setItem("aisha-dashboard-progress", JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    const syncPageFromUrl = () => {
      const page = window.location.hash.slice(1);
      setActive(validPages.includes(page) ? page : "home");
    };
    window.addEventListener("hashchange", syncPageFromUrl);
    return () => window.removeEventListener("hashchange", syncPageFromUrl);
  }, []);

  const question = questions[questionIndex];
  const earnedToday = progress.completed.includes("math-starter");

  function addStars(old, amount, label) {
    if (!amount) return old;
    const now = new Date();
    let total = (old.stars || 0) + amount;
    let achievements = [...(old.achievements || [])];
    let cycleStart = old.cycleStartedAt || now.toISOString();
    let celebrationPending = old.celebrationPending || false;
    while (total >= 50) {
      const days = Math.max(1, Math.ceil((now - new Date(cycleStart)) / 86400000));
      achievements.push({ id: crypto.randomUUID(), date: now.toISOString(), days, stars: 50, treat: "" });
      total -= 50;
      cycleStart = now.toISOString();
      celebrationPending = true;
    }
    const historyItems = Array.from({ length: amount }, () => ({ id: crypto.randomUUID(), label, date: now.toISOString(), stars: 1 }));
    return { ...old, stars: total, achievements, cycleStartedAt: cycleStart, celebrationPending, history: [...(old.history || []), ...historyItems] };
  }

  function completeMathRound() {
    if (!earnedToday) {
      setProgress((old) => ({ ...addStars(old, roundScore, "Math Games · correct answer"), completed: [...old.completed, "math-starter"] }));
    }
    setRoundFinished(true);
  }

  function chooseAnswer(choice) {
    if (answer) return;
    setAnswer(choice);
    if (choice === question.correct) setRoundScore((score) => score + 1);
  }

  function nextQuestion() {
    if (questionIndex === questions.length - 1) {
      completeMathRound();
      return;
    }
    setQuestionIndex((index) => index + 1);
    setAnswer("");
  }

  function restartMath() {
    setQuestionIndex(0);
    setAnswer("");
    setRoundScore(0);
    setRoundFinished(false);
  }

  const badges = useMemo(() => [
    { icon: "🌈", title: "Curious learner", description: "You opened your learning world!", unlocked: true },
    { icon: "🔢", title: "Math explorer", description: "Finish your first maths challenge.", unlocked: earnedToday },
    { icon: "🤖", title: "Coding explorer", description: "Visit a coding activity.", unlocked: progress.completed.some((item) => item.startsWith("coding-")) },
    { icon: "🥦", title: "Food detective", description: "Try the healthy plate quiz.", unlocked: progress.completed.includes("food") },
  ], [earnedToday, progress.completed]);

  function markCompleted(id) {
    const labels = { "profession-teacher": "Professions · explored Teacher", "profession-doctor": "Professions · explored Doctor", "profession-programmer": "Professions · explored Programmer", "profession-architect": "Professions · explored Architect", "profession-veterinarian": "Professions · explored Veterinarian", "coding-Scratch": "Coding Lab · opened Scratch", "coding-Code.org": "Coding Lab · opened Code.org", "coding-Blockly Games": "Coding Lab · opened Blockly Games", "feeling-happy": "Emotions · learned about Happiness", "feeling-awe": "Emotions · learned about Awe", "feeling-frustrated": "Emotions · learned about Frustration", "feeling-worried": "Emotions · learned about Worry" };
    setProgress((old) => {
      // Profession and emotion cards award a star only the first time they are opened on this device.
      if ((id.startsWith("profession-") || id.startsWith("feeling-")) && old.completed.includes(id)) return old;
      return {
        ...addStars(old, 1, labels[id] || "Learning activity"),
        completed: old.completed.includes(id) ? old.completed : [...old.completed, id],
      };
    });
  }

  function openSection(id) {
    setActive(id);
    if (window.location.hash !== `#${id}`) window.location.hash = id;
    if (id === "coding") setProgress(old => addStars(old, 1, "Coding Lab · opened"));
  }

  function awardFoodQuizStars(score) {
    const earned = Math.floor(score / 3);
    setProgress((old) => ({
      ...addStars(old, earned, "Healthy Me · 3 correct quiz answers"),
      completed: old.completed.includes("food") ? old.completed : [...old.completed, "food"],
    }));
  }

  function dismissCelebration() {
    setProgress((old) => ({ ...old, celebrationPending: false }));
  }

  return (
    <div className="app-shell">
      {progress.celebrationPending && <div className="star-celebration-overlay" role="dialog" aria-modal="true" aria-labelledby="star-celebration-title"><div className="star-celebration-card"><div className="star-celebration-art">🎉⭐🎁</div><p className="eyebrow">A SPECIAL MILESTONE</p><h2 id="star-celebration-title">Well done, Aisha!</h2><p>You collected 50 stars! Go and choose your special treat with Mum.</p><button className="primary-button" onClick={dismissCelebration}>Yay! ✨</button></div></div>}
      <header className="topbar">
        <a className="brand" href="#home" onClick={() => setActive("home")} aria-label="Aisha's home">
          <span className="brand-icon">🌈</span>
          <span><strong>Aisha's Dashboard</strong></span>
        </a>
        <div className="top-stats"><button className="star-history-button" onClick={() => setActive("stars")} aria-label="View star history">⭐ {progress.stars}</button></div>
      </header>

      <div className="layout">
        <aside className="sidebar" aria-label="Main navigation">
          <p className="nav-caption">MY WORLD</p>
          {sections.map((section) => (
            <button key={section.id} className={`nav-button ${active === section.id ? "active" : ""}`} onClick={() => openSection(section.id)}>
              <span>{section.icon}</span><span className="nav-label">{section.label}</span>
            </button>
          ))}
        </aside>

        <main className="main-content">
          {active === "home" && <Home setActive={openSection} stars={progress.stars} />}
          {active === "school" && <School />}
          {active === "edugames" && <EduGames />}
          {active === "books" && <Books onVideoBooks={() => openSection("video-books")} />}
          {active === "video-books" && <VideoBooks onBack={() => openSection("books")} onMarkWatched={(book) => setProgress(old => old.completed.includes(`video-book-${book.id}`) ? old : ({ ...addStars(old, 1, `Video Books · watched ${book.title}`), completed: [...old.completed, `video-book-${book.id}`] }))} />}
          {active === "achievements" && <MyAchievements />}
          {active === "future" && <FutureWorld markCompleted={markCompleted} />}
          {active === "food" && <Food markCompleted={markCompleted} awardFoodQuizStars={awardFoodQuizStars} />}
          {active === "feelings" && <MyFeelings markCompleted={markCompleted} />}
          {active === "coding" && <Coding markCompleted={markCompleted} />}
          {active === "math" && <MathGames awardTreasureStar={() => setProgress((old) => ({ ...addStars(old, 1, "Math Games · completed Treasure Hunt"), completed: [...old.completed, "math-treasure-hunt"] }))} hasTreasureStar={progress.completed.includes("math-treasure-hunt")} />}
          {active === "calendar" && <Calendar />}
          {active === "stars" && <Achievements progress={progress} />}
          <footer className="footer">Made with <span>♥</span> for Aisha</footer>
        </main>
      </div>
    </div>
  );
}

function Calendar() {
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const today = clock;
  const todayKey = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, "0"), String(today.getDate()).padStart(2, "0")].join("-");
  const holidayStart = "2026-12-23";
  const holidayEnd = "2027-01-06";
  const dayProgress = Math.max(0, Math.min(100, ((86400000 - (today.getHours() * 3600000 + today.getMinutes() * 60000 + today.getSeconds() * 1000 + today.getMilliseconds())) / 86400000) * 100));
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [view, setView] = useState("month");
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [addingEvent, setAddingEvent] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [draft, setDraft] = useState({ title: "", date: todayKey, time: "", detail: "", icon: "📌" });
  const [customEvents, setCustomEvents] = useState(() => {
    try { return JSON.parse(localStorage.getItem("aisha-calendar-custom-events") || "[]"); }
    catch { return []; }
  });
  const [eventOverrides, setEventOverrides] = useState(() => {
    try { return JSON.parse(localStorage.getItem("aisha-calendar-event-overrides") || "{}"); }
    catch { return {}; }
  });
  const [deletedPresetEvents, setDeletedPresetEvents] = useState(() => {
    try { return JSON.parse(localStorage.getItem("aisha-calendar-deleted-events") || "[]"); }
    catch { return []; }
  });
  const marketEvents = [];
  for (let date = new Date(2026, 10, 5); date <= new Date(2027, 10, 4); date.setDate(date.getDate() + 7)) {
    const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    marketEvents.push({ id: "market-" + key, date: key, time: "Morning", title: "Morning market & a sweet treat", detail: "A little stop at the market before work and school to choose some sweets together.", icon: "🍬", color: "market" });
  }
  const fridayBreakfastEvents = [];
  for (let date = new Date(2026, 10, 6); date <= new Date(2027, 10, 5); date.setDate(date.getDate() + 7)) {
    const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    if (key !== "2026-11-20") fridayBreakfastEvents.push({ id: "breakfast-" + key, date: key, time: "Morning", title: "Special Friday Breakfast", detail: "A lovely breakfast made just for you — a little Friday treat to look forward to!", icon: "🥞", color: "breakfast" });
  }
  const recurringSundayEvents = [];
  for (let date = new Date(2026, 10, 8); date <= new Date(2027, 10, 7); date.setDate(date.getDate() + 7)) {
    const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    if (date <= new Date(2026, 11, 13)) recurringSundayEvents.push({ id: "swimclub-" + key, date: key, time: "11:00 AM–12:00 PM", title: "Swimming club", detail: "Swimming course (last session: December 13, 2026).", icon: "🏊", color: "swimming" });
    recurringSundayEvents.push({ id: "chess-" + key, date: key, time: "2:30–4:30 PM", title: "Chess club", detail: "Chess club — time to practise moves and play!", icon: "♟️", color: "chess" });
  }
  const thursdaySwimmingEvents = [];
  for (let date = new Date(2026, 10, 26); date <= new Date(2027, 6, 15); date.setDate(date.getDate() + 7)) {
    const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    thursdaySwimmingEvents.push({ id: "thursday-swim-" + key, date: key, time: "12:00–2:00 PM", title: "Swimming lessons", detail: "Swimming lessons.", icon: "🏊", color: "swimming" });
  }
  const events = [
    { date: "2026-11-07", time: "11:00 AM", title: "Meet our friends", detail: "Sushi together, then a playground visit.", icon: "🍣", color: "sushi" },
    { date: "2026-11-09", time: "5:30–7:00 PM", title: "Lanterns Exhibition", detail: "Aisha’s school lanterns exhibition.", icon: "🏮", color: "school" },
    { date: "2026-11-10", time: "4:15 PM", title: "St Martin Parade", detail: "St George School.", icon: "🏮", color: "school" },
    { date: "2026-11-11", time: "5:30 PM", title: "Lanterns St Martin – Aisha", detail: "Meet in the classroom.", icon: "🏮", color: "school" },
    { date: "2026-11-14", time: "9:00 AM", title: "Meeting with Fatima", detail: "", icon: "🤝", color: "school" },
    { date: "2026-11-20", time: "8:30 AM", title: "Dentist appointment", detail: "A visit to the dentist.", icon: "🦷", color: "school" },
    { date: "2026-11-20", time: "After the dentist", title: "Buy Christmas decorations", detail: "A little Christmas shopping trip together.", icon: "🎄", color: "market" },
    { date: "2026-11-27", time: "During the school day", title: "Felting craft session", detail: "A special felting activity at school. Bring a clean metal tin can with a smooth, non-sharp edge.", icon: "🧶", color: "school" },
    { date: "2026-11-09", time: "All day", title: "No OGS", detail: "No after-school care today.", icon: "📌", color: "school" },
    { date: "2026-11-11", time: "All day", title: "No OGS", detail: "No after-school care today.", icon: "📌", color: "school" },
    ...marketEvents, ...fridayBreakfastEvents, ...recurringSundayEvents, ...thursdaySwimmingEvents, ...customEvents,
  ].map((event, index) => ({ ...event, id: event.id ?? `preset-${index}-${event.date}-${event.title}` }))
    .filter(event => !deletedPresetEvents.includes(event.id))
    .map(event => eventOverrides[event.id] ? { ...event, ...eventOverrides[event.id] } : event);
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const monthName = month.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const dateKey = (date) => date ? [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-") : "";
  const isoWeek = (date) => {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    const yearStart = new Date(d.getFullYear(), 0, 1);
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  };
  const first = new Date(year, monthIndex, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((offset + daysInMonth) / 7) * 7 }, (_, index) => {
    const day = index - offset + 1;
    return day > 0 && day <= daysInMonth ? new Date(year, monthIndex, day) : null;
  });
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const selected = new Date(selectedDate + "T12:00:00");
  const monday = new Date(selected.getFullYear(), selected.getMonth(), selected.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const selectedWeek = Array.from({ length: 7 }, (_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i));
  const weekLabel = selectedWeek[0].toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " – " + selectedWeek[6].toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const selectedEvents = events.filter(event => event.date === selectedDate);
  const moveMonth = (amount) => setMonth(new Date(year, monthIndex + amount, 1));
  const moveWeek = (amount) => {
    const next = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + amount * 7);
    setSelectedDate(dateKey(next));
    setMonth(new Date(next.getFullYear(), next.getMonth(), 1));
  };
  const openDay = (key) => { setSelectedDate(key); setAddingEvent(false); setEditingEventId(null); setDraft({ title: "", date: key, time: "", detail: "", icon: "📌" }); setCalendarOpen(true); };
  const closeDay = () => { setCalendarOpen(false); setAddingEvent(false); setEditingEventId(null); };
  useEffect(() => {
    if (!calendarOpen) return;
    const onKeyDown = (event) => { if (event.key === "Escape") closeDay(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [calendarOpen]);
  const saveEvent = () => {
    if (!draft.title.trim()) return;
    const updatedEvent = { ...draft, title: draft.title.trim(), date: draft.date || selectedDate, time: draft.time.trim() || "All day", icon: draft.icon || "📌", color: "custom" };
    let updated = customEvents;
    if (editingEventId !== null && customEvents.some(item => item.id === editingEventId)) {
      updated = customEvents.map(item => item.id === editingEventId ? { ...item, ...updatedEvent } : item);
      setCustomEvents(updated);
      localStorage.setItem("aisha-calendar-custom-events", JSON.stringify(updated));
    } else if (editingEventId !== null) {
      const nextOverrides = { ...eventOverrides, [editingEventId]: updatedEvent };
      setEventOverrides(nextOverrides);
      localStorage.setItem("aisha-calendar-event-overrides", JSON.stringify(nextOverrides));
    } else {
      updated = [...customEvents, { ...updatedEvent, id: Date.now() }];
      setCustomEvents(updated);
      localStorage.setItem("aisha-calendar-custom-events", JSON.stringify(updated));
    }
    setDraft({ title: "", date: selectedDate, time: "", detail: "", icon: "📌" });
    setAddingEvent(false);
    setEditingEventId(null);
  };
  const editEvent = (event) => {
    setDraft({ title: event.title || "", date: event.date || selectedDate, time: event.time || "", detail: event.detail || "", icon: event.icon || "📌" });
    setEditingEventId(event.id);
    setAddingEvent(true);
  };
  const deleteEvent = (event) => {
    if (!window.confirm(`Delete “${event.title}” from the calendar?`)) return;
    if (customEvents.some(item => item.id === event.id)) {
      const updated = customEvents.filter(item => item.id !== event.id);
      setCustomEvents(updated);
      localStorage.setItem("aisha-calendar-custom-events", JSON.stringify(updated));
    } else {
      const nextDeleted = [...deletedPresetEvents, event.id];
      setDeletedPresetEvents(nextDeleted);
      localStorage.setItem("aisha-calendar-deleted-events", JSON.stringify(nextDeleted));
    }
    if (editingEventId === event.id) { setAddingEvent(false); setEditingEventId(null); setDraft({ title: "", date: selectedDate, time: "", detail: "", icon: "📌" }); }
  };
  const goToThisWeek = () => { setSelectedDate(todayKey); setMonth(new Date(today.getFullYear(), today.getMonth(), 1)); };
  return <>
    <div className="page-heading calendar-page-heading"><div><h1>Calendar</h1><p className="page-subtitle">Aisha, this is our family calendar. You can look here to see our plans and events.</p></div></div>
    <section className="calendar-panel">
      <div className="calendar-toolbar">
        <button className="secondary-button" onClick={() => view === "week" ? moveWeek(-1) : moveMonth(-1)} aria-label={view === "week" ? "Previous week" : "Previous month"}>‹</button>
        <h2><span className="calendar-heading-leaves">🍂</span> {view === "week" ? weekLabel : monthName}</h2>
        <button className="secondary-button" onClick={() => view === "week" ? moveWeek(1) : moveMonth(1)} aria-label={view === "week" ? "Next week" : "Next month"}>›</button>
        <div className="calendar-view-toggle"><button className={view === "month" ? "active" : ""} onClick={() => setView("month")}>Month</button><button className={view === "week" ? "active" : ""} onClick={() => setView("week")}>Week</button></div>
        <button className="calendar-today-button" onClick={goToThisWeek}>This week</button>
      </div>
      <div className="calendar-grid">
        <div className="calendar-weekday calendar-week-number"></div>
        {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(day => <div className="calendar-weekday" key={day}>{day}</div>)}
        {(view === "month" ? weeks : [selectedWeek]).map((week, weekIndex) => {
          const weekDate = week.find(Boolean);
          return <React.Fragment key={weekIndex}>
            <div className="calendar-week-number">{weekDate ? isoWeek(weekDate) : ""}</div>
            {week.map((date, dayIndex) => {
              const key = dateKey(date);
              const dayEvents = events.filter(event => event.date === key);
              const isToday = date && date.toDateString() === today.toDateString();
              const isHoliday = date && key >= holidayStart && key <= holidayEnd;
              return <button key={key || "blank-" + dayIndex} className={`calendar-day ${!date ? "empty" : ""} ${isHoliday ? "holiday" : ""} ${isToday ? "today" : ""} ${key === selectedDate ? "selected" : ""}`} disabled={!date} onClick={() => openDay(key)}>
                {date && <><span className="calendar-day-number">{date.getDate()}</span>{dayEvents.slice(0,3).map((event,index) => <span className="calendar-event-dot" key={event.id || event.title + index}>{event.icon} <small>{event.title}</small></span>)}{dayEvents.length > 3 && <span className="calendar-event-dot"><small>+{dayEvents.length - 3} more</small></span>}</>}
              </button>;
            })}
          </React.Fragment>;
        })}
      </div>
    </section>
    {calendarOpen && <div className="calendar-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDay(); }}>
      <section className="calendar-day-modal" role="dialog" aria-modal="true" aria-labelledby="calendar-modal-title">
        <div className="calendar-modal-heading"><div><p className="eyebrow">DAY DETAILS</p><h2 id="calendar-modal-title">{selected.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</h2></div><button className="calendar-modal-close" onClick={closeDay} aria-label="Close day details">×</button></div>
        <div className="calendar-modal-events">
          {selectedEvents.length ? selectedEvents.map((event,index) => <article className="calendar-event-card" key={event.id || event.title + index}><span>{event.icon}</span><div style={{flex:1,minWidth:0}}><b>{event.title}</b><small>{event.time}</small>{event.detail && <p>{event.detail}</p>}</div><div style={{display:"flex",gap:6,flexShrink:0}}><button type="button" className="secondary-button" onClick={() => editEvent(event)} aria-label={`Edit ${event.title}`}>✏️</button><button type="button" className="secondary-button" onClick={() => deleteEvent(event)} aria-label={`Delete ${event.title}`}>🗑️</button></div></article>) : <p className="calendar-empty-note">No plans yet. Add something to this day!</p>}
        </div>
        {!addingEvent ? <button className="calendar-add-event" onClick={() => { setEditingEventId(null); setDraft({ title: "", date: selectedDate, time: "", detail: "", icon: "📌" }); setAddingEvent(true); }}><span>＋</span> Add another event</button> : <div className="calendar-add-form">
          <h3>{editingEventId !== null ? "✏️ Edit event" : "＋ New event"}</h3>
          <label>Event name<input autoFocus value={draft.title} onChange={event => setDraft(old => ({ ...old, title: event.target.value }))} placeholder="What are we doing?" /></label>
          <label>Date<input type="date" value={draft.date || selectedDate} onChange={event => setDraft(old => ({ ...old, date: event.target.value }))} /></label>
          <label>Time<input value={draft.time} onChange={event => setDraft(old => ({ ...old, time: event.target.value }))} placeholder="e.g. 10:00 AM or All day" /></label>
          <label>Details<textarea rows="2" value={draft.detail} onChange={event => setDraft(old => ({ ...old, detail: event.target.value }))} placeholder="Add a note (optional)" /></label>
          <label>Icon<select value={draft.icon} onChange={event => setDraft(old => ({ ...old, icon: event.target.value }))}>{["📌","🎉","🎒","🏫","🦷","🎨","⚽","🎵","🍽️","🎄","🤝","🚗","🏊","♟️"].map(icon => <option key={icon}>{icon}</option>)}</select></label>
          <div className="calendar-form-actions"><button className="secondary-button" onClick={() => { setAddingEvent(false); setEditingEventId(null); setDraft({ title: "", date: selectedDate, time: "", detail: "", icon: "📌" }); }}>Cancel</button><button className="primary-button" onClick={saveEvent} disabled={!draft.title.trim()}>{editingEventId !== null ? "Save changes ✓" : "Save event ✓"}</button></div>
        </div>}
      </section>
    </div>}
    <div className="day-progress" aria-label={`Today is ${Math.round(dayProgress)} percent remaining`}><div className="day-progress-label"><span>Today</span><small>Time left in the day</small></div><div className="day-progress-track"><span style={{ width: `${dayProgress}%` }} /></div></div>
  </>;
}

function PageHeading({ eyebrow, title, subtitle, emoji }) {
  return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title} <span>{emoji}</span></h1><p className="page-subtitle">{subtitle}</p></div></div>;
}

function Home({ setActive, stars }) {
  const cards = [
    { id: "calendar", icon: "🗓️", title: "Calendar", text: "See dates, plans and upcoming events.", color: "blue" },
    { id: "school", icon: "🎒", title: "School", text: "Timetable, school things and reminders.", color: "blue" },
    { id: "coding", icon: "🤖", title: "Coding Lab", text: "Give instructions and create things.", color: "purple" , earnsStar: true},
    { id: "math", icon: "🧩", title: "Math Games", text: "Solve puzzles and become a math star.", color: "peach" , earnsStar: true},
    { id: "feelings", icon: "😊", title: "Emotions", text: "Explore emotions and understand yourself.", color: "peach" , earnsStar: true},
    { id: "future", icon: "🌍", title: "Professions", text: "Explore interesting jobs and professions.", color: "purple", earnsStar: true },
    { id: "food", icon: "🍎", title: "Food", text: "Discover how different foods help your body.", color: "green" , earnsStar: true},
    { id: "edugames", icon: "🎮", title: "Edu Games", text: "Open KLARO and ANTON learning games.", color: "green" },
    { id: "books", icon: "📚", title: "Books", text: "Open your collection of books.", color: "purple" },
    { id: "achievements", icon: "🏆", title: "Achievements", text: "Celebrate the wonderful things I can do.", color: "peach" },
    { id: "stars", icon: "⭐", title: "My Stars", text: "See your stars and special milestones.", color: "peach" },
  ];
  return <>

    <div className="home-top-row"><span className="star-counter">⭐ {stars} stars</span></div>
    <section className="star-goal-reminder"><span>⭐</span><div><b>Goal: collect 50 stars.</b><p>When you reach 50 stars, choose a special treat with Mom.</p></div></section>
    <div className="adventure-grid">{cards.map((card) => <button key={card.id} className={`adventure-card ${card.color}`} onClick={() => setActive(card.id)}><span className="card-emoji">{card.icon}</span><span className="card-title">{card.title}{card.earnsStar && <span className="home-card-star" aria-label="You can earn a star here"> ⭐</span>}</span></button>)}</div>
  </>;
}

const initialWeek = [
  { day:"Monday", icon:"🌼", lessons:[["8:10–8:55","",""],["9:00–9:45","Deutsch","Frau Thülig"],["10:15–11:00","Mathematik","Frau Thülig"],["11:05–11:50","Kunst","Frau Thülig"],["12:05–12:50","Kunst","Frau Thülig"],["12:50–13:35","",""]], after:"Betreuung · GT 8 · Chess Club (every two weeks)" },
  { day:"Tuesday", icon:"🌻", lessons:[["8:10–8:55","Sachunterricht","Frau Wood"],["9:00–9:45","Mathematik","Frau Thülig"],["10:15–11:00","Deutsch","Frau Thülig"],["11:05–11:50","Deutsch","Frau Thülig"],["12:05–12:50","Ev. Religion","Frau Heppner"],["12:50–13:35","",""]], after:"GT 8 · Recorder 13:30–14:15 · Frau Bierhaus" },
  { day:"Wednesday", icon:"🌷", lessons:[["8:10–8:55","Sport","Herr Schrader"],["9:00–9:45","Geometrie","Frau Grünewald"],["10:15–11:00","Musik","Frau Grünewald"],["11:05–11:50","Deutsch","Frau Ulpke"],["12:05–12:50","",""],["12:50–13:35","",""]], after:"GT 8 · Ensemble 14:00–14:45 · Herr Pottmeier" },
  { day:"Thursday", icon:"🌸", lessons:[["8:10–8:55","Ev./kath. Religion",""],["9:00–9:45","Deutsch","Frau Thülig"],["10:15–11:00","Mathematik","Frau Thülig"],["11:05–11:50","Kunst","Frau Thülig"],["12:05–12:50","Schwimmen","Frau Thülig & Herr Schrader"],["12:50–13:35","Schwimmen","Frau Thülig & Herr Schrader"]], after:"GT 8" },
  { day:"Friday", icon:"🌈", lessons:[["8:10–8:55","Kath. Religion","Frau Friemel"],["9:00–9:45","Mathematik","Frau Thülig"],["10:15–11:00","Deutsch","Frau Thülig"],["11:05–11:50","Sachunterricht","Frau Wood"],["12:05–12:50","Sachunterricht","Frau Wood"],["12:50–13:35","",""]], after:"GT 8" }
];
const breakTimes = [{ after:1, label:"🍎 Snack & play · 9:45–10:15" },{ after:3, label:"🍎 Snack & play · 11:50–12:05" }];
const afterSchoolActivities = {
  Monday: [{ time:"15:00–16:00", name:"Chess Club", detail:"Every two weeks", chess:true }],
  Tuesday: [{ time:"13:30–14:15", name:"Recorder", detail:"Frau Bierhaus" }],
  Wednesday: [{ time:"14:00–14:45", name:"Ensemble", detail:"Herr Pottmeier" }],
  Thursday: [],
  Friday: [],
};
const ogsSchedule = {
  Monday: [{time:"13:00",name:"Lunch",icon:"🍽️"},{time:"13:40",name:"Homework time",icon:"📚"}],
  Tuesday: [{time:"12:50",name:"Homework time",icon:"📚"},{time:"13:45",name:"Lunch",icon:"🍽️"}],
  Wednesday: [{time:"12:05",name:"Homework time",icon:"📚"},{time:"13:00",name:"Lunch",icon:"🍽️"}],
  Thursday: [{time:"13:45",name:"Lunch · after swimming",icon:"🍽️"},{time:"14:45",name:"Homework time",icon:"📚"}],
  Friday: [{time:"13:00",name:"Lunch",icon:"🍽️"},{time:"13:45",name:"Homework time",icon:"📚"}],
};
function School() {
  const [schoolTab,setSchoolTab] = useState("timetable");
  const [week,setWeek] = useState(() => { try { const saved = JSON.parse(localStorage.getItem("aisha-week-schedule")); return saved ? saved.map(day => day.day === "Monday" && day.after?.includes("Dance Club") ? {...day,after:"Betreuung · GT 8 · Chess Club (every two weeks)"} : day) : initialWeek; } catch { return initialWeek; } });
  const [showChessDates,setShowChessDates] = useState(false);
  const chessClubDates = [];
  for (let date = new Date(Date.UTC(2026,10,2)); date <= new Date(Date.UTC(2027,6,16)); date.setUTCDate(date.getUTCDate()+14)) {
    chessClubDates.push(new Date(date).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}));
  }
  const [sunday,setSunday] = useState(() => { try { return JSON.parse(localStorage.getItem("aisha-sunday-schedule")) || [["Swimming Club","09:00–10:00"],["Chess Club","14:00–16:00"]]; } catch { return [["Swimming Club","09:00–10:00"],["Chess Club","14:00–16:00"]]; } });
  const [editing,setEditing] = useState(false);
  function updateLesson(dayIndex,lessonIndex,field,value) {
    setWeek(old => old.map((day,i) => i !== dayIndex ? day : {...day,lessons:day.lessons.map((lesson,j) => j !== lessonIndex ? lesson : lesson.map((v,k) => k === field ? value : v))}));
  }
  function updateAfter(dayIndex,value) { setWeek(old => old.map((day,i) => i === dayIndex ? {...day,after:value} : day)); }
  function updateSunday(index,field,value) { setSunday(old => old.map((item,i) => i === index ? item.map((v,k) => k === field ? value : v) : item)); }
  function saveSchedule() { localStorage.setItem("aisha-week-schedule",JSON.stringify(week)); localStorage.setItem("aisha-sunday-schedule",JSON.stringify(sunday)); setEditing(false); }
  function resetSchedule() { if (window.confirm("Reset the timetable to the original school schedule?")) { setWeek(initialWeek); setSunday([["Swimming Club","09:00–10:00"],["Chess Club","14:00–16:00"]]); localStorage.removeItem("aisha-week-schedule"); localStorage.removeItem("aisha-sunday-schedule"); setEditing(false); } }
  const lessonTimes = ["8:10–8:55","9:00–9:45","10:15–11:00","11:05–11:50","12:05–12:50","12:50–13:35"];
  return <>
    <PageHeading eyebrow="MY SCHOOL & ACTIVITIES" title="School" subtitle="Your timetable, lunch menu and learning games." emoji="🎒" />
    <div className="school-tabs" role="tablist" aria-label="School information">
      <button className={schoolTab === "timetable" ? "school-tab active" : "school-tab"} onClick={() => setSchoolTab("timetable")}>📅 My timetable</button>
      <button className={schoolTab === "lunch" ? "school-tab active" : "school-tab"} onClick={() => setSchoolTab("lunch")}>🍽️ School lunches</button>
      <a className="school-tab school-system-link" href="https://ggsass.de/iserv/auth/login" target="_blank" rel="noreferrer">🔐 School System ↗</a>
    </div>
    {schoolTab === "timetable" && <>
    <div className="schedule-toolbar"><span>{editing ? "✏️ Change any lesson or activity below." : "A little plan for every day."}</span><div>{editing ? <><button className="secondary-button" onClick={() => setEditing(false)}>Cancel</button><button className="primary-button" onClick={saveSchedule}>Save changes ✓</button></> : <button className="secondary-button" onClick={() => setEditing(true)}>✎ Edit my week</button>}</div></div>
    <section className="panel timetable-panel"><div className="panel-heading"><h2>📅 Monday to Friday</h2><span className="small-tag">SCHOOL TIMETABLE</span></div>
      <div className="timetable-grid">
        {week.map((day,dayIndex) => <div className="timetable-day" key={day.day}><h3><span>{day.icon}</span>{day.day}</h3>
          {(() => {
            const lastLessonIndex = day.lessons.reduce((last, lesson, index) => lesson[1].trim() ? index : last, -1);
            const ogsIndex = lastLessonIndex + 1;
            const ogsStart = ogsIndex < lessonTimes.length ? lessonTimes[ogsIndex].split("–")[0] : null;
            return <>
              {day.lessons.map((lesson,lessonIndex) => {
              const isOgsCard = lastLessonIndex >= 0 && lastLessonIndex < lessonTimes.length - 1 && lessonIndex === ogsIndex;
              const isAfterLastLesson = lastLessonIndex >= 0 && lessonIndex > lastLessonIndex;
              if (isAfterLastLesson && !isOgsCard) return <React.Fragment key={lessonIndex}>
                {breakTimes.filter(b => b.after === lessonIndex).map(b => <div className="schedule-break" key={b.label}>{b.label}</div>)}
              </React.Fragment>;
              return <React.Fragment key={lessonIndex}>
                <div className={`lesson-card ${lesson[1] || isOgsCard ? "" : "lesson-empty"} ${isOgsCard ? "ogs-lesson-card" : ""}`}>
                  <small>{isOgsCard ? `${ogsStart} onwards` : `${lessonTimes[lessonIndex]} · Lesson ${lessonIndex+1}`}</small>
                  {editing ? <><input aria-label={day.day+" lesson "+(lessonIndex+1)} value={lesson[1]} placeholder={isOgsCard ? "GT 8 / activity" : "Lesson / activity"} onChange={e => updateLesson(dayIndex,lessonIndex,1,e.target.value)} /><input aria-label="Teacher" value={lesson[2]} placeholder="Teacher (optional)" onChange={e => updateLesson(dayIndex,lessonIndex,2,e.target.value)} />{isOgsCard && <textarea value={day.after} onChange={e => updateAfter(dayIndex,e.target.value)} aria-label={day.day+" GT 8 activities"} />}</> : <>
                    <b>{isOgsCard ? "🌟 GT 8" : lesson[1] || "—"}</b>
                    {lesson[2] && <span>{lesson[2]}</span>}
                    {isOgsCard && [...(ogsSchedule[day.day] || []).map(item => ({...item,kind:"routine"})), ...(afterSchoolActivities[day.day] || []).map(item => ({...item,kind:"club"}))].sort((a,b) => a.time.localeCompare(b.time)).map(activity => <div className="ogs-activity" key={activity.name}>
                      <strong>{activity.time}</strong><span>{activity.icon ? `${activity.icon} ` : ""}{activity.name}{activity.detail ? ` · ${activity.detail}` : ""}</span>
                      {activity.chess && <><button className="chess-dates-toggle" onClick={() => setShowChessDates(value => !value)}>{showChessDates ? "Hide dates ▲" : "Show chess club dates ▼"}</button>{showChessDates && <ol className="chess-dates-list">{chessClubDates.map(date => <li key={date}>{date}</li>)}</ol>}</>}
                    </div>)}
                  </>}
                </div>
                {breakTimes.filter(b => b.after === lessonIndex).map(b => <div className="schedule-break" key={b.label}>{b.label}</div>)}
              </React.Fragment>;
              })}
              {lastLessonIndex === lessonTimes.length - 1 && <div className="lesson-card ogs-lesson-card">
                <small>13:35 onwards</small>
                {editing ? <textarea value={day.after} onChange={e => updateAfter(dayIndex,e.target.value)} aria-label={day.day+" GT 8 activities"} /> : <>
                  <b>🌟 OGS</b>
                  {[...(ogsSchedule[day.day] || []).map(item => ({...item,kind:"routine"})), ...(afterSchoolActivities[day.day] || []).map(item => ({...item,kind:"club"}))].sort((a,b) => a.time.localeCompare(b.time)).map(activity => <div className="ogs-activity" key={activity.name}>
                    <strong>{activity.time}</strong><span>{activity.icon ? `${activity.icon} ` : ""}{activity.name}{activity.detail ? ` · ${activity.detail}` : ""}</span>
                    {activity.chess && <><button className="chess-dates-toggle" onClick={() => setShowChessDates(value => !value)}>{showChessDates ? "Hide dates ▲" : "Show chess club dates ▼"}</button>{showChessDates && <ol className="chess-dates-list">{chessClubDates.map(date => <li key={date}>{date}</li>)}</ol>}</>}
                  </div>)}
                </>}
              </div>}
            </>;
          })()}
          
        </div>)}
      </div>
    </section>

    {editing && <button className="reset-schedule" onClick={resetSchedule}>Reset to original timetable</button>}
    </>}

    {schoolTab === "lunch" && <section className="panel lunch-menu-panel">
      <div className="panel-heading"><h2>🍽️ School lunch menu</h2><span className="small-tag">7–11 DEC 2026</span></div>
      <p className="lunch-menu-copy">Here is the school lunch menu for the week of 7–11 December 2026.</p>
      <a className="primary-button lunch-menu-link" href="http://www.grundschule-albert-schweitzer.de/wp-content/uploads/2026/12/Speiseplan-Mensa-07.12-11.12.26.pdf" target="_blank" rel="noreferrer">Open lunch menu (PDF) <span>↗</span></a>
      <p className="gentle-note">Tap the link to view this week's meals.</p>
    </section>}
  </>;
}


function MyAchievements() {
  const [showDetails, setShowDetails] = useState({});
  const [category, setCategory] = useState("achievements");
  const achievements = [
    { icon: "♟️", title: "Chess lessons", age: "Playing chess since age 6", description: "I have been learning to play chess, think carefully, plan my moves and solve problems one move at a time." },
    { icon: "🏊", title: "Swimming lessons", age: "Building confidence in the water", description: "I have been taking swimming lessons and practicing my skills, coordination and confidence in the water." },
    { icon: "💃", title: "Dance lessons", age: "My dance journey", description: "I took dance lessons and practiced moving to music, rhythm, coordination and expressing myself through dance!" },
    { icon: "🪈", title: "Flute lessons", age: "Learning to play the flute", description: "I am taking music lessons and learning to play the flute. I am practising how to make music, follow melodies and express myself through sound." },
    { icon: "🌍", title: "Three languages", age: "By age 7", description: "I have learned to speak and communicate in English and German. I also completely understand Romanian. That means I can understand and connect with three languages!" }
  ];
  const braveMoments = [
    { icon: "🦷", title: "My First Local Anaesthesia", age: "20 November 2026", description: "I had local anaesthesia in my gum for the very first time. I was brave!" },
    { icon: "💗", title: "Being Brave During My Surgery", age: "March 2026", description: "I was very brave during my surgery, even when I had to have an injection in my bottom." }
  ];
  const items = category === "achievements" ? achievements : braveMoments;
  return <>
    <PageHeading eyebrow="MY JOURNEY" title="Achievements" subtitle="Every new skill, every little step and every brave moment is worth celebrating." emoji="🏆" />
    <section className="panel" style={{display:"grid",gap:"1rem"}}>
      <div role="tablist" aria-label="My journey categories" style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        <button type="button" role="tab" aria-selected={category === "achievements"} onClick={()=>{setCategory("achievements");setShowDetails({});}} style={{border:category === "achievements"?"1px solid #b9a2d0":"1px solid #eee5f2",background:category === "achievements"?"#f3edf9":"#fff",color:"#625276",borderRadius:999,padding:"9px 16px",fontSize:13,fontWeight:700,cursor:"pointer"}}>🏆 Achievements</button>
        <button type="button" role="tab" aria-selected={category === "brave"} onClick={()=>{setCategory("brave");setShowDetails({});}} style={{border:category === "brave"?"1px solid #e8c5a6":"1px solid #eee5f2",background:category === "brave"?"#fff2e7":"#fff",color:"#8a6248",borderRadius:999,padding:"9px 16px",fontSize:13,fontWeight:700,cursor:"pointer"}}>💗 Brave Moments</button>
      </div>
      <div className="panel-heading"><h2>{category === "achievements" ? "✨ Look what I can do!" : "💗 Times I was brave"}</h2><span className="small-tag">{category === "achievements" ? "AGE 7" : "MY COURAGE"}</span></div>
      <div className="achievement-flip-list">
        {items.map(item => <div className="achievement-flip-wrap" key={item.title}>
          <div className={"feeling-flip-inner "+(showDetails[item.title]?"is-flipped":"")}>
            <div className="feeling-flip-face feeling-flip-front">
              <button type="button" className="achievement-flip-front" onClick={()=>setShowDetails(old=>({...old,[item.title]:!old[item.title]}))} aria-label={"Turn over "+item.title}>
                <span className="achievement-flip-emoji">{item.icon}</span>
                <b>{item.title}</b>
                <span>{item.age}</span>
              </button>
            </div>
            <div className="feeling-flip-face feeling-flip-back">
              <div className="achievement-flip-back">
                <span className="achievement-flip-emoji">{category === "achievements" ? "✨" : "💗"}</span>
                <b>{item.title}</b>
                <p>{item.description}</p>
                <button type="button" onClick={()=>setShowDetails(old=>({...old,[item.title]:false}))}>Turn card back ↶</button>
              </div>
            </div>
          </div>
        </div>)}
      </div>
    </section>
  </>;
}

function Books({ onVideoBooks }) {
  return <>
    <PageHeading eyebrow="READ & EXPLORE" title="Books" subtitle="Choose a book collection to explore." emoji="📚" />
    <section className="panel" style={{display:"grid",gap:"1rem"}}>
      <div className="panel-heading"><h2>📚 My Books</h2><span className="small-tag">READ & EXPLORE</span></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,240px),1fr))",gap:"1rem"}}>
        <a className="klaro-link-card" href="https://drive.google.com/drive/folders/13LyTEoCodeJidsxFAExiU6jzmsMMwrxv?usp=sharing" target="_blank" rel="noreferrer" style={{display:"grid",alignContent:"start",gap:".65rem",minHeight:"190px"}}>
          <span style={{fontSize:"2.5rem"}}>📖</span><b>Open book collection</b><small>Browse the digital PDF books in our Google Drive collection.</small><em>Open books ↗</em>
        </a>
        <button type="button" className="klaro-link-card" onClick={onVideoBooks} style={{display:"grid",alignContent:"start",gap:".65rem",minHeight:"190px",width:"100%",textAlign:"left",font:"inherit",cursor:"pointer",color:"inherit"}}>
          <span style={{fontSize:"2.5rem"}}>🎬📚</span><b>Video Books</b><small>Watch and enjoy stories read aloud. Choose a story and press play.</small><em>Explore video books →</em>
        </button>
      </div>
    </section>
  </>;
}

function VideoBooks({ onBack, onMarkWatched }) {
  const books = [
    { id:"robots",group:"Early Years",range:"Stories for Nursery and Reception",color:"#f5c84c",emoji:"🤖",title:"Robots, Robots Everywhere",author:"By Sue Fliess · Illustrated by Bob Staake",description:"A lively story full of robots helping with everyday tasks, inviting children to imagine what robots can do and how they might help us.",video:"wu9AHYjnrsk" },
    { id:"ada-lovelace-little-people-big-dreams",group:"Early Years",range:"Stories for Nursery and Reception",color:"#f5c84c",emoji:"🧮",title:"Ada Lovelace (Little People, Big Dreams)",author:"By María Isabel Sánchez Vegara",description:"A child-friendly introduction to Ada Lovelace and her remarkable ideas, from the Little People, Big Dreams series.",video:"rtq-hNILsBw" },
    { id:"dot",group:"Early Years",range:"Stories for Nursery and Reception",color:"#f5c84c",emoji:"💗",title:"Dot",author:"By Randi Zuckerberg",description:"Dot loves technology, but discovers the joy of balancing screen time with outdoor play, creativity and real-world experiences.",video:"2epEd2tR1-g" },
    { id:"ey-story-2",group:"Early Years",range:"Stories for Nursery and Reception",color:"#f5c84c",emoji:"🤖",title:"123 Do The Robot",author:"By Michelle Robinson",description:"A lovely story for young children to watch, listen to and enjoy.",video:"5_SX7FezovE" },
    { id:"chicken",group:"Years 1–2",range:"Stories for younger readers",color:"#77b96b",emoji:"🐔",title:"Chicken Clicking",author:"By Jeanne Willis · Illustrated by Tony Ross",description:"A chicken discovers online shopping and makes a new friend on the internet. A fun story that introduces online safety and the importance of being careful with strangers online.",video:"bRQgIbfGfTU" },
    { id:"ava-code-land",group:"Years 1–2",range:"Stories for younger readers",color:"#77b96b",emoji:"💻",title:"Ava in Code Land",author:"By Jess Hitchman",description:"A playful introduction to coding through Ava’s adventure in Code Land.",video:"b7HMnpkWsuc" },
    { id:"ada-lovelace-little-people-big-dreams-y12",group:"Years 1–2",range:"Stories for younger readers",color:"#77b96b",emoji:"🧮",title:"Ada Lovelace (Little People, Big Dreams)",author:"By María Isabel Sánchez Vegara",description:"A child-friendly introduction to Ada Lovelace and her remarkable ideas, from the Little People, Big Dreams series.",video:"k2iQ3l2QtUQ" },
    { id:"how-to-code-sandcastle",group:"Years 1–2",range:"Stories for younger readers",color:"#77b96b",emoji:"🏖️",title:"How to Code a Sandcastle",author:"By Josh Funk",description:"A story that introduces coding ideas through a seaside sandcastle-building adventure.",video:"0Dz6udIfF74" },
    { id:"how-to-code-rollercoaster",group:"Years 1–2",range:"Stories for younger readers",color:"#77b96b",emoji:"🎢",title:"How to Code a Rollercoaster",author:"By Josh Funk",description:"A story that explores coding ideas through the exciting challenge of creating a rollercoaster.",video:"kUuR_mQ7o9Q" },
    { id:"troll",group:"Years 3–4",range:"Stories to explore and discuss",color:"#76a9dc",emoji:"🐰",title:"Troll Stinks!",author:"By Jeanne Willis · Illustrated by Tony Ross",description:"Two young rabbits discover how easy it is to use a phone to send messages, but learn that online actions can hurt others. A story about kindness, cyberbullying and thinking before you post.",video:"3SBidapSdf0" },
    { id:"algorithm",group:"Years 3–4",range:"Stories to explore and discuss",color:"#76a9dc",emoji:"🧩",title:"What’s an Algorithm?",author:"By Kaitlyn Siu and Marcelo Badari",description:"An introduction to algorithms and how step-by-step instructions help us solve problems and complete tasks.",video:"gTWAookwu6U" },
    { id:"goldilocks",group:"Years 3–4",range:"Stories to explore and discuss",color:"#b69bd8",emoji:"🐻",title:"Goldilocks and the Three Bears",author:"",description:"A curious girl enters the home of three bears and discovers their porridge, chairs and beds.",video:"yzGKArL98a4" },
    { id:"roxs-secret-code",group:"Years 3–4",range:"Stories to explore and discuss",color:"#76a9dc",emoji:"🔐",title:"Rox’s Secret Code",author:"By Mara Lecocq",description:"A story about Rox and a secret code.",video:"lEhXizCITgQ" },
    { id:"ada-byron-lovelace-thinking-machine",group:"Years 3–4",range:"Stories to explore and discuss",color:"#76a9dc",emoji:"🧠",title:"Ada Byron Lovelace & the Thinking Machine",author:"By Laurie Wallmark",description:"A picture-book biography introducing Ada Byron Lovelace and her pioneering ideas about computing.",video:"Z6WR6uvPJl8" },
    { id:"grace-hopper-queen-code",group:"Years 3–4",range:"Stories to explore and discuss",color:"#76a9dc",emoji:"💻",title:"Grace Hopper: Queen of Computer Code",author:"By Laurie Wallmark",description:"A picture-book biography introducing Grace Hopper and her contributions to computer programming.",video:"j2hv1Dm4t0A" },
    { id:"hello-ruby-adventures",group:"Years 3–4",range:"Stories to explore and discuss",color:"#76a9dc",emoji:"💻",title:"Hello Ruby: Adventures in Coding",author:"By Linda Liukas",description:"Join Ruby on a playful adventure that introduces the ideas behind coding, computers and computational thinking.",video:"ZclTs81Zz2Y" },
  ];
  const [watchedBooks, setWatchedBooks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("aisha-video-books-watched") || "[]"); }
    catch { return []; }
  });
  useEffect(() => {
    localStorage.setItem("aisha-video-books-watched", JSON.stringify(watchedBooks));
  }, [watchedBooks]);
  const toggleWatched = (book) => {
    const alreadyWatched = watchedBooks.includes(book.id);
    if (!alreadyWatched) onMarkWatched?.(book);
    setWatchedBooks(old => alreadyWatched ? old.filter(item => item !== book.id) : [...old, book.id]);
  };

  return <>
    <div style={{display:"flex",alignItems:"center",gap:".8rem",marginBottom:"1.25rem"}}>
      <button type="button" className="secondary-button" onClick={onBack}>← Back to Books</button>
      <span style={{fontSize:"1.5rem"}}>🎬</span>
    </div>
    <PageHeading eyebrow="READ, WATCH & EXPLORE" title="Video Books" subtitle="Choose a story, get comfy and enjoy watching!" emoji="📚" />
    <div className="video-books-progress">
      <span>📖 {watchedBooks.length} of {books.length} books watched</span>
      <div className="video-books-progress-track"><span style={{width:`${(watchedBooks.length / books.length) * 100}%`}} /></div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,340px),1fr))",gap:"1.25rem",alignItems:"start"}}>
      {books.map(book => {
        const isWatched = watchedBooks.includes(book.id);
        return <section className={`panel video-book-card ${isWatched ? "is-watched" : ""}`} key={book.id} style={{display:"grid",gap:".85rem",minWidth:0}}>
        <div style={{display:"flex",alignItems:"center",gap:".75rem"}}>
          <span style={{fontSize:"1.8rem"}}>{book.emoji}</span>
          <div><p className="eyebrow" style={{margin:"0 0 .2rem"}}>{book.group}</p><small>{book.range}</small></div>
        </div>
        <div style={{position:"relative",width:"100%",aspectRatio:"16 / 9",overflow:"hidden",borderRadius:"14px",background:"#17233b"}}>
          <iframe src={`https://www.youtube-nocookie.com/embed/${book.video}?rel=0`} title={book.title} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen style={{position:"absolute",inset:0,width:"100%",height:"100%",border:0}} />
        </div>
        <div><h2 style={{margin:"0 0 .25rem"}}>{book.title}</h2>{book.author&&<p style={{margin:"0 0 .55rem",fontSize:".9rem",fontWeight:600}}>{book.author}</p>}<p style={{margin:0,lineHeight:1.55}}>{book.description}</p></div>
          <button type="button" className={`video-book-toggle ${isWatched ? "watched" : ""}`} onClick={() => toggleWatched(book)} aria-pressed={isWatched}>
            {isWatched ? "✓ Watched" : "＋ Mark as watched"}
          </button>
        </section>;
      })}
    </div>
  </>;
}

function EduGames() {
  const [klaroPassword,setKlaroPassword] = useState("");
  return <>
    <PageHeading eyebrow="LEARN & PLAY" title="Edu Games" subtitle="Choose a learning game to explore." emoji="🎮" />
<section className="panel" style={{display:"grid",gap:"1.25rem"}}>
      <div className="panel-heading"><h2>🎮 Educational games</h2><span className="small-tag">LEARN & PLAY</span></div>
      <article className="klaro-link-card" style={{display:"grid",gap:".75rem"}}>
        <span style={{fontSize:"2rem"}}>🔐</span><b>KLARO · School password</b>
        <small>Copy the password before opening the KLARO website.</small>
        <label style={{display:"grid",gap:".4rem"}}><strong>Password</strong><input type="text" value={klaroPassword} onChange={e=>setKlaroPassword(e.target.value)} placeholder="Enter the password from school" autoComplete="off" /></label>
        <button className="secondary-button" disabled={!klaroPassword.trim()} onClick={()=>navigator.clipboard?.writeText(klaroPassword)}>Copy password</button>
      </article>
      <a className="klaro-link-card" href="https://www.klaro-labor.de/" target="_blank" rel="noreferrer" style={{display:"grid",gap:".5rem"}}><span style={{fontSize:"2rem"}}>🟡</span><b>KLARO · Klasse2000</b><small>Games, exercises and learning activities.</small><em>Open KLARO website ↗</em></a>
      <a className="klaro-link-card" href="https://anton.app/" target="_blank" rel="noreferrer" style={{display:"grid",gap:".5rem"}}><span style={{fontSize:"2rem"}}>📚</span><b>ANTON</b><small>School exercises and learning games. Tap to open ANTON; if installed, your device may open the app.</small><em>Open ANTON ↗</em></a>
    </section>
  </>;
}

const foodQuestions = [{"q":"Which food belongs in the vegetables and fruit part of the plate?","o":["Carrot","Chicken","Rice","Cheese"],"a":0,"e":"Carrots are vegetables. They add color, fiber and vitamins to meals."},{"q":"Which food is a source of protein?","o":["Egg","Apple","Bread","Cucumber"],"a":0,"e":"Eggs contain protein, which helps the body grow and repair itself."},{"q":"Which food is a grain food?","o":["Pasta","Strawberry","Yogurt","Peas"],"a":0,"e":"Pasta is usually made from wheat, a grain."},{"q":"Which drink is a good everyday choice?","o":["Water","Lemonade","Cola","Sweet iced tea"],"a":0,"e":"Water helps your body work well and is a great drink throughout the day."},{"q":"Which of these is a fruit?","o":["Pear","Potato","Lentil","Oatmeal"],"a":0,"e":"A pear is a fruit. Fruit and vegetables bring lots of variety to meals."},{"q":"Which food is made from milk and can provide calcium and protein?","o":["Yogurt","Carrot","Rice","Olive oil"],"a":0,"e":"Yogurt is a dairy food that can provide calcium and protein."},{"q":"Which food is a plant-based source of protein?","o":["Lentils","Grapes","Pasta","Lettuce"],"a":0,"e":"Lentils are beans/legumes and contain plant protein and fiber."},{"q":"Which food is a whole grain?","o":["Oatmeal","Candy","Butter","Chicken"],"a":0,"e":"Oats are whole grains and provide energy and fiber."},{"q":"Which meal has a good mix of food groups?","o":["Rice, beans and broccoli","Only a bowl of sweets","Only plain pasta","Only cucumber"],"a":0,"e":"Rice gives energy, beans provide protein, and broccoli adds vegetables."},{"q":"What can vegetables and fruit help provide?","o":["Vitamins and fiber","Only protein","Only sugar","No nutrients"],"a":0,"e":"Different fruits and vegetables provide vitamins, minerals and fiber."},{"q":"Which food belongs to the protein group?","o":["Fish","Banana","Bread","Tomato"],"a":0,"e":"Fish is a protein food."},{"q":"Which is a starchy food that gives the body energy?","o":["Potato","Blueberry","Egg","Spinach"],"a":0,"e":"Potatoes contain carbohydrates that the body can use for energy."},{"q":"Which snack includes fruit and protein?","o":["Apple with yogurt","Only jelly sweets","Only crisps","Only a lollipop"],"a":0,"e":"The apple gives fruit and fiber; yogurt adds protein and calcium."},{"q":"Which of these is a vegetable?","o":["Broccoli","Peach","Cheese","Oats"],"a":0,"e":"Broccoli is a green vegetable."},{"q":"Why is it helpful to eat different colored vegetables and fruits?","o":["They offer different nutrients","They all taste exactly the same","They replace the need for water","They contain no nutrients"],"a":0,"e":"Different colors often come with different vitamins and helpful plant compounds."},{"q":"Which food is a legume?","o":["Chickpeas","Orange","Bread","Cheddar"],"a":0,"e":"Chickpeas are legumes. They provide plant protein and fiber."},{"q":"Which is a grain food often used to make porridge?","o":["Oats","Eggs","Carrots","Salmon"],"a":0,"e":"Oats are grains and are often cooked into porridge."},{"q":"What is one reason our bodies need protein?","o":["To grow and repair the body","To make us never thirsty","To replace sleep","To make vegetables unnecessary"],"a":0,"e":"Protein helps the body grow and repair muscles and other tissues."},{"q":"Which lunch has vegetables, grains and protein?","o":["Chicken, bulgur and salad","Only a banana","Only bread","Only yogurt"],"a":0,"e":"Chicken provides protein, bulgur is a grain, and salad adds vegetables."},{"q":"What is a sensible way to build a balanced meal?","o":["Include different food groups","Eat only one food every day","Avoid all grains","Drink soda instead of water"],"a":0,"e":"A balanced meal can include vegetables or fruit, grains or potatoes, and protein foods."}];


function FutureWorld({ markCompleted }) {
  const [open,setOpen] = useState("");
  const jobs = [
    {id:"teacher",emoji:"👩‍🏫",title:"Teacher",category:"Education",art:"teacher",sections:[
      ["What does a teacher do?","Teachers help children learn. They explain things, answer questions and plan fun lessons."],
      ["Where do teachers work?","In schools, where they teach and help their students."],
      ["What skills help?","Patience, kindness, creativity and clear explanations."],
      ["Try it!","Teach a teddy bear or a friend something you know. Can you explain it in three steps?"]
    ]},
    {id:"doctor",emoji:"🧑‍⚕️",title:"Doctor",category:"Healthcare",art:"doctor",sections:[
      ["What does a doctor do?","Doctors help people when they are ill or hurt. They ask questions, examine patients and suggest treatment."],
      ["Where do doctors work?","In hospitals, doctors' offices and health centers."],
      ["What skills help?","Kindness, careful listening, teamwork and problem-solving."],
      ["Try it!","Set up a pretend doctor's office for a teddy bear. Ask what hurts and how you can help."]
    ]},
    {id:"programmer",emoji:"👩‍💻",title:"Programmer",category:"Technology",art:"programmer",sections:[
      ["What does a programmer do?","Programmers create instructions that tell computers, tablets and other devices what to do. They build apps, games and websites."],
      ["Where do programmers work?","They may work in offices, studios or from home, often as part of a team."],
      ["What skills help?","Creativity, curiosity, logical thinking, patience and problem-solving."],
      ["Try it!","Imagine a game you would like to create. Draw the characters and write three instructions for what happens in your game."]
    ]},
    {id:"web-designer",emoji:"🎨",title:"Web Designer",category:"Design & Technology",art:"programmer",sections:[
      ["What does a web designer do?","Web designers plan how websites look and feel. They choose colors, pictures, words and layouts to make websites attractive and easy to use."],
      ["Where do web designers work?","They may work in design studios, technology companies or from home, often together with programmers and other creative people."],
      ["What skills help?","Creativity, curiosity, careful observation, communication and an eye for colors and shapes."],
      ["Try it!","Design a homepage for an imaginary animal café. Draw its name, choose three colors and add buttons visitors could click."]
    ]},
    {id:"chef",emoji:"👩‍🍳",title:"Chef",category:"Food & Hospitality",art:"chef",sections:[
      ["What does a chef do?","Chefs plan menus, prepare ingredients and cook meals for people to enjoy."],
      ["Where do chefs work?","Chefs work in restaurants, hotels, cafés, schools and other kitchens."],
      ["What skills help?","Creativity, teamwork, organization, careful measuring and curiosity about food."],
      ["Try it!","Invent a new dish. Draw it and choose three ingredients you would use."]
    ]}
    ,
    {id:"biologist",emoji:"🧑‍🔬",title:"Biologist",category:"Science & Nature",art:"doctor",sections:[
      ["What does a biologist do?","Biologists study living things, such as animals, plants, tiny organisms and how they live."],
      ["Where do biologists work?","They may work in laboratories, nature reserves, museums, universities or outdoors in forests and oceans."],
      ["What skills help?","Curiosity, careful observation, patience, asking questions and looking closely at evidence."],
      ["Try it!","Choose a plant or small animal near your home. Observe it carefully, draw it and write three things you notice."]
    ]},
    {id:"geologist",emoji:"🪨",title:"Geologist",category:"Science & Earth",art:"doctor",sections:[
      ["What does a geologist do?","Geologists study the Earth, including rocks, minerals, volcanoes and how mountains and landscapes form."],
      ["Where do geologists work?","They may work outdoors collecting rock samples, in laboratories studying them, or in museums and universities."],
      ["What skills help?","Curiosity, careful observation, patience, asking questions and noticing patterns in nature."],
      ["Try it!","Find a rock or pebble. Look closely at its colors, patterns and texture. Draw it and describe what you notice."]
    ]},
    {id:"architect",emoji:"🏛️",title:"Architect",category:"Design & Buildings",art:"programmer",sections:[
      ["What does an architect do?","Architects design buildings and spaces. They plan how places will look, feel and work for the people who use them."],
      ["Where do architects work?","They often work in design studios or offices and visit building sites to see how projects are progressing."],
      ["What skills help?","Creativity, drawing, problem-solving, careful measuring and understanding shapes and space."],
      ["Try it!","Design a dream treehouse. Draw its rooms, add a way to get inside and label three special features."]
    ]},
    {id:"veterinarian",emoji:"🐾",title:"Veterinarian",category:"Animal Care",art:"doctor",sections:[
      ["What does a veterinarian do?","Veterinarians, or vets, look after animals. They check their health, treat illnesses and help animals feel better."],
      ["Where do veterinarians work?","They often work in animal clinics or hospitals. Some also visit farms or help animals in wildlife centres."],
      ["What skills help?","Kindness, careful observation, patience, science and gentle handling."],
      ["Try it!","Make a pretend animal clinic for a toy animal. Draw a check-up card and write three questions you would ask its owner."]
    ]}
  ];
  return <>
    <PageHeading eyebrow="EXPLORE THE WORLD OF WORK" title="Professions" subtitle="Discover jobs and what you might enjoy." emoji="🌍" />
    <div className="future-jobs-grid">
      {jobs.map(job=><div
        className={"future-flip-card "+(open===job.id?"is-flipped":"")}
        key={job.id}
        role="button"
        tabIndex={0}
        aria-label={(open===job.id?"Turn back the ":"Turn over the ")+job.title+" card"}
        onClick={()=>{if(open!==job.id) markCompleted("profession-"+job.id);setOpen(open===job.id?"":job.id);}}
        onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();if(open!==job.id) markCompleted("profession-"+job.id);setOpen(open===job.id?"":job.id);}}}
      >
        <div className="future-flip-inner">
          <div className="future-card-face future-card-front">
            <div className="future-job-card">
              <div className="profession-art" role="img" aria-label={job.title}>
                <span>{job.emoji}</span>
              </div>
              <span className="future-card-title">{job.title}</span><span className="future-card-category">{job.category}</span><span className="future-card-open">Tap to turn the card ↻</span>
            </div>
          </div>
          <div className="future-card-face future-card-back">
            <div className="future-back-content">
              <div className="future-back-title"><span>{job.emoji}</span><div><p className="eyebrow">{job.category.toUpperCase()}</p><h2>{job.title}</h2></div></div>
              {job.sections.map(([heading,copy],index)=><div className={index===3?"future-try":"future-info-block"} key={heading}><h3>{index===3?"🎨 ":""}{heading}</h3><p>{copy}</p></div>)}
            </div>
          </div>
        </div>
      </div>)}
    </div>
  </>;
}

const emotionCards = [
  { id:"happy", emoji:"😊", en:"Happy", de:"Glücklich", meaning:"You might feel happy when something lovely happens or you enjoy time with someone.", clue:"You may smile, laugh, feel warm, or have lots of energy.", body:"A smile, relaxed face, light feeling, or excited energy.", example:"Your friend invites you to play. You might feel happy!" },
  { id:"sad", emoji:"😢", en:"Sad", de:"Traurig", meaning:"You might feel sad when you miss someone, lose something, or something does not go as you hoped.", clue:"You may want to be quiet, cry, or have a cuddle.", body:"Tears, a heavy feeling, a lump in your throat, or low energy.", example:"Your favorite toy breaks. You might feel sad." },
  { id:"angry", emoji:"😠", en:"Angry", de:"Wütend", meaning:"You might feel angry when something seems unfair or someone crosses a boundary.", clue:"Your face may feel hot, your muscles may tighten, or your voice may get louder.", body:"Hot cheeks, tight fists, a fast heartbeat, or tense shoulders.", example:"Someone takes your turn. You might feel angry." },
  { id:"scared", emoji:"😨", en:"Scared", de:"Ängstlich", meaning:"You might feel scared when something seems unsafe, uncertain, or unfamiliar.", clue:"You may want to hide, hold someone's hand, or move closer to a trusted person.", body:"A tummy flutter, fast heartbeat, shaky legs, or tense muscles.", example:"You hear a strange noise at night. You might feel scared." },
  { id:"surprised", emoji:"😲", en:"Surprised", de:"Überrascht", meaning:"You might feel surprised when something unexpected happens.", clue:"Your eyes may open wide and your mouth may make an O shape.", body:"A sudden jump, wide eyes, or a quick change in energy.", example:"A friend gives you an unexpected present. You might feel surprised." },
  { id:"calm", emoji:"😌", en:"Calm", de:"Ruhig", meaning:"You might feel calm when your body and mind feel settled and safe.", clue:"Your breathing may be slow and your muscles relaxed.", body:"Soft shoulders, steady breathing, and a peaceful feeling.", example:"You are reading quietly in a cozy place. You might feel calm." },
];
const feelingScenarios = [
  { story:"You practiced a lot, and your tower finally stays standing!", choices:["😊 Happy","😢 Sad","😨 Scared"], answer:0, why:"You worked hard and reached your goal. You might feel proud or happy." },
  { story:"You cannot find your favorite book, and you really wanted to read it.", choices:["😢 Sad","😲 Surprised","😌 Calm"], answer:0, why:"You might feel sad or disappointed. It is okay to ask someone to help you look." },
  { story:"Someone pushes ahead of you in a game and it feels unfair.", choices:["😠 Angry","😌 Calm","😲 Surprised"], answer:0, why:"You might feel angry because it seems unfair. You can use words to explain what happened." },
];
function MyFeelings({ markCompleted }) {
  const [openFeeling,setOpenFeeling] = useState("");
  const [answers,setAnswers] = useState({});
  const [checked,setChecked] = useState(false);
  const lessons = [
    {
      id:"happy",
      emoji:"😊",
      name:"Happiness",
      german:"Glücklich",
      intro:"Happiness is a good feeling when you enjoy something.",
      clues:"You may smile, laugh, or feel cheerful.",
      example:"You play a fun game with a friend and smile.",
      questions:[
        {question:"Which situation might make you feel happy?",options:["Playing a fun game with a friend","Losing your favorite toy","Hearing a loud, scary noise"],correct:0,why:"Playing together can be enjoyable and make you feel happy."},
        {question:"What might your body do when you feel happy?",options:["You might smile or laugh","Your body must always feel tired","You must always want to cry"],correct:0,why:"A smile or laugh can be a clue that you feel happy."}
      ]
    },
    {
      id:"awe",
      emoji:"😮",
      name:"Awe",
      german:"Staunen",
      intro:"Awe is wonder when something feels amazing.",
      clues:"You may say “Wow!”, look closely, or feel curious.",
      example:"You see a sky full of stars and whisper, “Wow!”",
      questions:[
        {question:"When might you feel awe?",options:["Seeing a huge waterfall","Finding a missing sock","Eating your usual breakfast"],correct:0,why:"A huge waterfall can feel amazing and fill us with wonder."},
        {question:"What might you do when you feel awe?",options:["Look closely and say “Wow!”","Always feel angry","Always want to run away"],correct:0,why:"Awe can make us curious and amazed."}
      ]
    },
    {
      id:"curious",
      emoji:"🤔",
      name:"Curious",
      german:"Neugierig",
      intro:"Curiosity is the feeling you have when you want to find out more about something.",
      clues:"You might ask questions, look closely, explore, or wonder how something works.",
      example:"You find a tiny insect in the garden and want to learn what it is.",
      questions:[
        {question:"When might you feel curious?",options:["When you want to discover how something works","When you are fast asleep","When you already know everything"],correct:0,why:"Curiosity makes us want to explore and learn."},
        {question:"What might you do when you feel curious?",options:["Ask questions and look closely","Never try anything new","Stop exploring"],correct:0,why:"Asking questions and exploring are ways to follow your curiosity."}
      ]
    },
    {
      id:"excited",
      emoji:"🤩",
      name:"Excited",
      german:"Aufgeregt",
      intro:"Excited is a feeling you might have when you are looking forward to something special.",
      clues:"You may smile, talk quickly, feel full of energy, or find it hard to sit still.",
      example:"You are going on a fun day trip tomorrow and cannot wait!",
      questions:[
        {question:"When might you feel excited?",options:["Looking forward to a special trip","Doing something you find boring","Feeling very sleepy at bedtime"],correct:0,why:"Looking forward to something fun can make you feel excited."},
        {question:"What might your body do when you feel excited?",options:["Feel full of energy","Always feel very slow","Always want to hide"],correct:0,why:"Excitement can make you feel energetic and ready to go."}
      ]
    },
    {
      id:"proud",
      emoji:"🌟",
      name:"Proud",
      german:"Stolz",
      intro:"Proud is a good feeling you may have when you try hard, learn something, or do something that matters to you.",
      clues:"You might smile, stand a little taller, or feel pleased with yourself.",
      example:"You keep practicing how to ride your bike, and one day you can do it!",
      questions:[
        {question:"When might you feel proud?",options:["You keep practicing and learn something new","You give up before trying","You laugh when someone makes a mistake"],correct:0,why:"Trying hard and learning something new can make you feel proud."},
        {question:"What is a kind thing to remember about feeling proud?",options:["You can feel proud of your effort, not only winning","You should only feel proud when you are the best","You must never make mistakes"],correct:0,why:"Effort, practice, and progress are all good reasons to feel proud."}
      ]
    },
    {
      id:"disappointed",
      emoji:"😞",
      name:"Disappointed",
      german:"Enttäuscht",
      intro:"Disappointed is a feeling you might have when something does not happen the way you hoped.",
      clues:"You may feel down, sigh, become quiet, or need a little time to feel better.",
      example:"You were looking forward to playing outside, but it starts raining.",
      questions:[
        {question:"When might you feel disappointed?",options:["A plan you were excited about gets cancelled","You get a lovely surprise","You finish a game you enjoyed"],correct:0,why:"When something you hoped for does not happen, you might feel disappointed."},
        {question:"What could help when you feel disappointed?",options:["Talk about it and think of another plan","Pretend you are not allowed to feel anything","Blame yourself for everything"],correct:0,why:"It can help to name the feeling, talk to someone you trust, and see what you can do next."}
      ]
    }
    ,
    {
      id:"content",
      emoji:"😌",
      name:"Content",
      german:"Zufrieden",
      intro:"Feeling content means feeling peaceful and satisfied with how things are. You do not need anything more right now.",
      clues:"You may feel calm, relaxed, comfortable, and quietly happy.",
      example:"You have had a lovely day, you are cosy at home, and you feel happy with this moment.",
      questions:[
        {question:"When might you feel content?",options:["Relaxing with a favourite book after a lovely day","When something you hoped for goes wrong","When you are worried about a test"],correct:0,why:"Enjoying a peaceful moment and feeling that things are just right can make you feel content."},
        {question:"How might feeling content be different from feeling excited?",options:["Content feels calm and settled, while excited often feels energetic","Content always means feeling bored","There is no difference at all"],correct:0,why:"Contentment is usually calm and peaceful, while excitement often comes with lots of energy."}
      ]
    }
    ,
    {
      id:"frustrated",emoji:"😣",name:"Frustrated",german:"Frustriert",
      intro:"Frustration is a feeling you might have when something is difficult, keeps going wrong, or does not happen the way you want.",
      clues:"You may feel tense, sigh, frown, or want to stop trying for a moment.",
      example:"You are building something, but it keeps falling down. You might feel frustrated.",
      questions:[
        {question:"When might you feel frustrated?",options:["When a puzzle is difficult and you cannot find the answer yet","When you finish a fun game","When you are enjoying a story"],correct:0,why:"A difficult task can feel frustrating, especially when you have been trying for a while."},
        {question:"What could help when you feel frustrated?",options:["Take a short break, breathe, and try a different idea","Shout at yourself","Decide you can never learn it"],correct:0,why:"A pause and a new approach can help you feel ready to try again."}
      ]
    }
    ,
    {
      id:"worried",
      emoji:"😟",
      name:"Worried",
      german:"Besorgt",
      intro:"Worried is a feeling you might have when you think something difficult or uncertain could happen.",
      clues:"You may have lots of thoughts, feel restless, or notice a tight tummy.",
      example:"You are going to a new place and do not know what to expect. You might feel worried.",
      questions:[
        {question:"When might you feel worried?",options:["When you are unsure about something that is coming up","When you are enjoying your favourite game","When you are peacefully asleep"],correct:0,why:"Not knowing what will happen can sometimes make us feel worried."},
        {question:"What could help when you feel worried?",options:["Talk to someone you trust and ask questions","Keep every worry to yourself","Tell yourself that feelings are bad"],correct:0,why:"Talking to someone you trust can help you understand a worry and feel supported."}
      ]
    }
  ];
  const current=lessons.find(item=>item.id===openFeeling);
  function openCard(item) {
    setOpenFeeling(openFeeling===item.id?"":item.id);
    if(openFeeling!==item.id) {
      markCompleted("feeling-"+item.id);
      setAnswers({});
      setChecked(false);
    }
  }
  function chooseAnswer(questionIndex,optionIndex) {
    setAnswers(old=>({...old,[questionIndex]:optionIndex}));
    setChecked(false);
  }
  return <>
    <PageHeading eyebrow="EMOTIONS & ME" title="Emotions" subtitle="Let's learn about one feeling at a time." emoji="😊" />
    <div className="feelings-intro"><span>💛</span><div><b>Every feeling is okay.</b><p>We can learn what feelings are and how they might feel inside our body.</p></div></div>
    <section className="feelings-panel feelings-lessons-panel">
      <p className="eyebrow">FEELING OF THE DAY</p>
      <h2>Let's learn about a feeling</h2>
      <p className="feelings-copy">Choose the card to discover today's feeling.</p>
      <div className="feeling-flip-list">
        {lessons.map(item=><div
          className="feeling-flip-wrap"
          key={item.id}
          role="button"
          tabIndex={0}
          aria-label={(openFeeling===item.id?"Turn back the ":"Turn over the ")+item.name+" card"}
          onClick={()=>openCard(item)}
          onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();openCard(item);}}}
        >
          <div className={"feeling-flip-inner "+(openFeeling===item.id?"is-flipped":"")}>
            <div className="feeling-flip-face feeling-flip-front">
              <div className="feeling-flip-front-button">
                <span className="feeling-flip-emoji">{item.emoji}</span>
                <span className="feeling-flip-name">{item.name}</span>
                <small>{item.german}</small>
                <span className="feeling-flip-hint">Tap to turn the card ↻</span>
              </div>
            </div>
            <div className="feeling-flip-face feeling-flip-back">
              <div className="feeling-flip-back-content">
                <h3>{item.emoji} {item.name}</h3>
                <p>{item.intro}</p>
                <p><b>How might it feel?</b> {item.clues}</p>
                <p><b>Example:</b> {item.example}</p>
                <span className="feeling-flip-back-hint">👆</span>
              </div>
            </div>
          </div>
        </div>)}
      </div>
    </section>
    {current&&<section className="feelings-panel feeling-quiz-panel">
      <p className="eyebrow">LITTLE CHECK · {current.name.toUpperCase()}</p>
      <h2>What have you learned?</h2>
      <p className="feelings-copy">Try these two little questions.</p>
      {current.questions.map((q,index)=><div className="feeling-question" key={q.question}>
        <h3>{index+1}. {q.question}</h3>
        <div className="feeling-answer-list">{q.options.map((option,optionIndex)=><button key={option} className={"feeling-answer "+(answers[index]===optionIndex?"chosen":"")+(checked&&optionIndex===q.correct?" correct":"")+(checked&&answers[index]===optionIndex&&optionIndex!==q.correct?" incorrect":"")} onClick={()=>chooseAnswer(index,optionIndex)}>{option}</button>)}</div>
        {checked&&<p className="feeling-answer-explanation">{q.why}</p>}
      </div>)}
      <button className="primary-button feeling-check-button" disabled={Object.keys(answers).length!==current.questions.length} onClick={()=>setChecked(true)}>Check my answers ✓</button>
      {checked&&<p className="feeling-quiz-result">{current.questions.filter((q,index)=>answers[index]===q.correct).length} out of 2 correct. Great job for learning about feelings! 💛</p>}
      <p className="feelings-gentle-note">You can try the questions again whenever you like. There are no bad feelings.</p>
    </section>}
  </>;
}

function Food() {
  const [carrotOpen, setCarrotOpen] = useState(false);
  const [broccoliOpen, setBroccoliOpen] = useState(false);
  const [avocadoOpen, setAvocadoOpen] = useState(false);
  const [salmonOpen, setSalmonOpen] = useState(false);
  const [strawberryOpen, setStrawberryOpen] = useState(false);
  const [blueberryOpen, setBlueberryOpen] = useState(false);
  return <>
    <PageHeading eyebrow="FOOD" title="Eat a rainbow!" subtitle="Discover one ingredient at a time and learn how it helps your body." emoji="🌈" />
    <div className="food-ingredient-grid">
    <section className="panel food-ingredient-card">
      <div className="panel-heading"><div><h2>🥕 Meet the carrot</h2></div><span className="small-tag">WEEK 1</span></div>
      <button type="button" onClick={()=>setCarrotOpen(value=>!value)} aria-pressed={carrotOpen} style={{width:"100%",maxWidth:"430px",minHeight:"260px",margin:"0 auto",padding:"1.4rem",border:"1px solid var(--border-color, #e5e7eb)",borderRadius:"18px",background:carrotOpen?"#fff8ed":"#fffaf2",color:"#49351f",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:".8rem",textAlign:"center",cursor:"pointer",boxShadow:"0 4px 14px rgba(80,55,20,.07)"}}>
        {!carrotOpen ? <>
          <span role="img" aria-label="Carrot" style={{fontSize:"5.5rem",lineHeight:1}}>🥕</span>
          <strong style={{fontSize:"1.5rem"}}>Carrot</strong>
          <small>👆</small>
        </> : <>
          <strong style={{fontSize:"1.3rem"}}>What's inside a carrot?</strong>
          <div style={{textAlign:"left",width:"100%",lineHeight:1.55,fontSize:".94rem"}}>
            <p><b>Beta-carotene:</b> Your body changes this into vitamin A, which helps you see, especially in dim light, and supports your immune system.</p>
            <p><b>Fiber:</b> Helps your digestion.</p>
            <p><b>Vitamin K1:</b> Helps your blood clot normally and supports healthy bones.</p>
            <p><b>Potassium:</b> Helps your muscles and nerves work.</p>
            <p><b>Did you know?</b> Eating lots of carrots regularly can make your skin look slightly yellow-orange because of beta-carotene. It's usually harmless and fades when you eat less.</p>
          </div>
          <small>👆</small>
        </>}
      </button>
    </section>
    <section className="panel" style={{display:"grid",gap:"1rem",marginBottom:"1.25rem"}}>
      <div className="panel-heading"><div><h2>🥦 Meet the broccoli</h2></div><span className="small-tag">WEEK 2</span></div>
      <button type="button" onClick={()=>setBroccoliOpen(value=>!value)} aria-pressed={broccoliOpen} style={{width:"100%",maxWidth:"430px",minHeight:"260px",margin:"0 auto",padding:"1.4rem",border:"1px solid var(--border-color, #e5e7eb)",borderRadius:"18px",background:broccoliOpen?"#effaf0":"#f4fbf1",color:"#29452b",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:".8rem",textAlign:"center",cursor:"pointer",boxShadow:"0 4px 14px rgba(30,70,30,.07)"}}>
        {!broccoliOpen ? <>
          <span role="img" aria-label="Broccoli" style={{fontSize:"5.5rem",lineHeight:1}}>🥦</span>
          <strong style={{fontSize:"1.5rem"}}>Broccoli</strong>
          <small>👆</small>
        </> : <>
          <strong style={{fontSize:"1.3rem"}}>What's inside broccoli?</strong>
          <div style={{textAlign:"left",width:"100%",lineHeight:1.55,fontSize:".94rem"}}>
            <p><b>Vitamin C:</b> Helps your body heal and supports your immune system.</p>
            <p><b>Vitamin K:</b> Helps your blood clot normally and supports healthy bones.</p>
            <p><b>Fiber:</b> Helps your digestion and keeps your tummy working well.</p>
            <p><b>Folate (vitamin B9):</b> Helps your body make healthy new cells.</p>
            <p><b>Potassium:</b> Helps your muscles and nerves work properly.</p>
            <p><b>Did you know?</b> Broccoli is part of the cabbage family. Its green color comes from chlorophyll, the pigment plants use to capture sunlight.</p>
          </div>
          <small>👆</small>
        </>}
      </button>
    </section>
    <section className="panel" style={{display:"grid",gap:"1rem",marginBottom:"1.25rem"}}>
      <div className="panel-heading"><div><h2>🥑 Meet the avocado</h2></div><span className="small-tag">WEEK 3</span></div>
      <button type="button" onClick={()=>setAvocadoOpen(value=>!value)} aria-pressed={avocadoOpen} style={{width:"100%",maxWidth:"430px",minHeight:"260px",margin:"0 auto",padding:"1.4rem",border:"1px solid var(--border-color, #e5e7eb)",borderRadius:"18px",background:avocadoOpen?"#f0f8e9":"#f5faef",color:"#35502c",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:".8rem",textAlign:"center",cursor:"pointer",boxShadow:"0 4px 14px rgba(30,70,30,.07)"}}>
        {!avocadoOpen ? <>
          <span role="img" aria-label="Avocado" style={{fontSize:"5.5rem",lineHeight:1}}>🥑</span>
          <strong style={{fontSize:"1.5rem"}}>Avocado</strong>
          <small>👆</small>
        </> : <>
          <strong style={{fontSize:"1.3rem"}}>What's inside an avocado?</strong>
          <div style={{textAlign:"left",width:"100%",lineHeight:1.55,fontSize:".94rem"}}>
            <p><b>Healthy unsaturated fats:</b> Give your body energy and help it use vitamins A, D, E and K.</p>
            <p><b>Fiber:</b> Helps your digestion and keeps your tummy working well.</p>
            <p><b>Potassium:</b> Helps your muscles and nerves work properly.</p>
            <p><b>Folate (vitamin B9):</b> Helps your body make healthy new cells.</p>
            <p><b>Did you know?</b> Avocados are fruits, even though we often eat them like vegetables!</p>
          </div>
          <small>👆</small>
        </>}
      </button>
    </section>
    <section className="panel" style={{display:"grid",gap:"1rem",marginBottom:"1.25rem"}}>
      <div className="panel-heading"><div><h2>🐟 Meet the salmon</h2></div><span className="small-tag">WEEK 4</span></div>
      <button type="button" onClick={()=>setSalmonOpen(value=>!value)} aria-pressed={salmonOpen} style={{width:"100%",maxWidth:"430px",minHeight:"260px",margin:"0 auto",padding:"1.4rem",border:"1px solid var(--border-color, #e5e7eb)",borderRadius:"18px",background:salmonOpen?"#edf7fb":"#f2f9fc",color:"#294653",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:".8rem",textAlign:"center",cursor:"pointer",boxShadow:"0 4px 14px rgba(30,70,90,.07)"}}>
        {!salmonOpen ? <>
          <span role="img" aria-label="Salmon" style={{fontSize:"5.5rem",lineHeight:1}}>🐟</span>
          <strong style={{fontSize:"1.5rem"}}>Salmon</strong>
          <small>👆</small>
        </> : <>
          <strong style={{fontSize:"1.3rem"}}>What's inside salmon?</strong>
          <div style={{textAlign:"left",width:"100%",lineHeight:1.55,fontSize:".94rem"}}>
            <p><b>Protein:</b> Helps your body grow and repair muscles and other tissues.</p>
            <p><b>Omega-3 fats:</b> Help your brain, eyes and heart stay healthy.</p>
            <p><b>Vitamin D:</b> Helps your body use calcium and supports healthy bones.</p>
            <p><b>Vitamin B12:</b> Helps your body make red blood cells and keep your nerves working.</p>
            <p><b>Did you know?</b> Salmon are fish that are born in freshwater, spend part of their lives in the sea, and often return to freshwater rivers to lay their eggs.</p>
          </div>
          <small>👆</small>
        </>}
      </button>
    </section>
    <section className="panel food-ingredient-card">
      <div className="panel-heading"><div><h2>🍓 Meet the strawberry</h2></div><span className="small-tag">WEEK 5</span></div>
      <button type="button" onClick={()=>setStrawberryOpen(value=>!value)} aria-pressed={strawberryOpen} className="food-ingredient-button strawberry-ingredient">
        {!strawberryOpen ? <>
          <span role="img" aria-label="Strawberry" className="food-ingredient-emoji">🍓</span>
          <strong>Strawberry</strong>
          <small>👆</small>
        </> : <>
          <strong>What's inside a strawberry?</strong>
          <div className="food-ingredient-facts">
            <p><b>Vitamin C:</b> Helps your body heal and supports your immune system.</p>
            <p><b>Fiber:</b> Helps your digestion.</p>
            <p><b>Folate (vitamin B9):</b> Helps your body make healthy new cells.</p>
            <p><b>Water:</b> Strawberries contain lots of water, which helps keep you hydrated.</p>
            <p><b>Did you know?</b> The tiny dots on the outside of a strawberry are its fruits, each containing a seed!</p>
          </div>
          <small>👆</small>
        </>}
      </button>
    </section>
    <section className="panel food-ingredient-card">
      <div className="panel-heading"><div><h2>🫐 Meet the blueberry</h2></div><span className="small-tag">WEEK 6</span></div>
      <button type="button" onClick={()=>setBlueberryOpen(value=>!value)} aria-pressed={blueberryOpen} className="food-ingredient-button" style={{background:"#f3f0ff",color:"#44366d"}}>
        {!blueberryOpen ? <>
          <span role="img" aria-label="Blueberries" className="food-ingredient-emoji">🫐</span>
          <strong>Blueberries</strong>
          <small>👆</small>
        </> : <>
          <strong>What's inside blueberries?</strong>
          <div className="food-ingredient-facts">
            <p><b>Fiber:</b> Helps your digestion.</p>
            <p><b>Vitamin C:</b> Helps your body heal and supports your immune system.</p>
            <p><b>Vitamin K:</b> Helps your blood clot normally and supports healthy bones.</p>
            <p><b>Plant nutrients:</b> Give blueberries their deep blue colour and help protect our cells.</p>
            <p><b>Did you know?</b> Blueberries grow on bushes, and their dusty-looking coating is a natural protective layer.</p>
          </div>
          <small>👆</small>
        </>}
      </button>
    </section>
    </div>
    <section className="panel" style={{padding:"1rem",marginTop:"1.25rem"}}>
      <div className="panel-heading"><h2>🍽️ Harvard Healthy Eating Plate</h2></div>
      <div style={{width:"100%",height:"min(78vw,720px)",minHeight:"420px",overflow:"hidden",borderRadius:"14px",background:"#fff"}}>
        <iframe title="Harvard Healthy Eating Plate" src="https://nutritionsource.hsph.harvard.edu/wp-content/uploads/2012/10/healthy-eating-plate.pdf#toolbar=0&navpanes=0" style={{width:"100%",height:"100%",border:0}} />
      </div>
      <p style={{fontSize:".8rem",color:"#687386",marginTop:".6rem"}}>Image: Harvard T.H. Chan School of Public Health · The Nutrition Source</p>
    </section>
  </>;
}

function Coding({ markCompleted }) {
  return <>
    <PageHeading eyebrow="CODING LAB" title="Hello, little coder!" emoji="🤖" />
    <div className="resource-list">{codingLinks.map((link) => <a className="resource-card" href={link.url} target="_blank" rel="noreferrer" key={link.name} onClick={() => markCompleted("coding-" + link.name)}><span className="resource-icon">{link.icon}</span><span className="resource-info"><b>{link.name}</b></span><span className="external-arrow">↗</span></a>)}</div>
  </>;
}

function makeTreasureQuestions() {
  const used = new Set();
  return Array.from({ length: 5 }, () => {
    let a, b, op, answer, question;
    do {
      op = Math.random() < 0.5 ? "+" : "−";
      if (op === "+") {
        a = Math.floor(Math.random() * 11) + 5;
        b = Math.floor(Math.random() * (21 - a));
        answer = a + b;
      } else {
        a = Math.floor(Math.random() * 11) + 10;
        b = Math.floor(Math.random() * Math.min(10, a));
        answer = a - b;
      }
      question = `${a} ${op} ${b} = ?`;
    } while (used.has(question));
    used.add(question);
    const options = new Set([answer]);
    while (options.size < 3) {
      const offset = Math.floor(Math.random() * 7) - 3;
      if (offset !== 0 && answer + offset >= 0) options.add(answer + offset);
    }
    return { question, answer: String(answer), options: [...options].sort(() => Math.random() - 0.5) };
  });
}

function MathGames({ awardTreasureStar, hasTreasureStar }) {
  const [playing, setPlaying] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState("");
  const [found, setFound] = useState(0);
  const [finished, setFinished] = useState(false);
  const [earnedThisRun, setEarnedThisRun] = useState(false);
  const current = tasks[index];

  function startHunt() {
    setTasks(makeTreasureQuestions());
    setIndex(0);
    setChoice("");
    setFound(0);
    setFinished(false);
    setEarnedThisRun(false);
    setPlaying(true);
  }

  function choose(value) {
    if (choice) return;
    setChoice(value);
    if (String(value) === current.answer) setFound((n) => n + 1);
  }

  function next() {
    if (index === tasks.length - 1) {
      setFinished(true);
      if (!hasTreasureStar) { awardTreasureStar(); setEarnedThisRun(true); }
    } else {
      setIndex((n) => n + 1);
      setChoice("");
    }
  }

  if (!playing) return <>
    <PageHeading eyebrow="MATH GAMES" title="Let's play with numbers!" subtitle="Choose a game and have fun practising your maths." emoji="🧩" />
    <section className="treasure-game-grid">
      <button className="treasure-game-card" onClick={startHunt}>
        <span className="treasure-game-art">🗺️💎</span>
        <span className="treasure-game-name">Math Treasure Hunt</span>
        <span className="treasure-game-description">Solve number clues and find the treasure.</span>
        <span className="treasure-game-play">Play <b>→</b></span>
      </button>
      <a className="treasure-game-card treasure-resource-card" href="https://mathsdash.co.uk/" target="_blank" rel="noopener noreferrer">
        <span className="treasure-game-art">🏃‍♀️🌈</span>
        <span className="treasure-game-name">Maths Dash</span>
        <span className="treasure-game-description">Run, jump and solve maths questions through colourful worlds.</span>
        <span className="treasure-game-play">Play online <b>↗</b></span>
      </a>
      <a className="treasure-game-card treasure-resource-card" href="https://mathumo.academy/games/" target="_blank" rel="noopener noreferrer">
        <span className="treasure-game-art">🚀🧩</span>
        <span className="treasure-game-name">Mathumo Academy</span>
        <span className="treasure-game-description">Explore number games, puzzles, money and fractions.</span>
        <span className="treasure-game-play">Play online <b>↗</b></span>
      </a>
      <a className="treasure-game-card treasure-resource-card" href="https://smarties.co/" target="_blank" rel="noopener noreferrer">
        <span className="treasure-game-art">🍬🔢</span>
        <span className="treasure-game-name">Smarties</span>
        <span className="treasure-game-description">Try maths, logic and other short learning games.</span>
        <span className="treasure-game-play">Play online <b>↗</b></span>
      </a>
    </section>
  </>;

  if (finished) return <section className="treasure-play-panel">
    <button className="treasure-back" onClick={() => setPlaying(false)}>← All games</button>
    <div className="treasure-finish">🏴‍☠️</div>
    <p className="eyebrow">TREASURE FOUND!</p>
    <h2>You did it!</h2>
    <p className="treasure-score">{found} / {tasks.length}</p>
    <p>You explored all five treasure clues.</p>
    <p className="treasure-reward">{earnedThisRun ? "⭐ You earned a star!" : hasTreasureStar ? "Your treasure star has already been collected." : "Great exploring!"}</p>
    <button className="primary-button" onClick={startHunt}>Play again ↻</button>
  </section>;

  return <section className="treasure-play-panel">
    <button className="treasure-back" onClick={() => setPlaying(false)}>← All games</button>
    <div className="treasure-progress-row"><span>🗺️ Treasure map</span><b>Clue {index + 1} of {tasks.length}</b></div>
    <div className="treasure-map">{tasks.map((_, i) => <span key={i} className={i < index ? "found" : i === index ? "current" : ""}>{i < index ? "💎" : "?"}</span>)}</div>
    <div className="treasure-question-art">🦊</div>
    <p className="eyebrow">SOLVE THE CLUE</p>
    <h2 className="treasure-question">{current.question}</h2>
    <div className="treasure-answer-grid">{current.options.map((option) => <button key={option} disabled={Boolean(choice)} className={String(choice) === String(option) && choice !== "" ? (String(choice) === String(current.answer) ? "treasure-answer correct" : "treasure-answer incorrect") : "treasure-answer"} onClick={() => choose(option)}>{option}</button>)}</div>
    {choice && <><p className={String(choice) === String(current.answer) ? "treasure-feedback right" : "treasure-feedback"}>{String(choice) === String(current.answer) ? "Well done! That is the correct answer! 🌟" : `Good try! The correct answer is ${current.answer}. Keep going! 💛`}</p><button className="primary-button" onClick={next}>{index === tasks.length - 1 ? "Find the treasure!" : "Next clue →"}</button></>}
  </section>;
}

function Achievements({ progress }) {
  const stars = progress.stars || 0;
  const history = progress.history || [];
  const achievements = progress.achievements || [];
  const percent = Math.min(100, (stars / 50) * 100);
  const monthlyHistory = history.slice().sort((a,b) => b.date.localeCompare(a.date));
  return <>
    <PageHeading eyebrow="MY PROGRESS" title="My Progress" subtitle={`Well done, Aisha! You have collected ${stars} stars so far.`} />
    <section className="stars-hero progress-goal-card">
      <div className="progress-goal-top"><strong>{stars} / 50</strong><span>⭐</span></div>
      <div className="star-progress-track" role="progressbar" aria-valuenow={stars} aria-valuemin="0" aria-valuemax="50"><span style={{ width: percent + "%" }} /></div>
      <p>{50 - stars} more {50 - stars === 1 ? "star" : "stars"} to your special treat with Mum!</p>
    </section>
    <div className="section-title-row compact"><div><h2>Notifications</h2></div></div>
    <section className="star-history-list">
      {monthlyHistory.length ? monthlyHistory.map(item => <div className="star-history-item" key={item.id}><span>⭐</span><div><b>{item.label}</b><small>{new Date(item.date).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</small></div><strong>+{item.stars || 1}</strong></div>) : <p className="gentle-note">Your stars will appear here as you earn them.</p>}
    </section>
    <div className="section-title-row compact"><div><h2>Little Achievements</h2></div></div>
    <section className="milestone-grid">
      {achievements.length ? achievements.slice().reverse().map((item) => <article className="milestone-card" key={item.id}><span>🏆</span><div><b>50 stars collected!</b><p>You reached your goal in {item.days} {item.days === 1 ? "day" : "days"}.</p><small>Special treat: {item.treat || "To be added with Mum"}</small><small>{new Date(item.date).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})}</small></div></article>) : <p className="gentle-note">Your first 50-star celebration will be remembered here!</p>}
    </section>
    <p className="gentle-note">Your progress is saved in this browser on this device.</p>
  </>;
}

export default App;
