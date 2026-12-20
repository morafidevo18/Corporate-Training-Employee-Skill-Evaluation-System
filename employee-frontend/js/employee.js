document.addEventListener("DOMContentLoaded", () => {
  const dateChip = document.getElementById("todayDate");
  if (dateChip) {
    dateChip.textContent = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  const toggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  if (toggle && sidebar) {
    toggle.addEventListener("click", () => sidebar.classList.toggle("open"));
    document.addEventListener("click", event => {
      if (
        window.innerWidth <= 720 &&
        sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        sidebar.classList.remove("open");
      }
    });
  }

  document.querySelectorAll("[data-demo]").forEach(item => {
    item.addEventListener("click", event => {
      event.preventDefault();
      alert(item.dataset.demo + " is part of the next development phase. This is a frontend demo only.");
    });
  });

  const tabs = document.querySelectorAll("[data-filter]");
  const cards = document.querySelectorAll("[data-status]");
  const searchBox = document.getElementById("moduleSearch");
  const emptyState = document.getElementById("emptyState");

  function applyModuleFilter() {
    const activeTab = document.querySelector("[data-filter].active");
    const filter = activeTab ? activeTab.dataset.filter : "all";
    const term = searchBox ? searchBox.value.trim().toLowerCase() : "";
    let visible = 0;

    cards.forEach(card => {
      const matchesStatus = filter === "all" || card.dataset.status === filter;
      const matchesText = card.textContent.toLowerCase().includes(term);
      const show = matchesStatus && matchesText;
      card.style.display = show ? "" : "none";
      if (show) visible++;
    });

    if (emptyState) emptyState.style.display = visible === 0 ? "block" : "none";
  }

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(item => item.classList.remove("active"));
      tab.classList.add("active");
      applyModuleFilter();
    });
  });

  if (searchBox) searchBox.addEventListener("input", applyModuleFilter);

  const playButton = document.getElementById("playButton");
  if (playButton) {
    playButton.addEventListener("click", () => {
      const playing = playButton.dataset.playing === "true";
      playButton.dataset.playing = playing ? "false" : "true";
      playButton.textContent = playing ? "▶" : "❚❚";
    });
  }

  const completeButton = document.getElementById("completeButton");
  const lessonItems = document.querySelectorAll("#lessonList li");
  const moduleProgressBar = document.getElementById("moduleProgressBar");
  const moduleProgressText = document.getElementById("moduleProgressText");
  const lessonStorageKey = "cts_employee_lesson_done";

  function readDone() {
    try {
      return JSON.parse(localStorage.getItem(lessonStorageKey) || "[]");
    } catch (error) {
      return [];
    }
  }

  function writeDone(list) {
    try {
      localStorage.setItem(lessonStorageKey, JSON.stringify(list));
    } catch (error) {
      return;
    }
  }

  function paintLessons() {
    if (!lessonItems.length) return;
    const done = readDone();
    let doneCount = 0;

    lessonItems.forEach(item => {
      const id = item.dataset.lesson;
      const dot = item.querySelector(".dot");
      const isDone = done.includes(id) || item.dataset.default === "done";
      item.classList.toggle("done", isDone);
      dot.textContent = isDone ? "✓" : "";
      if (isDone) doneCount++;
    });

    const percent = Math.round((doneCount / lessonItems.length) * 100);
    if (moduleProgressBar) moduleProgressBar.style.width = percent + "%";
    if (moduleProgressText) moduleProgressText.textContent = percent + "%";

    if (completeButton) {
      const currentId = completeButton.dataset.lesson;
      const currentDone = done.includes(currentId);
      completeButton.textContent = currentDone ? "✓ Completed" : "Mark as complete";
      completeButton.classList.toggle("success-btn", currentDone);
      completeButton.classList.toggle("primary-btn", !currentDone);
    }
  }

  if (completeButton) {
    completeButton.addEventListener("click", () => {
      const id = completeButton.dataset.lesson;
      let done = readDone();
      done = done.includes(id) ? done.filter(item => item !== id) : done.concat(id);
      writeDone(done);
      paintLessons();
    });
  }

  paintLessons();

  const quizForm = document.getElementById("quizForm");
  if (quizForm) {
    const questions = [...quizForm.querySelectorAll(".question")];
    const resultPanel = document.getElementById("resultPanel");
    const scoreRing = document.getElementById("scoreRing");
    const resultTitle = document.getElementById("resultTitle");
    const resultText = document.getElementById("resultText");
    const answeredCount = document.getElementById("answeredCount");
    const retryButton = document.getElementById("retryButton");
    const passMark = 60;

    function updateAnswered() {
      const count = questions.filter(q => q.querySelector("input:checked")).length;
      if (answeredCount) answeredCount.textContent = count + " / " + questions.length + " answered";
    }

    quizForm.addEventListener("change", event => {
      const question = event.target.closest(".question");
      if (!question) return;
      question.classList.remove("unanswered");
      question.querySelectorAll(".option").forEach(option => {
        option.classList.toggle("selected", option.querySelector("input").checked);
      });
      updateAnswered();
    });

    quizForm.addEventListener("submit", event => {
      event.preventDefault();
      let firstMissing = null;

      questions.forEach(question => {
        const answered = question.querySelector("input:checked");
        question.classList.toggle("unanswered", !answered);
        if (!answered && !firstMissing) firstMissing = question;
      });

      if (firstMissing) {
        firstMissing.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      let score = 0;

      questions.forEach(question => {
        const correct = question.dataset.answer;
        question.querySelectorAll(".option").forEach(option => {
          const input = option.querySelector("input");
          option.classList.remove("selected");
          if (input.value === correct) option.classList.add("correct");
          if (input.checked && input.value !== correct) option.classList.add("wrong");
          input.disabled = true;
        });
        if (question.querySelector("input:checked").value === correct) score++;
      });

      const percent = Math.round((score / questions.length) * 100);
      const passed = percent >= passMark;

      scoreRing.textContent = percent + "%";
      scoreRing.classList.toggle("fail", !passed);
      resultTitle.textContent = passed ? "Great job, you passed!" : "Not quite there yet";
      resultText.textContent =
        "You answered " + score + " of " + questions.length + " questions correctly. Pass mark is " + passMark + "%.";

      quizForm.querySelector(".submit-row").style.display = "none";
      resultPanel.classList.add("show");
      resultPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    if (retryButton) {
      retryButton.addEventListener("click", () => {
        quizForm.reset();
        questions.forEach(question => {
          question.classList.remove("unanswered");
          question.querySelectorAll(".option").forEach(option => {
            option.classList.remove("selected", "correct", "wrong");
            option.querySelector("input").disabled = false;
          });
        });
        resultPanel.classList.remove("show");
        quizForm.querySelector(".submit-row").style.display = "";
        updateAnswered();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    updateAnswered();
  }

  const chatForm = document.getElementById("chatForm");
  if (chatForm) {
    const chatInput = document.getElementById("chatInput");
    const chatMessages = document.getElementById("chatMessages");
    const chatName = document.getElementById("chatName");
    const chatRole = document.getElementById("chatRole");
    const chatAvatar = document.getElementById("chatAvatar");
    const contacts = document.querySelectorAll(".contact");

    const replies = [
      "Thanks for the message. I will check and get back to you shortly.",
      "Good question. Please review the lesson notes first, then we can go through it together.",
      "Noted. Keep going, you are making good progress.",
      "Please submit the task before the deadline and I will review it right away."
    ];

    const threads = {
      sadia: [
        { from: "them", text: "Hi Rahim, welcome to the Workplace Communication module.", time: "09:10 AM" },
        { from: "me", text: "Thank you, Ms. Sadia. I have started the first lesson.", time: "09:14 AM" },
        { from: "them", text: "Great. Your quiz is due on 28 Dec. Let me know if anything is unclear.", time: "09:20 AM" }
      ],
      imran: [
        { from: "them", text: "Your Data Analysis Basics assignment has been reviewed.", time: "Yesterday" },
        { from: "me", text: "Thank you sir. Can I see the feedback?", time: "Yesterday" },
        { from: "them", text: "Yes, it is on your feedback page now.", time: "Yesterday" }
      ],
      nabila: [
        { from: "them", text: "Reminder: Workplace Safety refresher starts on Monday.", time: "Mon" }
      ]
    };

    function stamp() {
      return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    }

    function addBubble(from, text, time) {
      const bubble = document.createElement("div");
      bubble.className = "bubble " + from;
      const body = document.createElement("span");
      body.textContent = text;
      const meta = document.createElement("small");
      meta.textContent = time;
      bubble.appendChild(body);
      bubble.appendChild(meta);
      chatMessages.appendChild(bubble);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function openThread(key) {
      chatMessages.innerHTML = "";
      (threads[key] || []).forEach(message => addBubble(message.from, message.text, message.time));
    }

    let activeKey = "sadia";

    contacts.forEach(contact => {
      contact.addEventListener("click", () => {
        contacts.forEach(item => item.classList.remove("active"));
        contact.classList.add("active");
        activeKey = contact.dataset.contact;
        chatName.textContent = contact.dataset.name;
        chatRole.textContent = contact.dataset.role;
        chatAvatar.textContent = contact.dataset.initials;
        const badge = contact.querySelector(".unread");
        if (badge) badge.remove();
        openThread(activeKey);
      });
    });

    chatForm.addEventListener("submit", event => {
      event.preventDefault();
      const text = chatInput.value.trim();
      if (!text) return;
      const time = stamp();
      threads[activeKey].push({ from: "me", text, time });
      addBubble("me", text, time);
      chatInput.value = "";

      const key = activeKey;
      setTimeout(() => {
        const reply = replies[Math.floor(Math.random() * replies.length)];
        const replyTime = stamp();
        threads[key].push({ from: "them", text: reply, time: replyTime });
        if (key === activeKey) addBubble("them", reply, replyTime);
      }, 1200);
    });

    openThread(activeKey);
  }
});
