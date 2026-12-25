import Portfolio from "./Portfolio";
import { useEffect, useState } from "react";
import "./App.css";
import Auth from "./Auth";
import Profile from "./Profile";
import { auth } from "./firebase";
import Notifications from "./Notifications";
import {
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged
} from "firebase/auth";

const categories = [
  { name: "Jobs", icon: "💼", desc: "Find your dream career", color: "blue" },
  { name: "Scholarships", icon: "🎓", desc: "Get financial support", color: "purple" },
  { name: "Internships", icon: "💻", desc: "Build your experience", color: "green" },
  { name: "Lok Sewa", icon: "🏛️", desc: "Prepare for government jobs", color: "orange" },
  { name: "Notices", icon: "📢", desc: "Latest important updates", color: "pink" },
  { name: "Free Courses", icon: "🌐", desc: "Learn new skills for free", color: "cyan" }
];

const initialJobs = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "Tech Solutions Nepal",
    location: "Kathmandu",
    type: "Full Time",
    salary: "Rs. 30,000 - 50,000",
    skills: "HTML, CSS, JavaScript, React",
    description: "Join our development team and build modern, responsive web applications.",
    eligibility: "Bachelor's degree or equivalent skills in IT.",
    deadline: "2027-03-30",
    applyLink: "https://www.google.com"
  },
  {
    id: 2,
    title: "Data Entry Operator",
    company: "Digital Services",
    location: "Pokhara",
    type: "Part Time",
    salary: "Rs. 15,000 - 20,000",
    skills: "MS Office, Typing, Basic Computer",
    description: "Help our team manage digital records and office documentation.",
    eligibility: "Basic computer knowledge.",
    deadline: "2027-04-15",
    applyLink: "https://www.google.com"
  }
];

const initialScholarships = [
  {
    id: 1,
    title: "Merit Based Scholarship",
    organization: "Education Foundation",
    level: "Bachelor",
    amount: "Full Tuition Fee",
    location: "Nepal",
    eligibility: "Students with excellent academic results.",
    description: "Financial support for deserving students pursuing higher education.",
    deadline: "2027-03-30",
    applyLink: "https://www.google.com"
  },
  {
    id: 2,
    title: "Undergraduate Scholarship",
    organization: "Student Support Program",
    level: "Undergraduate",
    amount: "Rs. 50,000",
    location: "Nepal",
    eligibility: "Students with good academic performance.",
    description: "An opportunity to support talented students in their studies.",
    deadline: "2027-04-15",
    applyLink: "https://www.google.com"
  }
];

const initialInternships = [
  {
    id: 1,
    title: "Frontend Developer Intern",
    company: "ABC Technology",
    location: "Kathmandu",
    duration: "3 Months",
    stipend: "Rs. 10,000 / Month",
    type: "On-site",
    skills: "HTML, CSS, JavaScript, React",
    eligibility: "IT and CSIT students with basic web development knowledge.",
    description: "Work with our development team and learn to build modern websites.",
    deadline: "2027-03-30",
    applyLink: "https://www.google.com"
  },
  {
    id: 2,
    title: "Graphic Design Intern",
    company: "Creative Studio",
    location: "Pokhara",
    duration: "2 Months",
    stipend: "Rs. 8,000 / Month",
    type: "Remote",
    skills: "Photoshop, Canva, Figma",
    eligibility: "Students interested in graphic design.",
    description: "Learn graphic design and work on creative projects.",
    deadline: "2027-04-15",
    applyLink: "https://www.google.com"
  }
];

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}
function getDeadlineStatus(deadline) {
  if (!deadline) return "Deadline not specified";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadlineDate = new Date(deadline + "T00:00:00");
  const daysLeft = Math.ceil(
    (deadlineDate - today) / (1000 * 60 * 60 * 24)
  );

  if (daysLeft < 0) return "Application Closed";
  if (daysLeft === 0) return "Last Day to Apply!";
  if (daysLeft <= 7) return `${daysLeft} days left!`;

  return `${daysLeft} days remaining`;
}
function App() {
  const [page, setPage] = useState("Home");
  const [adminMode, setAdminMode] = useState("Jobs");
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState(null);
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterLocation, setFilterLocation] = useState("All");
  const [sortOrder, setSortOrder] = useState("latest");

const [jobs, setJobs] = useState(() => {
  const savedJobs = readStorage("hubJobs", initialJobs);

  return savedJobs.map((item, index) => ({
    ...item,
    id: item.id || Date.now() + index
  }));
});
const [scholarships, setScholarships] = useState(() => {
  const savedScholarships = readStorage("hubScholarships", initialScholarships);

  return savedScholarships.map((item, index) => ({
    ...item,
    id: item.id || Date.now() + index
  }));
});
  const [internships, setInternships] = useState(() => readStorage("hubInternships", initialInternships));
  const [form, setForm] = useState({});
  const [savedItems, setSavedItems] = useState(
  () => readStorage("hubSavedItems", [])
);
const [recentItems, setRecentItems] = useState(
  () => readStorage("hubRecentItems", [])
);
const [applications, setApplications] = useState(
  () => readStorage("hubApplications", [])
);

  // FIREBASE AUTHENTICATION
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  // CHECK LOGIN STATUS
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, user => {
      if (user) {
        setCurrentUser({
          id: user.uid,
          name: user.displayName || user.email?.split("@")[0] || "User",
          email: user.email || "",
          photoURL: user.photoURL || ""
        });
      } else {
        setCurrentUser(null);
      }

      localStorage.removeItem("hubCurrentUser");
    });

    return () => unsubscribe();
  }, []);

  // SAVE OPPORTUNITIES
  // SAVE RECENTLY VIEWED OPPORTUNITIES
useEffect(() => {
  localStorage.setItem("hubRecentItems", JSON.stringify(recentItems));
}, [recentItems]);
  useEffect(() => {
  localStorage.setItem("hubSavedItems", JSON.stringify(savedItems));
}, [savedItems]);
useEffect(() => {
  localStorage.setItem(
    "hubApplications",
    JSON.stringify(applications)
  );
}, [applications]);
  useEffect(() => {
    localStorage.setItem("hubJobs", JSON.stringify(jobs));
  }, [jobs]);

  useEffect(() => {
    localStorage.setItem("hubScholarships", JSON.stringify(scholarships));
  }, [scholarships]);

  useEffect(() => {
    localStorage.setItem("hubInternships", JSON.stringify(internships));
  }, [internships]);

  const allItems = [
    ...jobs.map(item => ({ ...item, category: "Jobs" })),
    ...scholarships.map(item => ({ ...item, category: "Scholarships" })),
    ...internships.map(item => ({ ...item, category: "Internships" }))
  ];

  const filteredCategories = categories.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredItems = allItems.filter(item =>
    `${item.title} ${item.company || item.organization || ""} ${item.location || ""} ${item.category}`
      .toLowerCase().includes(search.toLowerCase())
  );

  const locations = [
    "All",
    ...new Set(allItems.map(item => item.location).filter(Boolean))
  ];

  const searchResults = allItems
    .filter(item => {
      const keyword = search.trim().toLowerCase();

      const searchableText = [
        item.title,
        item.company,
        item.organization,
        item.location,
        item.category,
        item.skills,
        item.description
      ].join(" ").toLowerCase();

      return (
        searchableText.includes(keyword) &&
        (filterCategory === "All" || item.category === filterCategory) &&
        (filterLocation === "All" || item.location === filterLocation)
      );
    })
    .sort((a, b) =>
      sortOrder === "latest" ? b.id - a.id : a.id - b.id
    );

  // NAVIGATION
  function goTo(name) {
    setPage(name);
    setDetail(null);
    setSearch("");
    setFilterCategory("All");
    setFilterLocation("All");
    setSortOrder("latest");
    setForm({});
    setAuthError("");
    window.scrollTo(0, 0);
  }

  function updateForm(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleAuthChange(e) {
    setAuthForm({ ...authForm, [e.target.name]: e.target.value });
    setAuthError("");
  }

  function clearAuthForm() {
    setAuthForm({
      name: "",
      email: "",
      password: "",
      confirmPassword: ""
    });
  }

  // AUTH ERROR HANDLING
  function getAuthError(error) {
    switch (error.code) {
      case "auth/email-already-in-use":
        return "This email is already registered. Please login.";
      case "auth/invalid-email":
        return "Please enter a valid email.";
      case "auth/weak-password":
        return "Password must be at least 6 characters.";
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Invalid email or password.";
      case "auth/operation-not-allowed":
        return "Enable Email/Password in Firebase Authentication.";
      case "auth/too-many-requests":
        return "Too many attempts. Please try again later.";
      case "auth/network-request-failed":
        return "Check your internet connection.";
      default:
        return error.message || "Login failed. Please try again.";
    }
  }

  // REGISTER WITH FIREBASE
  async function registerUser(e) {
    e.preventDefault();

    const name = authForm.name.trim();
    const email = authForm.email.trim().toLowerCase();

    if (!name || !email || !authForm.password) {
      setAuthError("Please fill in all required fields.");
      return;
    }

    if (authForm.password !== authForm.confirmPassword) {
      setAuthError("Passwords do not match!");
      return;
    }

    if (authForm.password.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return;
    }

    setAuthLoading(true);
    setAuthError("");

    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        authForm.password
      );

      await updateProfile(result.user, {
        displayName: name
      });

      setCurrentUser({
        id: result.user.uid,
        name,
        email: result.user.email,
        photoURL: result.user.photoURL || ""
      });

      clearAuthForm();
      goTo("Home");
      alert("Account created successfully!");
    } catch (error) {
      setAuthError(getAuthError(error));
    } finally {
      setAuthLoading(false);
    }
  }

  // LOGIN WITH FIREBASE
  async function loginUser(e) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const result = await signInWithEmailAndPassword(
        auth,
        authForm.email.trim().toLowerCase(),
        authForm.password
      );

      handleSocialLogin(result.user);
      clearAuthForm();
    } catch (error) {
      setAuthError(getAuthError(error));
    } finally {
      setAuthLoading(false);
    }
  }

  // LOGOUT
  async function logoutUser() {
    try {
      await signOut(auth);
      setCurrentUser(null);
      clearAuthForm();
      goTo("Home");
    } catch (error) {
      console.error(error);
      alert("Could not log out. Please try again.");
    }
  }

  // GOOGLE / FACEBOOK / LOGIN USER
  function handleSocialLogin(user) {
    setCurrentUser({
      id: user.uid,
      name: user.displayName || user.email?.split("@")[0] || "User",
      email: user.email || "",
      photoURL: user.photoURL || ""
    });

    clearAuthForm();
    goTo("Home");
  }

 // ADD OPPORTUNITY WITH NOTIFICATION
function addOpportunity(e) {
  e.preventDefault();

  const id = Date.now();
  const category = adminMode;
  const title = form.title?.trim();

  if (!title) {
    alert("Please enter opportunity title.");
    return;
  }

  if (adminMode === "Jobs") {
    setJobs(prev => [
      ...prev,
      { ...form, title, type: form.type || "Full Time", id }
    ]);
  } else if (adminMode === "Scholarships") {
    setScholarships(prev => [
      ...prev,
      {
        ...form,
        title,
        level: form.level || "Bachelor",
        location: form.location || "Nepal",
        id
      }
    ]);
  } else {
    setInternships(prev => [
      ...prev,
      { ...form, title, type: form.type || "On-site", id }
    ]);
  }

  const oldNotifications = readStorage("hubNotifications", []);

  const newNotification = {
    id,
    title,
    category,
    read: false,
    date: new Date().toLocaleString()
  };

  localStorage.setItem(
    "hubNotifications",
    JSON.stringify([newNotification, ...oldNotifications])
  );

  window.dispatchEvent(new Event("hub-notification-update"));

  setForm({});
  alert(`${category.slice(0, -1)} added successfully!`);
}

  // DELETE OPPORTUNITY
  function deleteOpportunity(category, id) {
    if (!window.confirm("Are you sure you want to delete this opportunity?")) return;

    if (category === "Jobs") {
      setJobs(prev => prev.filter(item => item.id !== id));
    } else if (category === "Scholarships") {
      setScholarships(prev => prev.filter(item => item.id !== id));
    } else {
      setInternships(prev => prev.filter(item => item.id !== id));
    }
  }

  function openDetails(item, category) {
  const viewedItem = { ...item, category };

  setRecentItems(prev => {
    const updatedItems = [
      viewedItem,
      ...prev.filter(
        saved =>
          !(saved.id === item.id && saved.category === category)
      )
    ];

    return updatedItems.slice(0, 10);
  });

  setDetail(viewedItem);
  window.scrollTo(0, 0);
}
// APPLY FOR OPPORTUNITY
function applyToOpportunity() {
  if (!currentUser) {
    alert("Please login first to apply.");

    setAuthMode("login");
    goTo("Login");
    return;
  }

  const alreadyApplied = applications.some(
    item =>
      item.userId === currentUser.id &&
      item.opportunityId === detail.id &&
      item.category === detail.category
  );

  if (alreadyApplied) {
    alert("You have already applied for this opportunity.");
    return;
  }

  const newApplication = {
    id: Date.now(),
    userId: currentUser.id,
    opportunityId: detail.id,
    title: detail.title,
    category: detail.category,
    company: detail.company || detail.organization || "Not specified",
    location: detail.location || "Nepal",
    appliedAt: new Date().toLocaleString(),
    status: "Pending"
  };

  setApplications(prev => [newApplication, ...prev]);

  alert("Application recorded successfully!");

  window.open(
    detail.applyLink || "https://www.google.com",
    "_blank",
    "noopener,noreferrer"
  );
}

  // CORRECTED VISIBLE ITEMS
  const visibleItems =
    page === "Jobs"
      ? jobs.map(item => ({ ...item, category: "Jobs" }))
      : page === "Scholarships"
        ? scholarships.map(item => ({ ...item, category: "Scholarships" }))
        : internships.map(item => ({ ...item, category: "Internships" }));

  // NAVBAR PROFILE PHOTO
  const navPhoto = currentUser
    ? localStorage.getItem(`profile_photo_${currentUser.id}`) ||
      currentUser.photoURL ||
      ""
    : "";

  // OPPORTUNITY CARD
  function toggleSaved(item) {
  const itemKey = `${item.category}-${item.id}`;

  setSavedItems(prev => {
    const alreadySaved = prev.some(
      saved => `${saved.category}-${saved.id}` === itemKey
    );

    if (alreadySaved) {
      return prev.filter(
        saved => `${saved.category}-${saved.id}` !== itemKey
      );
    }

    return [...prev, item];
  });
}
  function OpportunityCard({ item }) {
    return (
      <article className="opportunity-card">
       <div className="card-top">
  <span className={`category-label ${item.category.toLowerCase()}`}>
    {item.category}
  </span>

  <button
    className="save-button"
    onClick={() => toggleSaved(item)}
  >{savedItems.some(
  saved => saved.id === item.id && saved.category === item.category
) ? "❤️" : "🤍"}
  </button>

  <span className="card-arrow">↗</span>
</div>

        <h3>{item.title}</h3>

        <p className="company-name">
          {item.company || item.organization || "Opportunity Provider"}
        </p>

        <div className="card-info">
          <span>📍 {item.location || "Nepal"}</span>

          {item.category === "Jobs" && <span>💼 {item.type}</span>}
          {item.category === "Scholarships" && <span>🎓 {item.level}</span>}
          {item.category === "Internships" && <span>⏳ {item.duration}</span>}
        </div>

        <div className="card-bottom">
          <div>
            <small>
              {item.category === "Scholarships"
                ? "SCHOLARSHIP"
                : item.category === "Internships"
                  ? "STIPEND"
                  : "SALARY"}
            </small>

            <strong>
              {item.amount || item.stipend || item.salary || "Negotiable"}
            </strong>
          </div>

          <button
            className="view-btn"
            onClick={() => openDetails(item, item.category)}
          >
            View Details →
          </button>
        </div>
      </article>
    );
  }

  return (
    <div className="app">
      <nav className="navbar">
        <button className="brand" onClick={() => goTo("Home")}>
          <span className="brand-icon">🇳🇵</span>
          <span>
            Nepal <b>Opportunity Hub</b>
          </span>
        </button>

        <div className="nav-links">
          <Notifications onNavigate={goTo} />
          <button onClick={() => goTo("Home")}>Home</button>
          <button onClick={() => goTo("Jobs")}>Jobs</button>
          <button onClick={() => goTo("Scholarships")}>Scholarships</button>
          <button onClick={() => goTo("Internships")}>Internships</button>
          <button onClick={() => goTo("Saved")}>❤️ Saved</button>
          <button onClick={() => goTo("My Applications")}>
  📄 My Applications
</button>
          <button onClick={() => goTo("Recently Viewed")}>
  🕒 Recently Viewed
</button>
<button onClick={() => goTo("Portfolio")}>
  👨‍💻 Admin Portfolio
</button>

          <button className="admin-nav" onClick={() => goTo("Admin")}>
            ⚙ Admin
          </button>

          {currentUser ? (
            <>
            <button
  className="auth-nav"
  onClick={() => goTo("Portfolio")}
>
  👨‍💻 Admin Portfolio
</button>
              <button
                className="nav-user nav-profile-button"
                onClick={() => goTo("Profile")}
              >
                {navPhoto ? (
                  <img
                    src={navPhoto}
                    alt="Profile"
                    className="nav-profile-image"
                  />
                ) : (
                  <span className="nav-profile-initial">
                    {(currentUser.name || "U").charAt(0).toUpperCase()}
                  </span>
                )}

                <span>{currentUser.name}</span>
                <span className="nav-profile-arrow">⌄</span>
              </button>

              <button
                className="auth-nav logout-nav"
                onClick={logoutUser}
              >
                Logout
              </button>
            </>
          ) : (
            <button
              className="auth-nav"
              onClick={() => {
                setAuthMode("login");
                clearAuthForm();
                goTo("Login");
              }}
            >
              Login / Register
            </button>
          )}
        </div>
      </nav>

      {detail ? (
        <main className="detail-page">
          <button className="back-btn" onClick={() => setDetail(null)}>
            ← Back to {detail.category}
          </button>

          <div className="detail-layout">
            <div className="detail-main">
              <span className={`category-label ${detail.category.toLowerCase()}`}>
                {detail.category}
              </span>

              <h1>{detail.title}</h1>

              <p className="detail-company">
                {detail.company || detail.organization || "Nepal Opportunity Hub"}
              </p>

              <div className="detail-meta">
                <span>📍 {detail.location || "Nepal"}</span>
                {detail.type && <span>💼 {detail.type}</span>}
                {detail.level && <span>🎓 {detail.level}</span>}
                {detail.duration && <span>⏳ {detail.duration}</span>}
              </div>

              <hr />

              <h2>About This Opportunity</h2>
              <p>
                {detail.description || "Details will be provided by the organization."}
              </p>

              <h2>Eligibility</h2>
              <p>
                {detail.eligibility || "Please check with the organization."}
              </p>

              <h2>Required Skills</h2>
              <p>{detail.skills || "Not specified"}</p>

              {detail.deadline && (
  <>
    <h2>Application Deadline</h2>
    <p>📅 {detail.deadline}</p>
    <p className="deadline-status">
      ⏰ {getDeadlineStatus(detail.deadline)}
    </p>
  </>
)}
            </div>

            <aside className="apply-panel">
              <small>OPPORTUNITY DETAILS</small>

              <h2>
                {detail.amount || detail.stipend || detail.salary || "Negotiable"}
              </h2>

              <p>
                {detail.category === "Scholarships"
                  ? "Scholarship Amount"
                  : detail.category === "Internships"
                    ? "Monthly Stipend"
                    : "Expected Salary"}
              </p>

              {detail.duration && <p>⏳ Duration: {detail.duration}</p>}

              <button
  className="apply-btn"
  onClick={applyToOpportunity}
>
  Apply Now →
</button>
              <button
  className="share-btn"
  onClick={async () => {
    const shareData = {
      title: detail.title,
      text: `Check out this opportunity: ${detail.title}`,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log("Sharing cancelled");
      }
    } else {
      await navigator.clipboard.writeText(
        `${shareData.text} - ${shareData.url}`
      );
      alert("Opportunity link copied!");
    }
  }}
>
  🔗 Share Opportunity
</button>

              <p className="safe-note">
                Please verify the opportunity before applying.
              </p>
            </aside>
          </div>
        </main>
        ) : page === "Portfolio" ? (
  <Portfolio />

      ) : page === "Profile" ? (
        <Profile
          onUpdate={handleSocialLogin}
          onLogout={logoutUser}
        />

      ) : page === "Login" ? (
        <main className="auth-page">
          <div className="auth-shell">
            <section className="auth-visual">
              <div className="auth-logo">
                🇳🇵 Nepal Opportunity Hub
              </div>

              <div className="auth-visual-content">
                <span className="auth-tag">
                  YOUR FUTURE STARTS HERE
                </span>

                <h1>Unlock Your Next Big Opportunity.</h1>

                <p>
                  Join our community and discover jobs, scholarships,
                  internships and opportunities across Nepal.
                </p>

                <div className="auth-benefits">
                  <span>✓ Discover career opportunities</span>
                  <span>✓ Find scholarships</span>
                  <span>✓ Build your future</span>
                </div>

                <div className="auth-decoration">🚀</div>
              </div>
            </section>

            <section className="auth-form-panel">
              <div className="auth-form-heading">
                <span className="eyebrow">
                  WELCOME TO OPPORTUNITY HUB
                </span>

                <h2>
                  {authMode === "login" ? "Welcome Back!" : "Create Account"}
                </h2>

                <p>
                  {authMode === "login"
                    ? "Login to continue exploring opportunities."
                    : "Create your free account to get started."}
                </p>
              </div>

              <form
                className="auth-form"
                onSubmit={authMode === "login" ? loginUser : registerUser}
              >
                {authMode === "register" && (
                  <label>
                    Full Name
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter your full name"
                      value={authForm.name}
                      onChange={handleAuthChange}
                      required
                    />
                  </label>
                )}

                <label>
                  Email Address
                  <input
                    type="email"
                    name="email"
                    placeholder="example@email.com"
                    value={authForm.email}
                    onChange={handleAuthChange}
                    required
                  />
                </label>

                <label>
                  Password
                  <input
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    value={authForm.password}
                    onChange={handleAuthChange}
                    minLength="6"
                    required
                  />
                </label>

                {authMode === "register" && (
                  <label>
                    Confirm Password
                    <input
                      type="password"
                      name="confirmPassword"
                      placeholder="Confirm your password"
                      value={authForm.confirmPassword}
                      onChange={handleAuthChange}
                      required
                    />
                  </label>
                )}

                {authError && (
                  <p className="auth-error" style={{ color: "red" }}>
                    {authError}
                  </p>
                )}

                <button
                  className="auth-submit"
                  type="submit"
                  disabled={authLoading}
                >
                  {authLoading
                    ? "Please wait..."
                    : authMode === "login"
                      ? "Login to Account →"
                      : "Create My Account →"}
                </button>
              </form>

              <div className="social-auth-section">
                <div className="social-divider">
                  <span>OR CONTINUE WITH</span>
                </div>

                <Auth onLogin={handleSocialLogin} />
              </div>

              <div className="auth-switch">
                {authMode === "login"
                  ? "Don't have an account?"
                  : "Already have an account?"}

                <button
                  disabled={authLoading}
                  onClick={() => {
                    setAuthMode(authMode === "login" ? "register" : "login");
                    clearAuthForm();
                    setAuthError("");
                  }}
                >
                  {authMode === "login" ? "Create Account" : "Login"}
                </button>
              </div>

              <button
                className="auth-back"
                onClick={() => goTo("Home")}
              >
                ← Back to Home
              </button>
            </section>
          </div>
        </main>

      ) : page === "Home" ? (
        <>
          <header className="hero">
            <div className="hero-content">
              <span className="hero-badge">
                ✨ NEPAL'S OPPORTUNITY PLATFORM
              </span>

              <h1>
                Discover Your Next
                <span>Big Opportunity.</span>
              </h1>

              <p>
                Find jobs, scholarships, internships and career opportunities
                across Nepal — all in one place.
              </p>

              <div className="hero-search">
                <span>🔍</span>

                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter") {
                      setPage("Search");
                      window.scrollTo(0, 0);
                    }
                  }}
                  placeholder="Search jobs, scholarships, internships..."
                />

                <button
                  onClick={() => {
                    setPage("Search");
                    setDetail(null);
                    window.scrollTo(0, 0);
                  }}
                >
                  Search
                </button>
              </div>

              <div className="hero-note">
                <span>✓ Easy to explore</span>
                <span>✓ Opportunities in Nepal</span>
                <span>✓ One platform</span>
              </div>
            </div>

            <div className="hero-art">
              <div className="art-circle">
                <span>🚀</span>
              </div>

              <div className="floating-card floating-one">
                <span>💼</span>
                <div>
                  <b>Find a Job</b>
                  <small>Start your career</small>
                </div>
              </div>

              <div className="floating-card floating-two">
                <span>🎓</span>
                <div>
                  <b>Get Scholarship</b>
                  <small>Invest in your future</small>
                </div>
              </div>

              <div className="floating-card floating-three">
                <span>💻</span>
                <div>
                  <b>Build Skills</b>
                  <small>Grow with experience</small>
                </div>
              </div>
            </div>
          </header>

          <main className="home-content">
            <section className="stats">
              <div>
                <strong>{jobs.length}+</strong>
                <span>Job Listings</span>
              </div>

              <div>
                <strong>{scholarships.length}+</strong>
                <span>Scholarships</span>
              </div>

              <div>
                <strong>{internships.length}+</strong>
                <span>Internships</span>
              </div>

              <div>
                <strong>6</strong>
                <span>Categories</span>
              </div>
            </section>

            <section className="section">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">EXPLORE CATEGORIES</span>
                  <h2>Find Your Opportunity</h2>
                  <p>Choose the right path for your future.</p>
                </div>
              </div>

              <div className="category-grid">
                {filteredCategories.map(item => (
                  <button
                    className="category-card"
                    key={item.name}
                    onClick={() => goTo(item.name)}
                  >
                    <span className={`category-icon ${item.color}`}>
                      {item.icon}
                    </span>

                    <h3>{item.name}</h3>
                    <p>{item.desc}</p>

                    <span className="category-link">
                      Explore Now ↗
                    </span>
                  </button>
                ))}
              </div>

              {filteredCategories.length === 0 && (
                <p className="empty-message">No category found.</p>
              )}
            </section>

            <section className="section latest-section">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">LATEST UPDATES</span>
                  <h2>Latest Opportunities</h2>
                  <p>Explore recently added opportunities.</p>
                </div>
              </div>

              <div className="opportunity-grid">
                {(search ? filteredItems : allItems)
                  .slice(0, 6)
                  .map((item, index) => (
                    <OpportunityCard
                      key={`${item.category}-${item.id}-${index}`}
                      item={item}
                    />
                  ))}
              </div>

              {allItems.length === 0 && (
                <p className="empty-message">
                  No opportunities available yet.
                </p>
              )}

              {search && filteredItems.length === 0 && (
                <p className="empty-message">
                  No matching opportunities found.
                </p>
              )}
            </section>

            <section className="cta-section">
              <div>
                <span className="eyebrow">YOUR FUTURE STARTS HERE</span>
                <h2>One Platform. Endless Opportunities.</h2>
                <p>
                  Explore opportunities and take your next step today.
                </p>
              </div>

              <button onClick={() => goTo("Jobs")}>
                Explore Opportunities →
              </button>
            </section>
          </main>
        </>

      ) : page === "Search" ? (
        <main className="listing-page">
          <div className="listing-hero">
            <span className="eyebrow">SMART OPPORTUNITY SEARCH</span>
            <h1>Find Your Perfect Opportunity</h1>
            <p>Search jobs, scholarships and internships across Nepal.</p>

            <div className="listing-search">
              🔍
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search title, company, skills or location..."
              />
            </div>
          </div>

          <div className="filter-panel">
            <div>
              <label>Category</label>
              <select
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                <option value="Jobs">Jobs</option>
                <option value="Scholarships">Scholarships</option>
                <option value="Internships">Internships</option>
              </select>
            </div>

            <div>
              <label>Location</label>
              <select
                value={filterLocation}
                onChange={e => setFilterLocation(e.target.value)}
              >
                {locations.map(location => (
                  <option key={location} value={location}>
                    {location === "All" ? "All Locations" : location}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Sort By</label>
              <select
                value={sortOrder}
                onChange={e => setSortOrder(e.target.value)}
              >
                <option value="latest">Latest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            <button
              onClick={() => {
                setSearch("");
                setFilterCategory("All");
                setFilterLocation("All");
                setSortOrder("latest");
              }}
            >
              Reset Filters
            </button>
          </div>

          <div className="listing-heading">
            <div>
              <h2>Search Results</h2>
              <p>{searchResults.length} opportunities found</p>
            </div>

            <button className="back-btn" onClick={() => goTo("Home")}>
              ← Home
            </button>
          </div>

          <div className="opportunity-grid">
            {searchResults.map(item => (
              <OpportunityCard
                key={`${item.category}-${item.id}`}
                item={item}
              />
            ))}
          </div>

          {searchResults.length === 0 && (
            <p className="empty-message">
              No matching opportunities found. Try different keywords or filters.
            </p>
          )}
        </main>
        ) : page === "Saved" ? (
  <main className="listing-page">
    <div className="listing-hero">
      <span className="eyebrow">YOUR COLLECTION</span>
      <h1>Saved Opportunities ❤️</h1>
      <p>All your saved jobs, scholarships and internships.</p>
    </div>

    <div className="opportunity-grid">
      {savedItems.map(item => (
        <OpportunityCard
          key={`${item.category}-${item.id}`}
          item={item}
        />
      ))}
    </div>

    {savedItems.length === 0 && (
      <p className="empty-message">
        No saved opportunities yet. Click 🤍 to save an opportunity.
      </p>
    )}
  </main>
  ) : page === "Recently Viewed" ? (
  <main className="listing-page">
    <div className="listing-hero">
      <span className="eyebrow">YOUR RECENT ACTIVITY</span>
      <h1>Recently Viewed 🕒</h1>
      <p>Opportunities you have viewed recently.</p>
    </div>

    <div className="opportunity-grid">
      {recentItems.map(item => (
        <OpportunityCard
          key={`${item.category}-${item.id}`}
          item={item}
        />
      ))}
    </div>

    {recentItems.length === 0 && (
      <p className="empty-message">
        You have not viewed any opportunities yet.
      </p>
    )}

    {recentItems.length > 0 && (
      <button
        className="back-btn"
        onClick={() => {
          setRecentItems([]);
          localStorage.removeItem("hubRecentItems");
        }}
      >
        Clear Recently Viewed
      </button>
    )}
  </main>
  ) : page === "My Applications" ? (
  <main className="listing-page">
    <div className="listing-hero">
      <span className="eyebrow">YOUR APPLICATIONS</span>
      <h1>My Applications 📄</h1>
      <p>Track all the opportunities you have applied for.</p>
    </div>

    {!currentUser ? (
      <p className="empty-message">
        Please login to view your applications.
      </p>
    ) : (
      <div className="opportunity-grid">
        {applications
          .filter(item => item.userId === currentUser.id)
          .map(item => (
            <article className="opportunity-card" key={item.id}>
              <div className="card-top">
                <span className={`category-label ${item.category.toLowerCase()}`}>
                  {item.category}
                </span>
                <span>📄</span>
              </div>

              <h3>{item.title}</h3>

              <p className="company-name">{item.company}</p>

              <div className="card-info">
                <span>📍 {item.location}</span>
              </div>

              <p>
                <strong>Applied:</strong> {item.appliedAt}
              </p>

              <p>
                <strong>Status:</strong> {item.status}
              </p>
            </article>
          ))}
      </div>
    )}

    {currentUser &&
      applications.filter(item => item.userId === currentUser.id).length === 0 && (
        <p className="empty-message">
          You have not applied for any opportunities yet.
        </p>
      )}
  </main>

      ) :["Jobs", "Scholarships", "Internships"].includes(page) ? (
        <main className="listing-page">
          <div className="listing-hero">
            <span className="eyebrow">EXPLORE OPPORTUNITIES</span>

            <h1>
              {page === "Jobs"
                ? "Find Your Dream Job"
                : page === "Scholarships"
                  ? "Discover Scholarships"
                  : "Explore Internships"}
            </h1>

            <p>
              {page === "Jobs"
                ? "Find career opportunities and take the next step."
                : page === "Scholarships"
                  ? "Find financial support for your education."
                  : "Gain experience and build your professional skills."}
            </p>

            <div className="listing-search">
              🔍
              <input
                placeholder={`Search ${page.toLowerCase()}...`}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="listing-heading">
            <div>
              <h2>Available {page}</h2>

              <p>
                {visibleItems.filter(item =>
                  `${item.title} ${item.company || item.organization || ""} ${item.location || ""}`
                    .toLowerCase()
                    .includes(search.toLowerCase())
                ).length} opportunities found
              </p>
            </div>

            <button className="back-btn" onClick={() => goTo("Home")}>
              ← Home
            </button>
          </div>

          <div className="opportunity-grid">
            {visibleItems
              .filter(item =>
                `${item.title} ${item.company || item.organization || ""} ${item.location || ""}`
                  .toLowerCase()
                  .includes(search.toLowerCase())
              )
              .map(item => (
                <OpportunityCard key={item.id} item={item} />
              ))}
          </div>

          {visibleItems.filter(item =>
            `${item.title} ${item.company || item.organization || ""} ${item.location || ""}`
              .toLowerCase()
              .includes(search.toLowerCase())
          ).length === 0 && (
            <p className="empty-message">
              No opportunities found. Please check again later.
            </p>
          )}
        </main>

      ) : page === "Admin" ? (
        <main className="admin-page">
          <div className="admin-heading">
            <span className="eyebrow">MANAGEMENT CENTER</span>
            <h1>Admin Dashboard</h1>
            <p>Manage your opportunities from one place.</p>
          </div>

          <div className="admin-stats">
            <div>
              <span>💼</span>
              <strong>{jobs.length}</strong>
              <small>Total Jobs</small>
            </div>

            <div>
              <span>🎓</span>
              <strong>{scholarships.length}</strong>
              <small>Scholarships</small>
            </div>

            <div>
              <span>💻</span>
              <strong>{internships.length}</strong>
              <small>Internships</small>
            </div>
          </div>

          <div className="admin-layout">
            <aside className="admin-sidebar">
              <h3>Manage Content</h3>

              {["Jobs", "Scholarships", "Internships"].map(item => (
                <button
                  key={item}
                  className={adminMode === item ? "admin-active" : ""}
                  onClick={() => {
                    setAdminMode(item);
                    setForm({});
                  }}
                >
                  {item === "Jobs"
                    ? "💼"
                    : item === "Scholarships"
                      ? "🎓"
                      : "💻"} {item}
                </button>
              ))}
            </aside>

            <div className="admin-main">
              <div className="admin-form-heading">
                <div>
                  <h2>Add New {adminMode.slice(0, -1)}</h2>
                  <p>Fill in the information below.</p>
                </div>

                <span>✚ New Entry</span>
              </div>

              <form className="professional-form" onSubmit={addOpportunity}>
                <label>
                  Opportunity Title *
                  <input
                    name="title"
                    value={form.title || ""}
                    onChange={updateForm}
                    placeholder="Enter title"
                    required
                  />
                </label>

                {adminMode === "Jobs" && (
                  <>
                    <label>
                      Company Name
                      <input
                        name="company"
                        value={form.company || ""}
                        onChange={updateForm}
                        placeholder="Company name"
                        required
                      />
                    </label>

                    <label>
                      Location
                      <input
                        name="location"
                        value={form.location || ""}
                        onChange={updateForm}
                        placeholder="Kathmandu, Nepal"
                        required
                      />
                    </label>

                    <label>
                      Job Type
                      <select
                        name="type"
                        value={form.type || "Full Time"}
                        onChange={updateForm}
                      >
                        <option>Full Time</option>
                        <option>Part Time</option>
                        <option>Remote</option>
                        <option>Contract</option>
                      </select>
                    </label>

                    <label>
                      Salary
                      <input
                        name="salary"
                        value={form.salary || ""}
                        onChange={updateForm}
                        placeholder="Rs. 30,000 - 50,000"
                      />
                    </label>
                  </>
                )}

                {adminMode === "Scholarships" && (
                  <>
                    <label>
                      Organization Name
                      <input
                        name="organization"
                        value={form.organization || ""}
                        onChange={updateForm}
                        placeholder="Organization name"
                        required
                      />
                    </label>

                    <label>
                      Education Level
                      <select
                        name="level"
                        value={form.level || "Bachelor"}
                        onChange={updateForm}
                      >
                        <option>School Level</option>
                        <option>+2</option>
                        <option>Bachelor</option>
                        <option>Master</option>
                        <option>PhD</option>
                      </select>
                    </label>

                    <label>
                      Scholarship Amount
                      <input
                        name="amount"
                        value={form.amount || ""}
                        onChange={updateForm}
                        placeholder="Full Tuition Fee / Rs. 50,000"
                        required
                      />
                    </label>

                    <label>
                      Location
                      <input
                        name="location"
                        value={form.location ?? "Nepal"}
                        onChange={updateForm}
                        placeholder="Nepal"
                      />
                    </label>
                  </>
                )}

                {adminMode === "Internships" && (
                  <>
                    <label>
                      Company Name
                      <input
                        name="company"
                        value={form.company || ""}
                        onChange={updateForm}
                        placeholder="Company name"
                        required
                      />
                    </label>

                    <label>
                      Location
                      <input
                        name="location"
                        value={form.location || ""}
                        onChange={updateForm}
                        placeholder="Kathmandu, Nepal"
                        required
                      />
                    </label>

                    <label>
                      Duration
                      <input
                        name="duration"
                        value={form.duration || ""}
                        onChange={updateForm}
                        placeholder="3 Months"
                        required
                      />
                    </label>

                    <label>
                      Stipend
                      <input
                        name="stipend"
                        value={form.stipend || ""}
                        onChange={updateForm}
                        placeholder="Rs. 10,000 / Month"
                      />
                    </label>

                    <label>
                      Work Mode
                      <select
                        name="type"
                        value={form.type || "On-site"}
                        onChange={updateForm}
                      >
                        <option>On-site</option>
                        <option>Remote</option>
                        <option>Hybrid</option>
                      </select>
                    </label>
                  </>
                )}

                <label>
                  Required Skills
                  <input
                    name="skills"
                    value={form.skills || ""}
                    onChange={updateForm}
                    placeholder="Enter required skills"
                  />
                </label>

                <label>
                  Eligibility
                  <textarea
                    name="eligibility"
                    value={form.eligibility || ""}
                    onChange={updateForm}
                    placeholder="Who can apply?"
                    rows="3"
                  />
                </label>

                <label>
                  Description
                  <textarea
                    name="description"
                    value={form.description || ""}
                    onChange={updateForm}
                    placeholder="Write full details..."
                    rows="4"
                    required
                  />
                </label>

                <label>
                  Application Deadline
                  <input
                    type="date"
                    name="deadline"
                    value={form.deadline || ""}
                    onChange={updateForm}
                  />
                </label>

                <label>
                  Application Link
                  <input
                    type="url"
                    name="applyLink"
                    value={form.applyLink || ""}
                    onChange={updateForm}
                    placeholder="https://example.com/apply"
                  />
                </label>

                <button type="submit" className="submit-btn">
                  + Publish {adminMode.slice(0, -1)}
                </button>
              </form>
            </div>
          </div>

          <section className="manage-section">
            <h2>Manage Existing Opportunities</h2>
            <p>Remove an opportunity when it is no longer available.</p>

            {allItems.map((item, index) => (
              <div
                className="manage-row"
                key={`${item.category}-${item.id}-${index}`}
              >
                <div>
                  <b>{item.title}</b>
                  <small>
                    {item.category} · {item.location || "Nepal"}
                  </small>
                </div>

                <button
                  onClick={() => deleteOpportunity(item.category, item.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </section>
        </main>

      ) : (
        <main className="listing-page">
          <div className="listing-hero">
            <span className="eyebrow">MORE OPPORTUNITIES</span>
            <h1>{page}</h1>
            <p>Explore the latest {page.toLowerCase()} updates.</p>
          </div>

          <div className="empty-message">
            New {page} opportunities will be published here soon.
          </div>
        </main>
      )}

      <footer className="footer">
        <div className="footer-main">
          <div>
            <h2>🇳🇵 Nepal Opportunity Hub</h2>
            <p>Connecting people with opportunities in Nepal.</p>
          </div>

          <div className="footer-links">
            <button onClick={() => goTo("Home")}>Home</button>
            <button onClick={() => goTo("Jobs")}>Jobs</button>
            <button onClick={() => goTo("Scholarships")}>Scholarships</button>
            <button onClick={() => goTo("Internships")}>Internships</button>
          </div>
        </div>

        <div className="footer-bottom">
          © 2026 Nepal Opportunity Hub. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default App;