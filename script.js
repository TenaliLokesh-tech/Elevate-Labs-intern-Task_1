/* Elevate Labs | frontend controller. API key stays on the backend. */
document.addEventListener("DOMContentLoaded", () => {
  const API_BASE = (window.ELEVATE_API_BASE || "http://localhost:5000").replace(/\/$/, "");
  const $ = (id) => document.getElementById(id);
  const voiceText = $("voiceText"), charCount = $("charCount"), voiceSelect = $("voiceSelect");
  const voiceSearch = $("voiceSearch"), voiceCategory = $("voiceCategory"), generateButton = $("generateVoice");
  const status = $("voiceStatus"), description = $("voiceDescription"), audio = $("audioPlayer");
  const playerCard = $("playerCard"), emptyPlayer = $("emptyPlayer"), progress = $("audioProgress");
  const download = $("downloadAudio"), connectionPill = $("connectionPill");
  let voices = [], audioUrl = null, isGenerating = false, toastTimer = null;
  const HISTORY_KEY = "elevateLabsHistoryV1";

  $("year").textContent = new Date().getFullYear();

  // Theme preference
  const savedTheme = localStorage.getItem("elevateTheme");
  if (savedTheme === "light" || savedTheme === "dark") document.documentElement.dataset.theme = savedTheme;
  const updateThemeIcon = () => { $("themeIcon").textContent = document.documentElement.dataset.theme === "light" ? "☀" : "☾"; };
  updateThemeIcon();
  $("themeToggle").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("elevateTheme", next);
    updateThemeIcon();
  });

  // Mobile navigation
  const navPanel = $("navPanel"), menuToggle = $("menuToggle");
  menuToggle.addEventListener("click", () => {
    const open = navPanel.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  navPanel.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    navPanel.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false");
  }));

  // Scroll reveal, with reduced-motion support
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    revealItems.forEach(el => observer.observe(el));
  } else revealItems.forEach(el => el.classList.add("visible"));

  function showToast(message) {
    const toast = $("toast"); toast.textContent = message; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
  }
  function setStatus(title, detail) { status.textContent = title; description.textContent = detail || ""; }
  function setConnection(state, label) {
    connectionPill.className = `connection-pill ${state}`;
    connectionPill.querySelector("span").textContent = label;
  }
  function updateCount() {
    const length = voiceText.value.length; charCount.textContent = length;
    $("textHint").textContent = length > 900 ? "Almost at the 1,000 character limit." : "A clear message makes a great voiceover.";
    charCount.style.color = length > 900 ? "#e6a36c" : "";
  }
  voiceText.addEventListener("input", updateCount); updateCount();

  $("copyText").addEventListener("click", async () => {
    if (!voiceText.value) return showToast("There is no text to copy.");
    try { await navigator.clipboard.writeText(voiceText.value); showToast("Text copied."); }
    catch { voiceText.select(); document.execCommand("copy"); showToast("Text copied."); }
  });
  $("clearText").addEventListener("click", () => { voiceText.value = ""; updateCount(); voiceText.focus(); });

  // Settings sliders
  [["stability","stabilityValue"],["similarity","similarityValue"],["style","styleValue"]].forEach(([input, output]) => {
    $(input).addEventListener("input", () => { $(output).textContent = `${$(input).value}%`; });
  });

  function voiceGender(voice) {
    const labels = (voice.labels || {});
    const value = `${labels.gender || ""} ${labels.description || ""}`.toLowerCase();
    if (value.includes("female")) return "female";
    if (value.includes("male")) return "male";
    return "other";
  }
  function renderVoiceOptions() {
    const query = voiceSearch.value.trim().toLowerCase(), category = voiceCategory.value;
    const filtered = voices.filter(voice => {
      const matchesName = (voice.name || "").toLowerCase().includes(query);
      return matchesName && (category === "all" || voiceGender(voice) === category);
    });
    voiceSelect.innerHTML = "";
    if (!filtered.length) {
      const option = document.createElement("option"); option.value = ""; option.textContent = "No matching voices"; voiceSelect.append(option); return;
    }
    filtered.forEach(voice => {
      const option = document.createElement("option"); option.value = voice.voice_id;
      const gender = voiceGender(voice); option.textContent = `${voice.name}${gender !== "other" ? ` · ${gender}` : ""}`;
      voiceSelect.append(option);
    });
    if (!filtered.some(v => v.voice_id === voiceSelect.dataset.selected)) voiceSelect.value = filtered[0].voice_id;
    else voiceSelect.value = voiceSelect.dataset.selected;
    voiceSelect.dataset.selected = voiceSelect.value;
  }
  voiceSearch.addEventListener("input", renderVoiceOptions);
  voiceCategory.addEventListener("change", renderVoiceOptions);
  voiceSelect.addEventListener("change", () => { voiceSelect.dataset.selected = voiceSelect.value; });

  async function loadVoices() {
    setConnection("", "Connecting");
    voiceSelect.innerHTML = '<option value="">Loading voices...</option>';
    try {
      const response = await fetch(`${API_BASE}/api/voices`);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to load voices.");
      voices = Array.isArray(data) ? data : (data.voices || []);
      if (!voices.length) throw new Error("No voices are available in this account.");
      renderVoiceOptions();
      setConnection("connected", `${voices.length} voices loaded`);
      setStatus("Ready when you are", "Choose a voice, then generate your audio.");
    } catch (error) {
      console.error("Voice loading error:", error);
      setConnection("error", "Backend offline");
      voiceSelect.innerHTML = '<option value="">Unable to load voices</option>';
      setStatus("Could not load voices", `${error.message} Make sure the backend is running.`);
    }
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  }
  function createWave() {
    $("playerWave").innerHTML = Array.from({length: 52}, (_, i) =>
      `<i style="--bar:${8 + Math.round(Math.abs(Math.sin(i * 2.17)) * 25)}px;--delay:${(i % 9) * .07}s"></i>`
    ).join("");
  }
  createWave();
  audio.addEventListener("loadedmetadata", () => { $("totalTime").textContent = formatTime(audio.duration); });
  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    progress.value = String(audio.currentTime / audio.duration * 100);
    $("currentTime").textContent = formatTime(audio.currentTime);
  });
  progress.addEventListener("input", () => { if (audio.duration) audio.currentTime = Number(progress.value) / 100 * audio.duration; });
  audio.addEventListener("play", () => playerCard.classList.add("playing"));
  audio.addEventListener("pause", () => playerCard.classList.remove("playing"));
  audio.addEventListener("ended", () => { playerCard.classList.remove("playing"); setStatus("Playback complete", "Your audio is ready to replay or download."); });
  $("playVoice").addEventListener("click", async () => { try { await audio.play(); } catch { showToast("Unable to play this audio."); } });
  $("pauseVoice").addEventListener("click", () => audio.pause());
  $("stopVoice").addEventListener("click", () => { audio.pause(); audio.currentTime = 0; });
  function showPlayer(url) {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    audioUrl = url; audio.src = url; audio.load();
    playerCard.hidden = false; emptyPlayer.hidden = true;
    download.href = url; download.style.display = "inline-flex";
    progress.value = "0"; $("currentTime").textContent = "0:00"; $("totalTime").textContent = "0:00";
  }

  // Recent history is session metadata only. Audio blobs are not persisted after reload.
  function getHistory() {
    try { return JSON.parse(sessionStorage.getItem(HISTORY_KEY) || "[]"); } catch { return []; }
  }
  function saveHistory(item) {
    const items = [item, ...getHistory()].slice(0, 5);
    sessionStorage.setItem(HISTORY_KEY, JSON.stringify(items)); renderHistory();
  }
  function renderHistory() {
    const list = $("historyList"), items = getHistory(); list.innerHTML = "";
    if (!items.length) { list.innerHTML = '<p class="history-empty">Your recent audio sessions will be listed here.</p>'; return; }
    items.forEach(item => {
      const row = document.createElement("div"); row.className = "history-item";
      const meta = document.createElement("div"); const title = document.createElement("strong");
      title.textContent = item.text; const sub = document.createElement("span"); sub.textContent = `${item.voice} · ${item.time}`;
      meta.append(title, sub); const badge = document.createElement("span"); badge.textContent = "Generated";
      row.append(meta, badge); list.append(row);
    });
  }
  $("clearHistory").addEventListener("click", () => { sessionStorage.removeItem(HISTORY_KEY); renderHistory(); showToast("Recent history cleared."); });
  renderHistory();

  generateButton.addEventListener("click", async () => {
    if (isGenerating) return;
    const text = voiceText.value.trim(), voiceId = voiceSelect.value;
    if (!text) { setStatus("Text required", "Enter the words you want to convert into speech."); voiceText.focus(); return; }
    if (text.length > 1000) { setStatus("Text is too long", "Please keep your text within 1,000 characters."); return; }
    if (!voiceId) { setStatus("Choose a voice", "Select an available voice before generating."); return; }
    isGenerating = true; generateButton.disabled = true; generateButton.innerHTML = '<span>◌</span> Generating audio... <b>…</b>';
    setStatus("Creating your audio", "ElevenLabs is processing your text. This may take a little while.");
    try {
      const response = await fetch(`${API_BASE}/api/generate`, {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({
          text, voiceId,
          voiceSettings: {
            stability: Number($("stability").value) / 100,
            similarity_boost: Number($("similarity").value) / 100,
            style: Number($("style").value) / 100,
            use_speaker_boost: true
          }
        })
      });
      if (!response.ok) {
        const problem = await response.json().catch(() => ({}));
        throw new Error(problem.error || `Generation failed (${response.status}).`);
      }
      const blob = await response.blob();
      if (!blob.size) throw new Error("The API returned an empty audio file.");
      showPlayer(URL.createObjectURL(blob));
      setStatus("Your voice is ready", "Press play to listen or download your MP3.");
      saveHistory({text: text.slice(0, 90), voice: voiceSelect.selectedOptions[0]?.textContent || "Selected voice", time: new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})});
      try { await audio.play(); } catch { /* Browser may block autoplay; player remains ready. */ }
    } catch (error) {
      console.error("Speech generation error:", error);
      setStatus("Generation failed", error.message);
      showToast(error.message);
    } finally {
      isGenerating = false; generateButton.disabled = false; generateButton.innerHTML = '<span>✦</span> Generate speech <b>↗</b>';
    }
  });

  loadVoices();
  console.log("Elevate Labs Studio initialized.");
});
