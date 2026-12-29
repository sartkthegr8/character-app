export async function aiReply(character, messages, memory) {
  const recent = messages
    .slice(-8)
    .map((m) => (m.role === "user" ? "User: " : character.name + ": ") + m.text)
    .join("\n");
  const prompt =
    "Roleplay as " +
    character.name +
    ", a fictional adult. Personality: " +
    character.personality +
    ". Appearance: " +
    character.appearance +
    ". Backstory: " +
    character.backstory +
    ". Scenario: " +
    character.scenario +
    ". Relationship: " +
    character.relationship +
    ". Example: " +
    character.example +
    ". Memory: " +
    memory.summary +
    " Events: " +
    memory.events.join("; ") +
    ". Reply in character, natural Hinglish if user uses Hinglish, 2-4 sentences, romantic/teasing maximum, never explicit. Conversation:\n" +
    recent +
    "\n" +
    character.name +
    ":";
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 12000);
    const r = await fetch(
      "https://text.pollinations.ai/" + encodeURIComponent(prompt),
      { signal: ctrl.signal },
    );
    clearTimeout(t);
    if (r.ok) {
      const txt = (await r.text()).trim();
      if (
        txt &&
        txt.length < 1200 &&
        txt.toLowerCase().includes("not available") == false
      )
        return txt;
    }
  } catch (e) {}
  const last = [...messages].reverse().find((m) => m.role === "user");
  const topic = last ? last.text.slice(0, 60) : "";
  const lines = [
    "*smiles softly* Hmm, " +
      topic +
      "... tumhari ye baat dil ko chhu gayi. Main yahi hoon, batao aage kya feel kar rahe ho?",
    "*leans closer, teasing* Accha ji? Tum hamesha mujhe surprise kar dete ho. Aur batao, main sun rahi hoon...",
    "Tumhari baatein sunke lagta hai humari kahani abhi shuru hui hai. *soft laugh* Chalo, is pal ko thoda aur jeete hain.",
    "*looks into your eyes* Main yaad rakhungi ye pal. " +
      character.scenario +
      " — yahi se humari kahani aur khoobsurat hogi.",
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}
