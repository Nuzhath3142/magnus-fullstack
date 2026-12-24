import { useEffect, useState } from "react";
import { api } from "./api";
import "./App.css";

const CITY_MAP = {
  India: ["Hyderabad", "Bangalore", "Pune", "Mumbai", "Chennai"],
  USA: ["New York", "San Francisco", "Austin", "Chicago"],
  UK: ["London", "Manchester", "Birmingham"],
};

const ALL_SKILLS = ["AWS", "DevOps", "Full Stack Developer", "QA-Automation", "WebServices"];

const SUBMENUS = {
  Testing: ["Selenium", "Manual Testing", "DB Testing", "Unit Testing"],
  JAVA: ["Adv Java", "Core Java", "Spring", "Hibernate"],
  ".Net": ["C#", "ASP.NET", "ADO.NET", "MVC"],
  Database: ["SQL", "MySQL", "Oracle", "PostgreSQL"],
};

const TAGS = [
  "ActionScript", "AppleScript", "Asp", "BASIC", "C", "C++", "Clojure",
  "COBOL", "Java", "JavaScript", "PHP", "Python", "Ruby", "Scala",
];

const EMPTY_EMP = {
  first_name: "",
  last_name: "",
  email: "",
  mobile: "",
  dob: "",
  gender: "Male",
  address: "",
  country: "",
  city: "",
  skills: [],
};

export default function App() {
  const [user, setUser] = useState(() => localStorage.getItem("magnus_user"));
  const [section, setSection] = useState("home");

  // Login state
  const [loginEmail, setLoginEmail] = useState("training@jalaacademy.com");
  const [loginPass, setLoginPass] = useState("jobprogram");
  const [loginErr, setLoginErr] = useState("");

  // Employee CRUD state
  const [employees, setEmployees] = useState({ items: [], page: 1, total_pages: 1, total: 0 });
  const [searchName, setSearchName] = useState("");
  const [searchMobile, setSearchMobile] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EMP);
  const [otherCity, setOtherCity] = useState(false);
  const [formErr, setFormErr] = useState("");

  // More modules state
  const [tab, setTab] = useState(1);
  const [activeMenu, setActiveMenu] = useState("Testing");
  const [menuMsg, setMenuMsg] = useState("None");
  const [autoQuery, setAutoQuery] = useState("");
  const [autoVal, setAutoVal] = useState("None");
  const [openAcc, setOpenAcc] = useState(1);
  const [imgPreview, setImgPreview] = useState(null);
  const [sliderVal, setSliderVal] = useState(50);
  const [popupMsg, setPopupMsg] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const loadEmployees = async (page = 1) => {
    try {
      const data = await api.listEmployees({ name: searchName, mobile: searchMobile, page });
      setEmployees(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user && section === "employee-search") loadEmployees(1);
  }, [user, section, searchName, searchMobile]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginErr("");
    try {
      const res = await api.login(loginEmail, loginPass);
      localStorage.setItem("magnus_user", res.email);
      setUser(res.email);
    } catch (err) {
      setLoginErr(err.message);
    }
  };

  const logout = () => {
    localStorage.removeItem("magnus_user");
    setUser(null);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_EMP);
    setOtherCity(false);
    setFormErr("");
    setSection("employee-create");
  };

  const openEdit = (emp) => {
    setEditingId(emp.id);
    setForm({ ...emp, dob: emp.dob || "", skills: emp.skills || [] });
    const known = (CITY_MAP[emp.country] || []).includes(emp.city);
    setOtherCity(Boolean(emp.city && !known));
    setFormErr("");
    setSection("employee-create");
  };

  const toggleSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const handleSaveEmployee = async (e) => {
    e.preventDefault();
    setFormErr("");
    const payload = { ...form, dob: form.dob || null };
    try {
      if (editingId) {
        await api.updateEmployee(editingId, payload);
      } else {
        await api.createEmployee(payload);
      }
      setSection("employee-search");
    } catch (err) {
      setFormErr(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this employee?")) return;
    await api.deleteEmployee(id);
    loadEmployees(employees.page);
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return setImgPreview(null);
    const reader = new FileReader();
    reader.onload = (ev) => setImgPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const navItem = (id, label, onClick = () => setSection(id)) => (
    <button
      key={id}
      className={`menu-item ${section === id ? "active" : ""}`}
      onClick={onClick}
    >
      {label}
    </button>
  );

  if (!user) {
    return (
      <div className="login-wrapper">
        <div className="login-card">
          <h2>Magnus</h2>
          <p className="login-subtitle">Sign in to continue to your workspace</p>
          <form onSubmit={handleLogin} className="form-group" style={{ gap: 14 }}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                required
              />
            </div>
            <button className="btn" type="submit" style={{ marginTop: 4 }}>
              Sign In
            </button>
          </form>
          {loginErr && <p className="error-text">{loginErr}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="topbar">
        <div className="topbar-brand">MAGNUS</div>
        <div className="topbar-right">
          <span>{user}</span>
          <button className="btn btn-outline btn-sm" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <div className="app-body">
        {/* Left Sidebar Menu */}
        <aside className="sidebar">
          {navItem("home", "Home")}

          <div className="menu-group-label">Employee</div>
          {navItem("employee-create", "Create Employee", openCreate)}
          {navItem("employee-search", "Search Employees")}

          <div className="menu-group-label">More</div>
          {navItem("tabs", "Multiple Tabs")}
          {navItem("menu", "Menu")}
          {navItem("autocomplete", "Autocomplete")}
          {navItem("collapsible", "Collapsible Content")}
          {navItem("images", "Images")}
          {navItem("slider", "Slider")}
          {navItem("tooltips", "Tooltips")}
          {navItem("popups", "Popups")}
          {navItem("iframe", "iFrames")}
        </aside>

        {/* Main Content Area */}
        <main className="main-content">
          {section === "home" && (
            <div className="card">
              <h3>Welcome to Magnus</h3>
              <p style={{ color: "#333333", marginBottom: 16 }}>
                Use the menu bar on the left to manage employee records and test interactive UI components.
              </p>
              <div className="btn-row">
                <button className="btn" onClick={openCreate}>Create Employee</button>
                <button className="btn btn-outline" onClick={() => setSection("employee-search")}>
                  View Employees
                </button>
              </div>
            </div>
          )}

          {section === "employee-create" && (
            <div className="card">
              <h3>{editingId ? "Edit Employee" : "Create Employee"}</h3>
              <form onSubmit={handleSaveEmployee} className="form-grid">
                <div className="form-group">
                  <label>First Name *</label>
                  <input
                    required
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input
                    required
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Mobile (10 digits) *</label>
                  <input
                    pattern="[0-9]{10}"
                    required
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <div className="inline-options">
                    {["Male", "Female"].map((g) => (
                      <label key={g}>
                        <input
                          type="radio"
                          checked={form.gender === g}
                          onChange={() => setForm({ ...form, gender: g })}
                        />{" "}
                        {g}
                      </label>
                    ))}
                  </div>
                </div>
                <div className="form-group full">
                  <label>Address</label>
                  <textarea
                    rows="2"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <select
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value, city: "" })}
                  >
                    <option value="">--Select Country--</option>
                    {Object.keys(CITY_MAP).map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>City</label>
                  {!otherCity ? (
                    <select
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                    >
                      <option value="">--Select City--</option>
                      {(CITY_MAP[form.country] || []).map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      placeholder="Enter other city"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                    />
                  )}
                  <label style={{ fontWeight: 400, marginTop: 4, display: "flex", alignItems: "center", gap: 6 }}>
                    <input
                      type="checkbox"
                      checked={otherCity}
                      onChange={(e) => {
                        setOtherCity(e.target.checked);
                        setForm({ ...form, city: "" });
                      }}
                    />
                    Other City
                  </label>
                </div>
                <div className="form-group full">
                  <label>Skills</label>
                  <div className="inline-options">
                    {ALL_SKILLS.map((s) => (
                      <label key={s}>
                        <input
                          type="checkbox"
                          checked={form.skills.includes(s)}
                          onChange={() => toggleSkill(s)}
                        />
                        {s}
                      </label>
                    ))}
                  </div>
                </div>
                {formErr && (
                  <div className="form-group full">
                    <p className="error-text">{formErr}</p>
                  </div>
                )}
                <div className="form-group full">
                  <div className="btn-row" style={{ marginTop: 6 }}>
                    <button className="btn" type="submit">Save</button>
                    <button
                      className="btn btn-outline"
                      type="button"
                      onClick={() => setSection("employee-search")}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {section === "employee-search" && (
            <div className="card">
              <h3>Search Employees ({employees.total})</h3>
              <div className="toolbar">
                <input
                  type="text"
                  placeholder="Search by Name"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Search by Mobile"
                  value={searchMobile}
                  onChange={(e) => setSearchMobile(e.target.value)}
                />
                <button
                  className="btn btn-outline"
                  onClick={() => { setSearchName(""); setSearchMobile(""); }}
                >
                  Clear
                </button>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Mobile</th>
                    <th>Email</th>
                    <th>Gender</th>
                    <th>Country</th>
                    <th>City</th>
                    <th>Skills</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.items.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ textAlign: "center", color: "#666666" }}>
                        No records found
                      </td>
                    </tr>
                  ) : (
                    employees.items.map((e) => (
                      <tr key={e.id}>
                        <td>{e.first_name} {e.last_name}</td>
                        <td>{e.mobile}</td>
                        <td>{e.email}</td>
                        <td>{e.gender}</td>
                        <td>{e.country || "-"}</td>
                        <td>{e.city || "-"}</td>
                        <td>{(e.skills || []).join(", ") || "-"}</td>
                        <td>
                          <div className="btn-row">
                            <button className="btn btn-outline btn-sm" onClick={() => openEdit(e)}>
                              Edit
                            </button>
                            <button className="btn btn-sm" onClick={() => handleDelete(e.id)}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              <div className="pagination">
                <span>Page {employees.page} of {employees.total_pages}</span>
                <div className="btn-row">
                  <button
                    className="btn btn-outline btn-sm"
                    disabled={employees.page <= 1}
                    onClick={() => loadEmployees(employees.page - 1)}
                  >
                    Prev
                  </button>
                  <button
                    className="btn btn-outline btn-sm"
                    disabled={employees.page >= employees.total_pages}
                    onClick={() => loadEmployees(employees.page + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}

          {section === "tabs" && (
            <div className="card">
              <h3>Multiple Tabs</h3>
              <div className="tab-bar">
                {[
                  [1, "Plan to Succeed"],
                  [2, "UnLearning"],
                  [3, "Ways of Unlearning"],
                ].map(([n, label]) => (
                  <button
                    key={n}
                    className={`tab-btn ${tab === n ? "active" : ""}`}
                    onClick={() => setTab(n)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p>
                {tab === 1
                  ? "Congratulations! You are in the best place to learn how to plan your goals."
                  : tab === 2
                  ? "Unlearning old habits is essential for adopting better approaches."
                  : "Practice deliberately, question assumptions, and seek feedback."}
              </p>
            </div>
          )}

          {section === "menu" && (
            <div className="card">
              <h3>Menu</h3>
              <div className="btn-row" style={{ marginBottom: 14 }}>
                {Object.keys(SUBMENUS).map((m) => (
                  <button
                    key={m}
                    className={`btn btn-sm ${activeMenu === m ? "" : "btn-outline"}`}
                    onClick={() => setActiveMenu(m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="btn-row" style={{ marginBottom: 14 }}>
                {activeMenu &&
                  SUBMENUS[activeMenu].map((s) => (
                    <button
                      key={s}
                      className="btn btn-outline btn-sm"
                      onClick={() => setMenuMsg(`Selected: ${s}`)}
                    >
                      {s}
                    </button>
                  ))}
              </div>
              <p><strong>{menuMsg}</strong></p>
            </div>
          )}

          {section === "autocomplete" && (
            <div className="card">
              <h3>Autocomplete</h3>
              <input
                type="text"
                placeholder="Type a language (e.g., ja, py)..."
                style={{ maxWidth: 280 }}
                value={autoQuery}
                onChange={(e) => setAutoQuery(e.target.value)}
              />
              {autoQuery && (
                <ul className="autocomplete-list">
                  {TAGS.filter((t) => t.toLowerCase().includes(autoQuery.toLowerCase())).map((m) => (
                    <li
                      key={m}
                      onClick={() => {
                        setAutoQuery(m);
                        setAutoVal(m);
                      }}
                    >
                      {m}
                    </li>
                  ))}
                </ul>
              )}
              <p style={{ marginTop: 12 }}>Selected: <strong>{autoVal}</strong></p>
            </div>
          )}

          {section === "collapsible" && (
            <div className="card">
              <h3>Collapsible Content</h3>
              {[
                [1, "Know your goals", "Break big goals into measurable milestones."],
                [2, "Be focused", "Work in focused blocks and eliminate distractions."],
                [3, "Choose a mentor", "Learn from someone ahead of you."],
              ].map(([id, title, body]) => (
                <div key={id} className="accordion-item">
                  <button
                    className="accordion-header"
                    onClick={() => setOpenAcc(openAcc === id ? 0 : id)}
                  >
                    <span>{title}</span>
                    <span>{openAcc === id ? "−" : "+"}</span>
                  </button>
                  {openAcc === id && <div className="accordion-body">{body}</div>}
                </div>
              ))}
            </div>
          )}

          {section === "images" && (
            <div className="card">
              <h3>Images</h3>
              <input type="file" accept="image/*" onChange={handleImage} />
              {imgPreview && (
                <div style={{ marginTop: 14 }}>
                  <img
                    src={imgPreview}
                    alt="preview"
                    style={{ maxWidth: 280, border: "1px solid #d4d4d4", padding: 4 }}
                  />
                </div>
              )}
            </div>
          )}

          {section === "slider" && (
            <div className="card">
              <h3>Slider</h3>
              <input
                type="range"
                min="0"
                max="100"
                value={sliderVal}
                style={{ width: 280 }}
                onChange={(e) => setSliderVal(e.target.value)}
              />
              <p style={{ marginTop: 10 }}>Value: <strong>{sliderVal}</strong></p>
            </div>
          )}

          {section === "tooltips" && (
            <div className="card">
              <h3>Tooltips</h3>
              <button className="btn btn-outline" title="You have not clicked this BUTTON yet.">
                Hover for Tooltip
              </button>
            </div>
          )}

          {section === "popups" && (
            <div className="card">
              <h3>Popups</h3>
              <div className="btn-row">
                <button
                  className="btn btn-outline"
                  onClick={() => { window.alert("Alert box"); setPopupMsg("Alert closed"); }}
                >
                  Alert
                </button>
                <button
                  className="btn btn-outline"
                  onClick={() => setPopupMsg(window.confirm("OK or Cancel?") ? "Confirmed: OK" : "Confirmed: Cancel")}
                >
                  Confirm
                </button>
                <button
                  className="btn btn-outline"
                  onClick={() => setPopupMsg(window.prompt("Enter name:") || "Cancelled")}
                >
                  Prompt
                </button>
                <button className="btn" onClick={() => setModalOpen(true)}>
                  Open Modal
                </button>
              </div>
              {popupMsg && <p style={{ marginTop: 12 }}><strong>{popupMsg}</strong></p>}
              {modalOpen && (
                <div className="modal-backdrop">
                  <div className="modal-box">
                    <h4 style={{ marginBottom: 8 }}>Modal Popup</h4>
                    <p style={{ marginBottom: 16 }}>This is an in-page modal dialog.</p>
                    <button className="btn btn-sm" onClick={() => setModalOpen(false)}>Close</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {section === "iframe" && (
            <div className="card">
              <h3>iFrames</h3>
              <iframe
                title="demo"
                width="100%"
                height="160"
                style={{ border: "1px solid #d4d4d4" }}
                srcDoc="<h4>Inside iFrame</h4><button onclick='alert(&quot;Clicked inside iframe&quot;)'>Click Me</button>"
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}