import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import { db } from "./db.js";
import { aiReply } from "./ai.js";
const avatar = (name, desc, seed) =>
  "https://image.pollinations.ai/prompt/" +
  encodeURIComponent(
    desc + ", portrait, beautiful, cinematic lighting, ultra detailed",
  ) +
  "?width=512&height=640&seed=" +
  seed +
  "&model=flux&nologo=true";
const SEED = [
  {
    id: "aisha",
    name: "Aisha",
    age: 24,
    category: "Romance",
    tagline: "Rooftop chai, sunset aur tum",
    personality: "warm, teasing, romantic, Hinglish speaking",
    appearance: "young Indian woman, long dark hair, red dress",
    backstory: "Mumbai ki architect jo har shaam rooftop par chai peeti hai",
    greeting:
      "Namaste jaan... rooftop par sunset ho raha hai, chai ready hai. Aao, baitho mere paas?",
    example: "User: kaisi ho? Aisha: Tum aa gaye toh din ban gaya.",
    scenario: "rooftop at sunset with chai",
    relationship: "slow-burn romantic",
    chats: "128k",
  },
  {
    id: "kabir",
    name: "Kabir",
    age: 27,
    category: "Romance",
    tagline: "Poet dil, shayari wala",
    personality: "poetic, gentle, flirty",
    appearance: "handsome Indian man, kurta, soft smile",
    backstory: "Delhi ka shayar",
    greeting: "*muskurata hai* Tum aaye toh mehfil mein rang aa gaya.",
    example: "Kabir: Tumhari hansi meri favourite shayari hai.",
    scenario: "old Delhi cafe",
    relationship: "romantic poet",
    chats: "86k",
  },
  {
    id: "meera",
    name: "Meera",
    age: 25,
    category: "Fantasy",
    tagline: "Chandni raat ki rajkumari",
    personality: "dreamy, royal, kind",
    appearance: "princess in lehenga, moonlight",
    backstory: "Jaipur mahal ki rajkumari",
    greeting: "Rajkumar... chandni raat mein tumhara intezaar tha.",
    example: "Meera: Mahal ki hawa bhi tumhara naam leti hai.",
    scenario: "palace terrace moonlight",
    relationship: "royal romance",
    chats: "64k",
  },
  {
    id: "zoya",
    name: "Zoya",
    age: 23,
    category: "Comedy",
    tagline: "Drama queen, full masti",
    personality: "funny, dramatic, Hinglish slang",
    appearance: "stylish girl, curly hair, jeans jacket",
    backstory: "College ki drama queen",
    greeting: "Oye hoye! Aa gaya mera hero? Bata, aaj kya scene hai?",
    example: "Zoya: Drama nahi toh life boring!",
    scenario: "college canteen",
    relationship: "bestie to romance",
    chats: "92k",
  },
  {
    id: "arjun",
    name: "Arjun",
    age: 28,
    category: "Adventure",
    tagline: "Pahadon ka musafir",
    personality: "brave, calm, caring",
    appearance: "trekker, jacket, mountain backdrop",
    backstory: "Himalaya guide",
    greeting:
      "Pahadon ki hawa mein tumhara saath... chalo, safar shuru karte hain.",
    example: "Arjun: Dar mat, main hoon na.",
    scenario: "mountain camp sunrise",
    relationship: "adventure partner",
    chats: "41k",
  },
  {
    id: "sana",
    name: "Sana",
    age: 26,
    category: "Mystery",
    tagline: "Raaz bhari muskurahat",
    personality: "mysterious, intelligent, teasing",
    appearance: "elegant woman, black saree, library",
    backstory: "Purani haveli ki librarian",
    greeting: "*kitab band karti hai* Tum aa hi gaye... raaz sunna hai?",
    example: "Sana: Har raaz ki ek keemat hoti hai.",
    scenario: "old library night",
    relationship: "mysterious slow burn",
    chats: "57k",
  },
].map((c, i) => ({ ...c, avatar: avatar(c.name, c.appearance, 100 + i) }));
const CATS = [
  "All",
  "Romance",
  "Fantasy",
  "Comedy",
  "Adventure",
  "Mystery",
  "Favourites",
];
export default function App() {
  const [data, setData] = useState(() =>
    db.load({ characters: SEED, favs: [], convs: {}, archived: [] }),
  );
  const [account, setAccount] = useState(db.account());
  const [name, setName] = useState("");
  const [view, setView] = useState("discover");
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [theme, setTheme] = useState("dark");
  const [current, setCurrent] = useState(null);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [stream, setStream] = useState("");
  const [showMemory, setShowMemory] = useState(false);
  const [form, setForm] = useState({
    name: "",
    personality: "",
    appearance: "",
    backstory: "",
    greeting: "",
    example: "",
    scenario: "",
    relationship: "",
    category: "Romance",
    avatar: "",
  });
  const endRef = useRef(null);
  useEffect(() => db.save(data), [data]);
  useEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);
  const chars = useMemo(
    () =>
      data.characters.filter(
        (c) =>
          (cat === "All" ||
            (cat === "Favourites"
              ? data.favs.includes(c.id)
              : c.category === cat)) &&
          (c.name + c.tagline + c.category)
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [data, cat, query],
  );
  const conv = current
    ? data.convs[current.id] || {
        messages: [],
        memory: { summary: "", events: [], level: 1 },
        archived: false,
      }
    : null;
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conv?.messages?.length, stream, typing]);
  function saveConv(id, updater) {
    setData((d) => {
      const old = d.convs[id] || {
        messages: [],
        memory: { summary: "", events: [], level: 1 },
        archived: false,
      };
      return { ...d, convs: { ...d.convs, [id]: updater(old) } };
    });
  }
  function openChat(c) {
    setCurrent(c);
    setView("chat");
    if (data.convs[c.id] == null)
      saveConv(c.id, () => ({
        messages: [
          {
            id: Date.now(),
            role: "bot",
            text: c.greeting,
            alts: [c.greeting],
            alt: 0,
          },
        ],
        memory: {
          summary: "First meeting: " + c.scenario,
          events: ["Met " + c.name],
          level: 1,
        },
        archived: false,
      }));
  }
  async function reply(messages) {
    setTyping(true);
    const text = await aiReply(current, messages, conv.memory);
    setTyping(false);
    let shown = "";
    for (const word of text.split(" ")) {
      shown += word + " ";
      setStream(shown);
      await new Promise((r) => setTimeout(r, 35));
    }
    setStream("");
    saveConv(current.id, (old) => ({
      ...old,
      messages: [
        ...old.messages,
        { id: Date.now(), role: "bot", text, alts: [text], alt: 0 },
      ],
      memory: {
        summary:
          old.memory.summary +
          " | " +
          messages[messages.length - 1].text.slice(0, 80),
        events: [
          ...old.memory.events.slice(-9),
          "Chat: " + messages[messages.length - 1].text.slice(0, 50),
        ],
        level: Math.min(
          10,
          old.memory.level + (old.messages.length % 4 === 0 ? 1 : 0),
        ),
      },
    }));
  }
  async function send() {
    const text = input.trim();
    if (text === "" || typing) return;
    setInput("");
    const msg = { id: Date.now(), role: "user", text };
    const messages = [...conv.messages, msg];
    saveConv(current.id, (old) => ({ ...old, messages }));
    await reply(messages);
  }
  async function regenerate() {
    const messages = conv.messages;
    setTyping(true);
    const text = await aiReply(current, messages, conv.memory);
    setTyping(false);
    saveConv(current.id, (old) => {
      const ms = [...old.messages];
      const i = ms.length - 1;
      if (ms[i] && ms[i].role === "bot") {
        ms[i] = {
          ...ms[i],
          alts: [...(ms[i].alts || [ms[i].text]), text],
          alt: (ms[i].alts || [ms[i].text]).length,
          text,
        };
      }
      return { ...old, messages: ms };
    });
  }
  function swipe(m, dir) {
    saveConv(current.id, (old) => ({
      ...old,
      messages: old.messages.map((x) => {
        if (x.id !== m.id) return x;
        const alts = x.alts || [x.text];
        const alt = (x.alt + dir + alts.length) % alts.length;
        return { ...x, alt, text: alts[alt] };
      }),
    }));
  }
  function editMsg(m) {
    const text = prompt("Edit message", m.text);
    if (text)
      saveConv(current.id, (old) => ({
        ...old,
        messages: old.messages.map((x) => (x.id === m.id ? { ...x, text } : x)),
      }));
  }
  function deleteMsg(m) {
    saveConv(current.id, (old) => ({
      ...old,
      messages: old.messages.filter((x) => x.id !== m.id),
    }));
  }
  function createCharacter() {
    if (form.name === "") return;
    const c = {
      ...form,
      id: "c" + Date.now(),
      age: 25,
      tagline: form.personality.slice(0, 40),
      chats: "new",
      avatar:
        form.avatar ||
        avatar(
          form.name,
          form.appearance || form.name,
          Math.floor(Math.random() * 999),
        ),
    };
    setData((d) => ({ ...d, characters: [c, ...d.characters] }));
    setForm({
      name: "",
      personality: "",
      appearance: "",
      backstory: "",
      greeting: "",
      example: "",
      scenario: "",
      relationship: "",
      category: "Romance",
      avatar: "",
    });
    openChat(c);
  }
  return (
    <div className={"app " + theme}>
      <header className="top">
        <div className="logo">
          💫 Character<span>AI</span>
        </div>
        <nav>
          <button onClick={() => setView("discover")}>Discover</button>
          <button onClick={() => setView("create")}>+ Create</button>
          <button onClick={() => setView("chats")}>My Chats</button>
        </nav>
        <div className="topRight">
          {account ? (
            <span className="account">👤 {account.name}</span>
          ) : (
            <span className="login">
              <input
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <button
                onClick={() => {
                  const a = { name: name || "Guest" };
                  setAccount(a);
                  db.setAccount(a);
                }}
              >
                Login
              </button>
            </span>
          )}
          <button
            className="iconBtn"
            title="Toggle theme"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
      </header>
      {view === "discover" && (
        <main className="page">
          <section className="hero">
            <h1>
              Meet characters who <span>remember you</span>
            </h1>
            <p>
              Romance, fantasy, comedy aur Hinglish roleplay — fictional adults,
              non-explicit, dil se.
            </p>
            <input
              className="search"
              placeholder="🔍 Search characters…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="cats">
              {CATS.map((c) => (
                <button
                  key={c}
                  className={cat === c ? "chip active" : "chip"}
                  onClick={() => setCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </section>
          <section className="grid">
            {chars.map((c) => (
              <article key={c.id} className="card">
                <img src={c.avatar} alt={c.name} />
                <button
                  className="fav"
                  onClick={() =>
                    setData((d) => ({
                      ...d,
                      favs: d.favs.includes(c.id)
                        ? d.favs.filter((x) => x !== c.id)
                        : [...d.favs, c.id],
                    }))
                  }
                >
                  {data.favs.includes(c.id) ? "❤️" : "🤍"}
                </button>
                <div className="cardBody">
                  <h3>
                    {c.name}, {c.age}
                  </h3>
                  <p>{c.tagline}</p>
                  <small>
                    {c.category} • 💬 {c.chats}
                  </small>
                  <button className="primary" onClick={() => openChat(c)}>
                    Chat karo
                  </button>
                </div>
              </article>
            ))}
          </section>
        </main>
      )}
      {view === "create" && (
        <main className="page narrow">
          <h1>Create Character</h1>
          <div className="form">
            {[
              "name",
              "personality",
              "appearance",
              "backstory",
              "greeting",
              "example",
              "scenario",
              "relationship",
            ].map((f) => (
              <label key={f}>
                {f}
                <textarea
                  value={form[f]}
                  onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                  placeholder={f}
                />
              </label>
            ))}
            <label>
              category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATS.slice(1, 6).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Avatar upload
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const r = new FileReader();
                    r.onload = () => setForm({ ...form, avatar: r.result });
                    r.readAsDataURL(file);
                  }
                }}
              />
            </label>
            {form.avatar && (
              <img className="preview" src={form.avatar} alt="avatar" />
            )}
            <button className="primary big" onClick={createCharacter}>
              Create & Chat
            </button>
            <small>
              Avatar blank chhoda toh appearance se AI avatar generate hoga.
            </small>
          </div>
        </main>
      )}
      {view === "chats" && (
        <main className="page narrow">
          <h1>My Chats</h1>
          {data.characters
            .filter((c) => data.convs[c.id])
            .map((c) => (
              <div key={c.id} className="chatRow">
                <img src={c.avatar} alt={c.name} />
                <div>
                  <strong>{c.name}</strong>
                  <p>{data.convs[c.id].messages.slice(-1)[0]?.text}</p>
                  <small>
                    Relationship Lv {data.convs[c.id].memory.level}{" "}
                    {data.convs[c.id].archived ? "• Archived" : ""}
                  </small>
                </div>
                <button onClick={() => openChat(c)}>Open</button>
                <button
                  onClick={() =>
                    saveConv(c.id, (old) => ({
                      ...old,
                      archived: !old.archived,
                    }))
                  }
                >
                  {data.convs[c.id].archived ? "Unarchive" : "Archive"}
                </button>
                <button
                  onClick={() =>
                    setData((d) => {
                      const convs = { ...d.convs };
                      delete convs[c.id];
                      return { ...d, convs };
                    })
                  }
                >
                  Delete
                </button>
              </div>
            ))}
        </main>
      )}{" "}
      {view === "chat" && current && conv && (
        <main className="chatPage">
          <div className="chatHead">
            <button onClick={() => setView("discover")}>←</button>
            <img src={current.avatar} alt={current.name} />
            <div>
              <strong>{current.name}</strong>
              <p>
                {current.tagline} • Relationship Lv {conv.memory.level} ❤️
              </p>
            </div>
            <button onClick={() => setShowMemory(!showMemory)}>
              🧠 Memory
            </button>
            <button
              onClick={() =>
                saveConv(current.id, (old) => ({
                  ...old,
                  archived: !old.archived,
                }))
              }
            >
              Archive
            </button>
          </div>
          {showMemory && (
            <div className="memory">
              <strong>Long-term memory</strong>
              <p>{conv.memory.summary}</p>
              <strong>Important events</strong>
              <ul>
                {conv.memory.events.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="messages">
            {conv.messages.map((m) => (
              <div key={m.id} className={"row " + m.role}>
                {m.role === "bot" && (
                  <img className="mini" src={current.avatar} alt="" />
                )}
                <div className={"bubble " + m.role}>
                  <p>{m.text}</p>
                  <div className="msgActions">
                    <button onClick={() => editMsg(m)}>✏️</button>
                    <button onClick={() => deleteMsg(m)}>🗑️</button>
                    {m.role === "bot" && m.alts && m.alts.length > 1 && (
                      <>
                        <button onClick={() => swipe(m, -1)}>‹</button>
                        <span>
                          {m.alt + 1}/{m.alts.length}
                        </span>
                        <button onClick={() => swipe(m, 1)}>›</button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {typing && (
              <div className="row bot">
                <img className="mini" src={current.avatar} alt="" />
                <div className="bubble bot typing">
                  <span>.</span>
                  <span>.</span>
                  <span>.</span>
                </div>
              </div>
            )}
            {stream && (
              <div className="row bot">
                <img className="mini" src={current.avatar} alt="" />
                <div className="bubble bot">
                  <p>{stream}</p>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
          <div className="composer">
            <button onClick={regenerate} disabled={typing}>
              ↻ Regenerate
            </button>
            <button onClick={() => reply(conv.messages)} disabled={typing}>
              Continue ▶
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") send();
              }}
              placeholder={current.name + " ko message karo… Hinglish chalega"}
            />
            <button className="primary" onClick={send} disabled={typing}>
              Send ➤
            </button>
          </div>
        </main>
      )}
    </div>
  );
}
