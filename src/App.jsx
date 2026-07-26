import React, { useState, useMemo } from "react";

/* ---------------------------------------------------------
   TrekR — in-memory "database" (plain JS arrays)
   No localStorage per environment rules — state lives in React.
--------------------------------------------------------- */

const seedTreks = [
  {
    id: 1,
    name: "Kalsubai Ridge Traverse",
    region: "Sahyadri, Maharashtra",
    difficulty: "Moderate",
    duration: "2D / 1N",
    elevation: 1646,
    distance: 12,
    price: 1499,
    bestSeason: "Oct – Feb",
    description:
      "Maharashtra's highest peak — a grassy ridge climb to a temple summit with a 360° view of the Sahyadri range at sunrise.",
    registered: ["arjun_k", "meera.t"],
  },
  {
    id: 2,
    name: "Roopkund Mystery Lake",
    region: "Chamoli, Uttarakhand",
    difficulty: "Difficult",
    duration: "8D / 7N",
    elevation: 5029,
    distance: 53,
    price: 12999,
    bestSeason: "May – Jun, Sep",
    description:
      "A high-altitude glacial lake known for centuries-old human skeletal remains, reached through alpine meadows and moraine.",
    registered: ["s.verma"],
  },
  {
    id: 3,
    name: "Hampta Pass Crossing",
    region: "Kullu, Himachal Pradesh",
    difficulty: "Moderate",
    duration: "5D / 4N",
    elevation: 4270,
    distance: 35,
    price: 8499,
    bestSeason: "Jun – Sep",
    description:
      "A dramatic crossover from the green Kullu valley to the arid landscape of Lahaul, through a narrow pass between cliffs.",
    registered: [],
  },
  {
    id: 4,
    name: "Sandakphu Skywalk",
    region: "Darjeeling, West Bengal",
    difficulty: "Easy",
    duration: "4D / 3N",
    elevation: 3636,
    distance: 32,
    price: 6299,
    bestSeason: "Oct – Dec, Apr",
    description:
      "The highest point in West Bengal, famous for sunrise views of four of the world's five highest peaks in a single frame.",
    registered: ["arjun_k"],
  },
  {
    id: 5,
    name: "Valley of Flowers",
    region: "Chamoli, Uttarakhand",
    difficulty: "Easy",
    duration: "6D / 5N",
    elevation: 3658,
    distance: 38,
    price: 9499,
    bestSeason: "Jul – Sep",
    description:
      "A UNESCO World Heritage meadow that erupts into hundreds of alpine flower species each monsoon, framed by glaciers.",
    registered: ["meera.t", "s.verma"],
  },
  {
    id: 6,
    name: "Har Ki Dun Valley",
    region: "Uttarkashi, Uttarakhand",
    difficulty: "Easy",
    duration: "6D / 5N",
    elevation: 3566,
    distance: 47,
    price: 8999,
    bestSeason: "Mar – Jun, Sep – Dec",
    description:
      "A cradle-shaped valley of ancient villages, deodar forests, and views of the Swargarohini peaks — gentle enough for first-timers.",
    registered: [],
  },
  {
    id: 7,
    name: "Goecha La",
    region: "West Sikkim",
    difficulty: "Difficult",
    duration: "9D / 8N",
    elevation: 4940,
    distance: 90,
    price: 15999,
    bestSeason: "Mar – May, Oct – Dec",
    description:
      "A high pass beneath Kanchenjunga, the world's third-highest peak, through rhododendron forests and glacial lakes.",
    registered: ["arjun_k", "s.verma"],
  },
  {
    id: 8,
    name: "Bhrigu Lake",
    region: "Kullu, Himachal Pradesh",
    difficulty: "Moderate",
    duration: "4D / 3N",
    elevation: 4300,
    distance: 25,
    price: 5999,
    bestSeason: "May – Jun, Sep – Oct",
    description:
      "A high-altitude glacial lake said to change colour through the day, reached via wide-open meadows above Gulaba.",
    registered: [],
  },
];

const seedUsers = [{ username: "demo", password: "demo123", name: "Demo Hiker" }];

const DIFFICULTY_COLOR = {
  Easy: "#8fae5a",
  Moderate: "#d9a03c",
  Difficult: "#c1573a",
};

/* ---------------------------------------------------------
   Small building blocks
--------------------------------------------------------- */

function ContourBackdrop() {
  const rings = [40, 70, 100, 130, 160, 190];
  return (
    <svg className="contour-bg" viewBox="0 0 400 400" preserveAspectRatio="none">
      {rings.map((r, i) => (
        <ellipse
          key={r}
          cx="210"
          cy="230"
          rx={r * 1.3}
          ry={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          opacity={0.14 - i * 0.016}
        />
      ))}
    </svg>
  );
}

function StatChip({ label, value }) {
  return (
    <div className="stat-chip">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function DifficultyTag({ level }) {
  return (
    <span className="diff-tag" style={{ "--tag-color": DIFFICULTY_COLOR[level] }}>
      {level}
    </span>
  );
}

function TrekCard({ trek, onOpen, isFavorited, onToggleFavorite }) {
  return (
    <div className="trek-card">
      <button
        className={isFavorited ? "fav-btn active" : "fav-btn"}
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite(trek.id);
        }}
        aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
      >
        {isFavorited ? "♥" : "♡"}
      </button>
      <button className="trek-card-body" onClick={() => onOpen(trek)}>
        <div className="card-top">
          <DifficultyTag level={trek.difficulty} />
          <span className="card-elev">{trek.elevation} m</span>
        </div>
        <h3>{trek.name}</h3>
        <p className="card-region">{trek.region}</p>
        <p className="card-desc">{trek.description}</p>
        <div className="card-footer">
          <span className="price">₹{trek.price.toLocaleString("en-IN")}</span>
          <span className="card-duration">{trek.duration}</span>
        </div>
        <div className="elev-bar">
          <div className="elev-fill" style={{ width: `${Math.min(100, (trek.elevation / 6000) * 100)}%` }} />
        </div>
      </button>
    </div>
  );
}

/* ---------------------------------------------------------
   Pages
--------------------------------------------------------- */

function TrailLine() {
  return (
    <svg className="trail-line" viewBox="0 0 520 140" preserveAspectRatio="none" aria-hidden="true">
      <path
        className="trail-path"
        d="M0,110 C40,110 55,70 90,70 C120,70 130,95 160,95 C200,95 210,30 250,30 C285,30 295,55 330,55 C370,55 385,10 420,10 C455,10 470,45 520,45"
        fill="none"
        stroke="var(--moss)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle className="trail-dot" r="5" fill="var(--ochre)">
        <animateMotion
          dur="7s"
          repeatCount="indefinite"
          path="M0,110 C40,110 55,70 90,70 C120,70 130,95 160,95 C200,95 210,30 250,30 C285,30 295,55 330,55 C370,55 385,10 420,10 C455,10 470,45 520,45"
        />
      </circle>
    </svg>
  );
}

function HomePage({ treks, onOpen, goTo, favorites, onToggleFavorite, currentUser }) {
  const featured = treks.slice(0, 3);
  const totalHikers = new Set(treks.flatMap((t) => t.registered)).size;
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">Sahyadri to the Himalaya</p>
          <h1>
            Find your next <em>ridgeline</em>.
          </h1>
          <p className="hero-sub">
            TrekR is where hikers browse routes, log summits, and open new trails for others to
            follow — every trek here was added by someone who walked it first.
          </p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => goTo("browse")}>
              View treks
            </button>
            <button className="btn-secondary" onClick={() => goTo("add")}>
              Add a trek
            </button>
          </div>
          <div className="hero-stats">
            <StatChip label="Treks charted" value={treks.length} />
            <StatChip label="Hikers registered" value={totalHikers} />
            <StatChip label="Highest point" value={`${Math.max(...treks.map((t) => t.elevation))} m`} />
          </div>
        </div>
        <TrailLine />
      </section>

      <section className="home-featured">
        <div className="section-head">
          <h2>Featured routes</h2>
          <button className="link-btn" onClick={() => goTo("browse")}>
            See all →
          </button>
        </div>
        <div className="trek-grid">
          {featured.map((t) => (
            <TrekCard
              key={t.id}
              trek={t}
              onOpen={onOpen}
              isFavorited={currentUser && (favorites[t.id] || []).includes(currentUser.username)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </section>

      <section className="home-how">
        <h2>How it works</h2>
        <div className="how-grid">
          <div className="how-card">
            <span className="how-mark">Browse</span>
            <p>Filter treks by difficulty, search by region, sort by elevation or price.</p>
          </div>
          <div className="how-card">
            <span className="how-mark">Register</span>
            <p>Sign in and put your name on the roster for any trek that catches your eye.</p>
          </div>
          <div className="how-card">
            <span className="how-mark">Add</span>
            <p>Walked a route worth sharing? Chart it and add it to the catalogue for others.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function BrowsePage({ treks, onOpen }) {
  const [search, setSearch] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [sortBy, setSortBy] = useState("name");

  const filteredTreks = useMemo(() => {
    let list = treks.filter((t) => {
      const q = search.toLowerCase();
      const matchesSearch = t.name.toLowerCase().includes(q) || t.region.toLowerCase().includes(q);
      const matchesDiff = difficultyFilter === "All" || t.difficulty === difficultyFilter;
      return matchesSearch && matchesDiff;
    });
    if (sortBy === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === "elevation") list = [...list].sort((a, b) => b.elevation - a.elevation);
    if (sortBy === "price") list = [...list].sort((a, b) => a.price - b.price);
    return list;
  }, [treks, search, difficultyFilter, sortBy]);

  return (
    <>
      <h2 className="section-title">View treks</h2>
      <div className="toolbar">
        <input
          className="search"
          placeholder="Search by trek or region…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filter-group">
          {["All", "Easy", "Moderate", "Difficult"].map((d) => (
            <button
              key={d}
              className={difficultyFilter === d ? "filter-chip active" : "filter-chip"}
              style={d !== "All" ? { "--tag-color": DIFFICULTY_COLOR[d] } : undefined}
              onClick={() => setDifficultyFilter(d)}
            >
              {d}
            </button>
          ))}
        </div>
        <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="name">Sort: Name</option>
          <option value="elevation">Sort: Elevation</option>
          <option value="price">Sort: Price</option>
        </select>
      </div>

      <p className="results-count">
        {filteredTreks.length} trek{filteredTreks.length !== 1 ? "s" : ""} found
      </p>

      {filteredTreks.length === 0 ? (
        <p className="empty-state">No treks match that search — try widening the trail.</p>
      ) : (
        <div className="trek-grid">
          {filteredTreks.map((t) => (
            <TrekCard key={t.id} trek={t} onOpen={onOpen} />
          ))}
        </div>
      )}
    </>
  );
}

function MyTreksPage({ myTreks, onOpen, currentUser, goTo }) {
  if (!currentUser) {
    return (
      <div className="locked-state">
        <p>Sign in to see the treks you've registered for.</p>
        <button className="btn-primary" onClick={() => goTo("auth")}>
          Log in / Register
        </button>
      </div>
    );
  }
  return (
    <>
      <h2 className="section-title">Your registered treks</h2>
      {myTreks.length === 0 ? (
        <p className="empty-state">
          Nothing on your roster yet. Browse the catalogue and register for your first trek.
        </p>
      ) : (
        <div className="trek-grid">
          {myTreks.map((t) => (
            <TrekCard key={t.id} trek={t} onOpen={onOpen} />
          ))}
        </div>
      )}
    </>
  );
}

function AddTrekPage({ onAdd, currentUser, goTo }) {
  const [form, setForm] = useState({
    name: "",
    region: "",
    difficulty: "Moderate",
    duration: "",
    elevation: "",
    distance: "",
    price: "",
    bestSeason: "",
    description: "",
  });
  const [touched, setTouched] = useState(false);

  if (!currentUser) {
    return (
      <div className="locked-state">
        <p>Sign in before charting a new trek — routes are credited to the hiker who added them.</p>
        <button className="btn-primary" onClick={() => goTo("auth")}>
          Log in / Register
        </button>
      </div>
    );
  }

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function submit() {
    setTouched(true);
    if (!form.name.trim() || !form.region.trim()) return;
    onAdd({
      ...form,
      elevation: Number(form.elevation) || 0,
      distance: Number(form.distance) || 0,
      price: Number(form.price) || 0,
      registered: [],
    });
    setForm({
      name: "",
      region: "",
      difficulty: "Moderate",
      duration: "",
      elevation: "",
      distance: "",
      price: "",
      bestSeason: "",
      description: "",
    });
    setTouched(false);
  }

  return (
    <div className="add-form">
      <h2 className="section-title">Chart a new trek</h2>
      <div className="grid-2">
        <label className="field">
          <span>Trek name {touched && !form.name.trim() && <em className="req">required</em>}</span>
          <input
            name="name"
            value={form.name}
            onChange={change}
            placeholder="Valley of Flowers"
            className={touched && !form.name.trim() ? "invalid" : ""}
          />
        </label>
        <label className="field">
          <span>Region {touched && !form.region.trim() && <em className="req">required</em>}</span>
          <input
            name="region"
            value={form.region}
            onChange={change}
            placeholder="Chamoli, Uttarakhand"
            className={touched && !form.region.trim() ? "invalid" : ""}
          />
        </label>
        <label className="field">
          <span>Difficulty</span>
          <select name="difficulty" value={form.difficulty} onChange={change}>
            <option>Easy</option>
            <option>Moderate</option>
            <option>Difficult</option>
          </select>
        </label>
        <label className="field">
          <span>Duration</span>
          <input name="duration" value={form.duration} onChange={change} placeholder="6D / 5N" />
        </label>
        <label className="field">
          <span>Elevation (m)</span>
          <input name="elevation" type="number" value={form.elevation} onChange={change} placeholder="3800" />
        </label>
        <label className="field">
          <span>Distance (km)</span>
          <input name="distance" type="number" value={form.distance} onChange={change} placeholder="38" />
        </label>
        <label className="field">
          <span>Price (₹)</span>
          <input name="price" type="number" value={form.price} onChange={change} placeholder="7999" />
        </label>
        <label className="field">
          <span>Best season</span>
          <input name="bestSeason" value={form.bestSeason} onChange={change} placeholder="Jul – Sep" />
        </label>
      </div>
      <label className="field">
        <span>Description</span>
        <textarea
          name="description"
          value={form.description}
          onChange={change}
          rows={3}
          placeholder="What makes this trek worth lacing up boots for?"
        />
      </label>
      <div className="form-actions">
        <button type="button" className="btn-primary" onClick={submit}>
          Add to catalogue →
        </button>
      </div>
    </div>
  );
}

function AuthPage({ users, setUsers, onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", password: "", name: "" });
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  }

  function fail(msg) {
    setError(msg);
    setShake(true);
    setTimeout(() => setShake(false), 400);
  }

  function handleLogin() {
    const found = users.find(
      (u) => u.username === form.username.trim() && u.password === form.password
    );
    if (!found) {
      fail("No match found on the trail register — check your username and password.");
      return;
    }
    onLogin(found);
  }

  function handleRegister() {
    const uname = form.username.trim();
    if (!uname || !form.password || !form.name.trim()) {
      fail("Fill in every field before setting off.");
      return;
    }
    if (users.some((u) => u.username === uname)) {
      fail("That trail name is already taken. Pick another.");
      return;
    }
    const newUser = { username: uname, password: form.password, name: form.name.trim() };
    setUsers([...users, newUser]);
    onLogin(newUser);
  }

  function handleSubmit() {
    if (mode === "login") handleLogin();
    else handleRegister();
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") handleSubmit();
  }

  return (
    <div className="auth-shell">
      <div className={shake ? "auth-card shake" : "auth-card"}>
        <div className="auth-tabs">
          <button
            className={mode === "login" ? "auth-tab active" : "auth-tab"}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Sign in
          </button>
          <button
            className={mode === "register" ? "auth-tab active" : "auth-tab"}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            New hiker
          </button>
        </div>

        <div className="auth-form">
          {mode === "register" && (
            <label className="field">
              <span>Full name</span>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder="Meera Thakur"
                autoComplete="off"
              />
            </label>
          )}
          <label className="field">
            <span>Trail name (username)</span>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="meera.t"
              autoComplete="off"
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="••••••••"
              autoComplete="off"
            />
          </label>

          {error && <p className="auth-error">{error}</p>}

          <button type="button" className="btn-primary full" onClick={handleSubmit}>
            {mode === "login" ? "Hit the trail →" : "Create account →"}
          </button>
        </div>

        <p className="auth-hint">
          Demo login → <strong>demo</strong> / <strong>demo123</strong>
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Trek detail modal
--------------------------------------------------------- */

function TrekModal({ trek, currentUser, onClose, onRegister, goTo }) {
  if (!trek) return null;
  const isRegistered = currentUser && trek.registered.includes(currentUser.username);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <DifficultyTag level={trek.difficulty} />
        <h2>{trek.name}</h2>
        <p className="modal-region">{trek.region}</p>
        <p className="modal-desc">{trek.description}</p>

        <div className="stat-row">
          <StatChip label="Elevation" value={`${trek.elevation} m`} />
          <StatChip label="Distance" value={`${trek.distance} km`} />
          <StatChip label="Duration" value={trek.duration} />
          <StatChip label="Best season" value={trek.bestSeason} />
        </div>

        <div className="modal-footer">
          <div className="price">
            ₹{trek.price.toLocaleString("en-IN")}
            <span> / person</span>
          </div>
          {currentUser ? (
            <button
              className={isRegistered ? "btn-secondary" : "btn-primary"}
              disabled={isRegistered}
              onClick={() => onRegister(trek.id)}
            >
              {isRegistered ? "You're registered ✓" : "Register for this trek"}
            </button>
          ) : (
            <button
              className="btn-primary"
              onClick={() => {
                onClose();
                goTo("auth");
              }}
            >
              Log in to register
            </button>
          )}
        </div>

        <div className="crew">
          <span>
            {trek.registered.length} hiker{trek.registered.length !== 1 ? "s" : ""} on the roster
          </span>
          <div className="crew-avatars">
            {trek.registered.slice(0, 6).map((u) => (
              <span key={u} className="avatar" title={u}>
                {u[0]?.toUpperCase()}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Main app
--------------------------------------------------------- */

export default function TrekR() {
  const [users, setUsers] = useState(seedUsers);
  const [treks, setTreks] = useState(seedTreks);
  const [currentUser, setCurrentUser] = useState(null);

  const [page, setPage] = useState("home"); // home | browse | mytreks | add | auth
  const [selectedTrek, setSelectedTrek] = useState(null);
  const [toast, setToast] = useState("");

  function goTo(p) {
    setPage(p);
  }

  function flashToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  }

  function handleRegisterTrek(trekId) {
    setTreks((prev) =>
      prev.map((t) =>
        t.id === trekId && !t.registered.includes(currentUser.username)
          ? { ...t, registered: [...t.registered, currentUser.username] }
          : t
      )
    );
    setSelectedTrek((prev) =>
      prev && prev.id === trekId ? { ...prev, registered: [...prev.registered, currentUser.username] } : prev
    );
    flashToast("You're on the roster. See you on the trail!");
  }

  function handleAddTrek(newTrek) {
    setTreks((prev) => [
      ...prev,
      { ...newTrek, id: prev.length ? Math.max(...prev.map((t) => t.id)) + 1 : 1 },
    ]);
    flashToast("New trek added to the catalogue.");
    goTo("browse");
  }

  function handleLogin(user) {
    setCurrentUser(user);
    flashToast(`Welcome back, ${user.name}.`);
    goTo("home");
  }

  const myTreks = currentUser ? treks.filter((t) => t.registered.includes(currentUser.username)) : [];

  return (
    <div className="app-root">
      <style>{styles}</style>
      <ContourBackdrop />

      <header className="app-header">
        <div className="brand" onClick={() => goTo("home")} role="button" tabIndex={0}>
          <span className="brand-mark">▲</span>
          <span className="brand-name">
            trek<em>R</em>
          </span>
        </div>
        <nav className="nav">
          <button className={page === "home" ? "nav-btn active" : "nav-btn"} onClick={() => goTo("home")}>
            Home
          </button>
          <button className={page === "browse" ? "nav-btn active" : "nav-btn"} onClick={() => goTo("browse")}>
            View treks
          </button>
          <button className={page === "add" ? "nav-btn active" : "nav-btn"} onClick={() => goTo("add")}>
            Add trek
          </button>
          <button className={page === "mytreks" ? "nav-btn active" : "nav-btn"} onClick={() => goTo("mytreks")}>
            My treks {myTreks.length > 0 && <span className="badge">{myTreks.length}</span>}
          </button>
        </nav>
        {currentUser ? (
          <div className="user-pod">
            <span className="avatar">{currentUser.name[0]?.toUpperCase()}</span>
            <span className="user-name">{currentUser.name}</span>
            <button
              className="btn-ghost"
              onClick={() => {
                setCurrentUser(null);
                goTo("home");
              }}
            >
              Log out
            </button>
          </div>
        ) : (
          <button className="btn-primary" onClick={() => goTo("auth")}>
            Log in / Register
          </button>
        )}
      </header>

      <main className="main">
        {page === "home" && <HomePage treks={treks} onOpen={setSelectedTrek} goTo={goTo} />}
        {page === "browse" && <BrowsePage treks={treks} onOpen={setSelectedTrek} />}
        {page === "mytreks" && (
          <MyTreksPage myTreks={myTreks} onOpen={setSelectedTrek} currentUser={currentUser} goTo={goTo} />
        )}
        {page === "add" && <AddTrekPage onAdd={handleAddTrek} currentUser={currentUser} goTo={goTo} />}
        {page === "auth" && <AuthPage users={users} setUsers={setUsers} onLogin={handleLogin} />}
      </main>

      {selectedTrek && (
        <TrekModal
          trek={selectedTrek}
          currentUser={currentUser}
          onClose={() => setSelectedTrek(null)}
          onRegister={handleRegisterTrek}
          goTo={goTo}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

/* ---------------------------------------------------------
   Styles — topographic / trail-map theme
--------------------------------------------------------- */

const styles = `
:root {
  --pine-950: #0f1b14;
  --pine-900: #16261c;
  --pine-800: #1e3327;
  --paper: #e9e4d3;
  --paper-dim: #b9b39e;
  --moss: #8fae5a;
  --ochre: #d9a03c;
  --rust: #c1573a;
  --font-display: Georgia, 'Iowan Old Style', 'Times New Roman', serif;
  --font-body: -apple-system, 'Segoe UI', Roboto, sans-serif;
  --font-mono: 'Courier New', ui-monospace, monospace;
}

* { box-sizing: border-box; }

.app-root {
  position: relative;
  min-height: 100vh;
  background: var(--pine-950);
  color: var(--paper);
  font-family: var(--font-body);
  overflow-x: hidden;
}

.contour-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  color: var(--moss);
  pointer-events: none;
  z-index: 0;
}

.app-header, .main, .toast {
  position: relative;
  z-index: 1;
}

/* ---------- Header / Nav ---------- */
.app-header {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 1.1rem 2rem; border-bottom: 1px solid var(--pine-800); flex-wrap: wrap;
}
.brand { display: inline-flex; align-items: baseline; gap: 0.4rem; font-family: var(--font-display); cursor: pointer; }
.brand-mark { color: var(--ochre); font-size: 1.2rem; }
.brand-name { font-size: 1.5rem; font-weight: 700; letter-spacing: -0.01em; }
.brand-name em { font-style: normal; color: var(--moss); }
.nav { display: flex; gap: 0.4rem; flex-wrap: wrap; }
.nav-btn {
  background: transparent; border: none; color: var(--paper-dim); padding: 0.5rem 0.9rem;
  border-radius: 8px; cursor: pointer; font-family: var(--font-body); font-size: 0.88rem; font-weight: 500;
  display: flex; align-items: center; gap: 0.4rem;
}
.nav-btn.active { background: var(--pine-800); color: var(--paper); }
.nav-btn:hover { color: var(--paper); }
.badge { background: var(--ochre); color: var(--pine-950); font-size: 0.68rem; font-weight: 700; border-radius: 999px; padding: 0.05rem 0.4rem; }
.user-pod { display: flex; align-items: center; gap: 0.6rem; }
.user-name { font-size: 0.86rem; color: var(--paper-dim); }
.avatar {
  width: 28px; height: 28px; border-radius: 50%; background: var(--pine-800);
  display: inline-flex; align-items: center; justify-content: center; font-size: 0.78rem; font-weight: 700; color: var(--moss);
  flex-shrink: 0;
}

/* ---------- Buttons ---------- */
.btn-primary, .btn-secondary, .btn-ghost, .link-btn {
  font-family: var(--font-body); font-weight: 600; font-size: 0.88rem; cursor: pointer;
  border-radius: 8px; border: none; padding: 0.65rem 1.1rem; transition: transform 0.12s, opacity 0.12s;
}
.btn-primary { background: var(--moss); color: var(--pine-950); }
.btn-primary:hover { transform: translateY(-1px); }
.btn-primary:disabled { opacity: 0.6; cursor: default; transform: none; }
.btn-primary.full { width: 100%; }
.btn-secondary { background: var(--pine-800); color: var(--paper); border: 1px solid var(--pine-800); }
.btn-ghost { background: transparent; color: var(--paper-dim); border: 1px solid var(--pine-800); padding: 0.45rem 0.8rem; }
.btn-ghost:hover { color: var(--paper); }
.link-btn { background: none; border: none; color: var(--moss); padding: 0; font-size: 0.85rem; }

/* ---------- Main / Pages ---------- */
.main { max-width: 1100px; margin: 0 auto; padding: 2.2rem 2rem; }
.section-title { font-family: var(--font-display); font-size: 1.6rem; margin-bottom: 1.2rem; }

/* Home */
.hero {
  padding: 2.5rem 0 3rem; border-bottom: 1px solid var(--pine-800);
  display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 2rem; align-items: center;
}
.hero-text { min-width: 0; }
.eyebrow { font-family: var(--font-mono); font-size: 0.78rem; color: var(--moss); text-transform: uppercase; letter-spacing: 0.08em; margin: 0 0 0.6rem; }
.hero h1 { font-family: var(--font-display); font-size: 2.6rem; line-height: 1.15; margin: 0 0 1rem; }
.hero h1 em { font-style: normal; color: var(--ochre); }
.hero-sub { color: var(--paper-dim); line-height: 1.6; font-size: 0.98rem; max-width: 480px; }
.hero-actions { display: flex; gap: 0.8rem; margin: 1.6rem 0 2.2rem; }
.hero-stats { display: flex; gap: 0.9rem; flex-wrap: wrap; }
.trail-line { width: 100%; height: auto; overflow: visible; }
.trail-path { stroke-dasharray: 620; stroke-dashoffset: 620; animation: draw-trail 1.8s ease-out forwards; }
.trail-dot { filter: drop-shadow(0 0 4px var(--ochre)); }
@keyframes draw-trail { to { stroke-dashoffset: 0; } }
@media (max-width: 800px) {
  .hero { grid-template-columns: 1fr; }
  .trail-line { display: none; }
}

.home-featured, .home-how { padding: 2.6rem 0; }
.home-how { border-top: 1px solid var(--pine-800); }
.section-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.2rem; }
.section-head h2, .home-how h2 { font-family: var(--font-display); font-size: 1.4rem; margin: 0 0 1.2rem; }
.how-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
.how-card { background: var(--pine-900); border: 1px solid var(--pine-800); border-radius: 12px; padding: 1.2rem; }
.how-mark { display: inline-block; font-family: var(--font-mono); font-size: 0.75rem; color: var(--pine-950); background: var(--moss); border-radius: 999px; padding: 0.15rem 0.6rem; margin-bottom: 0.7rem; font-weight: 700; }
.how-card p { color: var(--paper-dim); font-size: 0.88rem; line-height: 1.5; margin: 0; }

.locked-state { background: var(--pine-900); border: 1px solid var(--pine-800); border-radius: 12px; padding: 2.2rem; text-align: center; max-width: 440px; margin: 2rem auto; }
.locked-state p { color: var(--paper-dim); margin-bottom: 1.1rem; }

/* Browse toolbar */
.toolbar { display: flex; gap: 0.8rem; flex-wrap: wrap; margin-bottom: 1.6rem; align-items: center; }
.search {
  flex: 1; min-width: 200px; background: var(--pine-900); border: 1px solid var(--pine-800);
  color: var(--paper); border-radius: 8px; padding: 0.6rem 0.9rem; font-family: var(--font-body); font-size: 0.9rem;
}
.filter-group { display: flex; gap: 0.4rem; flex-wrap: wrap; }
.filter-chip {
  background: var(--pine-900); border: 1px solid var(--pine-800); color: var(--paper-dim);
  padding: 0.45rem 0.8rem; border-radius: 999px; font-size: 0.8rem; cursor: pointer; font-family: var(--font-body);
}
.filter-chip.active { background: var(--tag-color, var(--moss)); color: var(--pine-950); border-color: var(--tag-color, var(--moss)); font-weight: 600; }
.sort-select {
  background: var(--pine-900); border: 1px solid var(--pine-800); color: var(--paper);
  padding: 0.55rem 0.7rem; border-radius: 8px; font-size: 0.85rem; font-family: var(--font-body);
}

.empty-state { color: var(--paper-dim); font-family: var(--font-mono); font-size: 0.9rem; padding: 2rem 0; }
.results-count { font-family: var(--font-mono); font-size: 0.78rem; color: var(--paper-dim); margin: -0.6rem 0 1rem; }

button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible {
  outline: 2px solid var(--moss); outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .trail-path, .auth-card.shake, .toast { animation: none !important; }
}

/* Trek cards */
.trek-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1.1rem; }
.trek-card {
  position: relative; background: var(--pine-900); border: 1px solid var(--pine-800); border-radius: 12px;
  transition: transform 0.15s, border-color 0.15s; color: var(--paper); font-family: var(--font-body);
}
.trek-card:hover { transform: translateY(-3px); border-color: var(--moss); }
.trek-card-body {
  all: unset; box-sizing: border-box; display: flex; flex-direction: column; gap: 0.5rem;
  width: 100%; text-align: left; cursor: pointer; padding: 1.2rem;
}
.fav-btn {
  position: absolute; top: 0.7rem; right: 0.7rem; z-index: 2; width: 30px; height: 30px;
  display: flex; align-items: center; justify-content: center; border-radius: 50%;
  background: rgba(15, 27, 20, 0.55); border: 1px solid var(--pine-800); color: var(--paper-dim);
  font-size: 1rem; line-height: 1; cursor: pointer; transition: color 0.15s, border-color 0.15s, transform 0.15s;
}
.fav-btn:hover { transform: scale(1.08); color: var(--paper); }
.fav-btn.active { color: var(--rust); border-color: var(--rust); }
.card-top { display: flex; justify-content: space-between; align-items: center; padding-right: 1.6rem; }
.card-elev { font-family: var(--font-mono); font-size: 0.75rem; color: var(--paper-dim); }
.trek-card h3 { font-family: var(--font-display); font-size: 1.15rem; margin: 0.1rem 0 0; }
.card-region { font-size: 0.8rem; color: var(--moss); margin: 0; }
.card-desc { font-size: 0.85rem; color: var(--paper-dim); line-height: 1.4; margin: 0.2rem 0 0.4rem; }
.card-footer { display: flex; justify-content: space-between; align-items: center; margin-top: auto; }
.price { font-family: var(--font-mono); font-weight: 600; color: var(--ochre); }
.card-duration { font-size: 0.78rem; color: var(--paper-dim); }
.elev-bar { height: 3px; background: var(--pine-800); border-radius: 2px; overflow: hidden; }
.elev-fill { height: 100%; background: var(--moss); }

.diff-tag {
  font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
  color: var(--tag-color); border: 1px solid var(--tag-color); border-radius: 999px; padding: 0.15rem 0.55rem;
}

/* Add form */
.add-form { background: var(--pine-900); border: 1px solid var(--pine-800); border-radius: 14px; padding: 1.6rem; max-width: 640px; }
.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.9rem; margin-bottom: 0.9rem; }
.form-actions { display: flex; justify-content: flex-end; gap: 0.7rem; margin-top: 1rem; }
.field { display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.82rem; color: var(--paper-dim); }
.field input, .field select, .field textarea {
  background: var(--pine-950); border: 1px solid var(--pine-800); border-radius: 8px;
  padding: 0.6rem 0.7rem; color: var(--paper); font-family: var(--font-body); font-size: 0.92rem;
}
.field input:focus, .field select:focus, .field textarea:focus {
  outline: 2px solid var(--moss); outline-offset: 1px;
}

/* Auth */
.auth-shell { display: flex; justify-content: center; padding: 1rem 0 3rem; }
.auth-card {
  width: 100%; max-width: 380px; background: var(--pine-900); border: 1px solid var(--pine-800);
  border-radius: 14px; padding: 1.75rem; box-shadow: 0 20px 60px rgba(0,0,0,0.35);
}
.auth-tabs { display: flex; gap: 0.5rem; margin-bottom: 1.4rem; }
.auth-tab {
  flex: 1; padding: 0.55rem; background: transparent; border: 1px solid var(--pine-800);
  color: var(--paper-dim); border-radius: 8px; cursor: pointer; font-family: var(--font-body);
  font-weight: 500; font-size: 0.88rem; transition: all 0.15s;
}
.auth-tab.active { background: var(--moss); color: var(--pine-950); border-color: var(--moss); }
.auth-form { display: flex; flex-direction: column; gap: 0.9rem; }
.auth-error { color: var(--rust); font-size: 0.82rem; margin: 0; }
.auth-hint { text-align: center; margin-top: 1.1rem; font-size: 0.78rem; color: var(--paper-dim); }
.auth-card.shake { animation: shake 0.4s; }
@keyframes shake {
  10%, 90% { transform: translateX(-2px); }
  20%, 80% { transform: translateX(4px); }
  30%, 50%, 70% { transform: translateX(-8px); }
  40%, 60% { transform: translateX(8px); }
}
.req { color: var(--rust); font-style: normal; font-size: 0.72rem; margin-left: 0.4rem; }
.field input.invalid { border-color: var(--rust); }

/* Modal */
.modal-backdrop {
  position: fixed; inset: 0; background: rgba(15, 27, 20, 0.75); backdrop-filter: blur(3px);
  display: flex; align-items: center; justify-content: center; padding: 1.5rem; z-index: 10;
}
.modal-card {
  background: var(--pine-900); border: 1px solid var(--pine-800); border-radius: 16px;
  padding: 2rem; max-width: 480px; width: 100%; position: relative; max-height: 88vh; overflow-y: auto;
}
.modal-close { position: absolute; top: 1rem; right: 1rem; background: none; border: none; color: var(--paper-dim); font-size: 1rem; cursor: pointer; }
.modal-card h2 { font-family: var(--font-display); margin: 0.5rem 0 0.1rem; font-size: 1.6rem; }
.modal-region { color: var(--moss); margin: 0 0 0.8rem; font-size: 0.88rem; }
.modal-desc { color: var(--paper-dim); line-height: 1.5; font-size: 0.92rem; }
.stat-row { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.7rem; margin: 1.2rem 0; }
.stat-chip { background: var(--pine-950); border: 1px solid var(--pine-800); border-radius: 10px; padding: 0.6rem 0.8rem; display: flex; flex-direction: column; }
.stat-value { font-family: var(--font-mono); font-weight: 600; font-size: 0.95rem; }
.stat-label { font-size: 0.72rem; color: var(--paper-dim); }
.modal-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 1rem; }
.modal-footer .price span { font-size: 0.7rem; color: var(--paper-dim); font-weight: 400; }
.crew { margin-top: 1.2rem; padding-top: 1rem; border-top: 1px solid var(--pine-800); display: flex; align-items: center; justify-content: space-between; font-size: 0.8rem; color: var(--paper-dim); }
.crew-avatars { display: flex; }
.crew-avatars .avatar { margin-left: -6px; border: 2px solid var(--pine-900); }

/* Toast */
.toast {
  position: fixed; bottom: 1.5rem; left: 50%; transform: translateX(-50%);
  background: var(--moss); color: var(--pine-950); padding: 0.7rem 1.2rem; border-radius: 999px;
  font-weight: 600; font-size: 0.85rem; box-shadow: 0 10px 30px rgba(0,0,0,0.4); z-index: 20;
  animation: rise 0.25s ease-out;
}
@keyframes rise { from { opacity: 0; transform: translate(-50%, 10px); } to { opacity: 1; transform: translate(-50%, 0); } }

@media (max-width: 700px) {
  .app-header { flex-direction: column; align-items: flex-start; }
  .grid-2, .how-grid { grid-template-columns: 1fr; }
  .hero h1 { font-size: 2rem; }
}
`;
