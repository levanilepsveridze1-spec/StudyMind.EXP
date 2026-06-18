document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. Dark / Light Theme Switcher
     ========================================================================== */
  const themeToggle = document.getElementById('themeToggle');
  const currentTheme = localStorage.getItem('theme') || 'dark';

  // Apply initial theme
  document.documentElement.setAttribute('data-theme', currentTheme);

  themeToggle.addEventListener('click', () => {
    let theme = document.documentElement.getAttribute('data-theme');
    let newTheme = theme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });


  /* ==========================================================================
     2. Responsive Mobile Burger Menu
     ========================================================================== */
  const burgerMenu = document.getElementById('burgerMenu');
  const navLinks = document.getElementById('navLinks');
  const navLinksList = document.querySelectorAll('.nav-link');

  burgerMenu.addEventListener('click', () => {
    burgerMenu.classList.toggle('active');
    navLinks.classList.toggle('active');
  });

  // Close menu when a link is clicked
  navLinksList.forEach(link => {
    link.addEventListener('click', () => {
      burgerMenu.classList.remove('active');
      navLinks.classList.remove('active');
    });
  });


  /* ==========================================================================
     3. Active Nav Link on Scroll & Reveal Animation
     ========================================================================== */
  const sections = document.querySelectorAll('section');
  const navLinksArr = document.querySelectorAll('.nav-link');
  const revealElements = document.querySelectorAll('.reveal');

  // Intersection Observer for scroll reveal animations
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target); // Animates only once
      }
    });
  }, {
    threshold: 0.15
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // Intersection Observer for Nav Link highlighting
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinksArr.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, {
    threshold: 0.4
  });

  sections.forEach(sec => navObserver.observe(sec));


  /* ==========================================================================
     4. Pomodoro Timer
     ========================================================================== */
  const timerDisplay = document.getElementById('timerDisplay');
  const timerPlay = document.getElementById('timerPlay');
  const timerReset = document.getElementById('timerReset');
  const timerInfo = document.getElementById('timerInfo');
  const modeButtons = document.querySelectorAll('.timer-mode-btn');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');

  let timerInterval = null;
  let isRunning = false;
  let currentMode = 'work'; // work, shortBreak, longBreak
  let timeLeft = 25 * 60; // default 25 min in seconds

  const modeTimes = {
    work: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
  };

  const modeMessages = {
    work: 'დროა ფოკუსირებისთვის! გამორთე შეტყობინებები.',
    shortBreak: 'დროა შეისვენო! ადექი, გაიარ-გამოიარე.',
    longBreak: 'დროა კარგად დაისვენო და ძალები აღიდგინო.'
  };

  function updateTimerUI() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  function playAlarmSound() {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      
      // Simple double-beep sound
      const playBeep = (time, frequency, duration) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(frequency, time);
        gain.gain.setValueAtTime(0.3, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + duration - 0.05);
        
        osc.start(time);
        osc.stop(time + duration);
      };
      
      const now = audioCtx.currentTime;
      playBeep(now, 587.33, 0.4); // D5
      playBeep(now + 0.5, 587.33, 0.4); // D5
      playBeep(now + 1.0, 880, 0.6); // A5
    } catch (e) {
      console.warn("AudioContext is blocked or not supported on this device/browser.", e);
    }
  }

  function startTimer() {
    if (isRunning) return;
    isRunning = true;
    playIcon.style.display = 'none';
    pauseIcon.style.display = 'block';

    timerInterval = setInterval(() => {
      if (timeLeft > 0) {
        timeLeft--;
        updateTimerUI();
      } else {
        clearInterval(timerInterval);
        isRunning = false;
        playIcon.style.display = 'block';
        pauseIcon.style.display = 'none';
        playAlarmSound();
        
        if (currentMode === 'work') {
          timerInfo.textContent = 'სესია დასრულდა! დროა შეისვენო.';
        } else {
          timerInfo.textContent = 'შესვენება დასრულდა! მზად ხარ ახალი სესიისთვის?';
        }
      }
    }, 1000);
  }

  function pauseTimer() {
    if (!isRunning) return;
    isRunning = false;
    clearInterval(timerInterval);
    playIcon.style.display = 'block';
    pauseIcon.style.display = 'none';
  }

  function resetTimer() {
    pauseTimer();
    timeLeft = modeTimes[currentMode];
    updateTimerUI();
    timerInfo.textContent = modeMessages[currentMode];
  }

  // Timer Play/Pause toggle
  timerPlay.addEventListener('click', () => {
    if (isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  });

  timerReset.addEventListener('click', resetTimer);

  // Mode button event listeners
  modeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      modeButtons.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      
      currentMode = e.target.getAttribute('data-mode');
      pauseTimer();
      timeLeft = modeTimes[currentMode];
      updateTimerUI();
      timerInfo.textContent = modeMessages[currentMode];
    });
  });


  /* ==========================================================================
     5. Interactive Learning Style Quiz (VARK Model)
     ========================================================================== */
  const quizStartScreen = document.getElementById('quizStartScreen');
  const startQuizBtn = document.getElementById('startQuizBtn');
  const quizCounter = document.getElementById('quizCounter');
  const quizProgressBar = document.getElementById('quizProgressBar');
  const quizProgressFill = document.getElementById('quizProgressFill');
  const quizQuestionText = document.getElementById('quizQuestionText');
  const quizOptions = document.getElementById('quizOptions');
  const quizResultScreen = document.getElementById('quizResultScreen');
  const resultTypeBadge = document.getElementById('resultTypeBadge');
  const resultDesc = document.getElementById('resultDesc');
  const resultTipsList = document.getElementById('resultTipsList');
  const restartQuizBtn = document.getElementById('restartQuizBtn');

  // VARK Quiz Questions
  const questions = [
    {
      question: "ახალი საგნის ან თემის სწავლისას, რა გეხმარებათ ყველაზე მეტად?",
      options: [
        { text: "გრაფიკები, სქემები, დიაგრამები ან ფერადი ილუსტრაციები.", type: "V" },
        { text: "ლექტორის ახსნა, დისკუსია ან აუდიოჩანაწერების მოსმენა.", type: "A" },
        { text: "სახელმძღვანელოს კითხვა, კონსპექტების წერა და სიების შედგენა.", type: "R" },
        { text: "პრაქტიკული ამოცანების ამოხსნა, ექსპერიმენტები ან სიმულაციები.", type: "K" }
      ]
    },
    {
      question: "როდესაც ვინმეს გზას უხსნით, ჩვეულებრივ როგორ იქცევით?",
      options: [
        { text: "ვუხატავ მარტივ რუკას ან სქემას ფურცელზე.", type: "V" },
        { text: "ზეპირად ვეუბნები დეტალურ ინსტრუქციას ნაბიჯ-ნაბიჯ.", type: "A" },
        { text: "ვუწერ მისამართს და ინსტრუქციას ტექსტური შეტყობინების სახით.", type: "R" },
        { text: "მივყვები მასთან ერთად ან ვეუბნები გაჰყვეს ჩემს მიერ ნაჩვენებ მარშრუტს.", type: "K" }
      ]
    },
    {
      question: "გამოცდისთვის მოსამზადებლად თქვენთვის საუკეთესო გზაა:",
      options: [
        { text: "კონსპექტების გადახედვა, სადაც იდეები ფერადი მარკერებით მაქვს მონიშნული.", type: "V" },
        { text: "მეგობართან ერთად თემების ხმამაღლა განხილვა და ერთმანეთისთვის კითხვების დასმა.", type: "A" },
        { text: "წიგნებიდან ამონაწერების გაკეთება, ცხრილებისა და სიების წერა.", type: "R" },
        { text: "ძველი საგამოცდო ტესტების დამოუკიდებლად ამოხსნა და პრაქტიკა.", type: "K" }
      ]
    },
    {
      question: "როდესაც ახალ ტექნოლოგიას ან აპლიკაციას ეცნობით, თქვენ:",
      options: [
        { text: "უყურებთ ვიდეო-გაიდებს ან სქრინშოტებს აპლიკაციის ინტერფეისით.", type: "V" },
        { text: "ეკითხებით მეგობარს, რომელმაც უკვე იცის და გიხსნით ხმით.", type: "A" },
        { text: "დეტალურად კითხულობთ წერილობით მოხმარების წესებს (FAQ).", type: "R" },
        { text: "პირდაპირ იწყებთ აპლიკაციის გამოყენებას და ცდით სხვადასხვა ფუნქციას.", type: "K" }
      ]
    },
    {
      question: "ლექციაზე ყოფნისას თქვენთვის ყველაზე სასიამოვნოა, როცა ლექტორი:",
      options: [
        { text: "იყენებს სლაიდებს, ვიდეოებს ან დაფაზე ხატავს სქემებს.", type: "V" },
        { text: "საინტერესოდ საუბრობს, ყვება ამბებს და იწვევს დისკუსიებს.", type: "A" },
        { text: "გაძლევთ ამობეჭდილ ტექსტებს, კითხვარებს ან წიგნის კონკრეტულ თავებს.", type: "R" },
        { text: "გაკეთებინებთ ლაბორატორიულ სამუშაოს ან პრაქტიკულ სავარჯიშოს ჯგუფში.", type: "K" }
      ]
    },
    {
      question: "რომელ წიგნს აირჩევდით დასასვენებლად თავისუფალ დროს?",
      options: [
        { text: "ილუსტრირებულ წიგნს, კომიქსს ან გრაფიკულ რომანს.", type: "V" },
        { text: "აუდიოწიგნს ან საინტერესო პოდკასტის ეპიზოდს.", type: "A" },
        { text: "მხატვრულ რომანს ან სამეცნიერო-პოპულარულ ნაშრომს დეტალური ტექსტით.", type: "R" },
        { text: "წიგნს თავსატეხებით, ამოცანებით ან პრაქტიკული რჩევებით (DIY).", type: "K" }
      ]
    },
    {
      question: "მაღაზიაში ახალი ნივთის შესაძენად თქვენთვის გადამწყვეტია:",
      options: [
        { text: "როგორ გამოიყურება ის ვიზუალურად — დიზაინი და ფერი.", type: "V" },
        { text: "კონსულტანტის რეკომენდაცია ან ჩემი მეგობრების აზრი, ვინც მირჩია.", type: "A" },
        { text: "ტექნიკური მახასიათებლებისა და მიმოხილვების წაკითხვა ინტერნეტში.", type: "R" },
        { text: "მისი ხელში დაჭერა, შეხება, დატესტვა და ხარისხის შეგრძნება.", type: "K" }
      ]
    },
    {
      question: "როდესაც რამე გავიწყდებათ, როგორ ცდილობთ მის გახსენებას?",
      options: [
        { text: "გონებაში წარმოვიდგენ იმ ადგილს ან გვერდს, სადაც ეს ეწერა.", type: "V" },
        { text: "გონებაში ვიმეორებ ხმებს, სიტყვებს ან საუბარს, რომელიც ამ თემას ეხებოდა.", type: "A" },
        { text: "ვცდილობ ფურცელზე ჩამოვწერო სიტყვები ან აზრები, სანამ სწორს არ მივაგნებ.", type: "R" },
        { text: "ვიხსენებ ფიზიკურ ქმედებას ან ჟესტს, რომელსაც ამ დროს ვაკეთებდი.", type: "K" }
      ]
    }
  ];

  let currentQuestionIndex = 0;
  let quizScores = { V: 0, A: 0, R: 0, K: 0 };

  const styleResults = {
    V: {
      name: "ვიზუალური (Visual)",
      desc: "თქვენ საუკეთესოდ ითვისებთ ინფორმაციას მაშინ, როდესაც ხედავთ მას. გრაფიკები, სქემები, ფერები და ვიზუალური ილუსტრაციები თქვენი საუკეთესო დამხმარეა სწავლისას.",
      tips: [
        "გამოიყენეთ გონებრივი რუკები (Mind Maps) თემებს შორის კავშირების დასანახად.",
        "მონიშნეთ კონსპექტები ფერადი მარკერებით (მაგ. ყვითელი მთავარი იდეისთვის, მწვანე განმარტებისთვის).",
        "წიგნის კითხვისას ყურადღება მიაქციეთ ილუსტრაციებს, ცხრილებსა და დიაგრამებს.",
        "სწავლისას ჩაანაცვლეთ გრძელი ტექსტები მარტივი სქემებითა და ფიგურებით."
      ]
    },
    A: {
      name: "აუდიტორიული (Auditory)",
      desc: "თქვენთვის საუკეთესოა ინფორმაციის მოსმენა და ზეპირი განხილვა. ლექციები, პოდკასტები, დისკუსიები და მასალის ხმამაღლა გამეორება წარმატების გარანტიაა.",
      tips: [
        "ჩაიწერეთ ლექციები ტელეფონით და მოუსმინეთ ტრანსპორტით მგზავრობისას ან სეირნობისას.",
        "რთული მასალის შესწავლისას წაიკითხეთ ტექსტები ხმამაღლა საკუთარი თავისთვის.",
        "შექმენით სასწავლო ჯგუფები მეგობრებთან ერთად მასალის განსახილველად და ასახსნელად.",
        "გამოიყენეთ რიტმები, რითმები ან ასოციაციური ხმები ტერმინების დასამახსოვრებლად."
      ]
    },
    R: {
      name: "წერა-კითხვაზე ორიენტირებული (Read / Write)",
      desc: "თქვენ ინფორმაციას ყველაზე კარგად ითვისებთ ტექსტური ფორმით. წიგნების კითხვა, საკუთარი სიტყვებით კონსპექტირება და სიების წერა თქვენი უმთავრესი იარაღია.",
      tips: [
        "გადაწერეთ სახელმძღვანელოს რთული თავები საკუთარი სიტყვებით მოკლე შინაარსებად.",
        "შექმენით ლექსიკონები, ტერმინების განმარტებების სიები და ბარათები ტექსტით.",
        "წაიკითხეთ დამატებითი სტატიები, ბლოგები და სახელმძღვანელოები იმავე თემაზე.",
        "წერილობით ჩამოაყალიბეთ პასუხები კითხვებზე მასალის წაკითხვის შემდეგ."
      ]
    },
    K: {
      name: "კინესთეტიკური (Kinesthetic)",
      desc: "თქვენ საუკეთესოდ სწავლობთ პრაქტიკული მოქმედებით, შეხებით, მოძრაობითა და საკუთარი გამოცდილებით. რეალური მაგალითები და აქტიურობა უმნიშვნელოვანესია.",
      tips: [
        "სწავლის პროცესში გამოიყენეთ ფიზიკური ბარათები (Flashcards) და აურიეთ ისინი ხელით.",
        "შეეცადეთ მასალა დაუკავშიროთ რეალურ ცხოვრებისეულ მაგალითებსა და ქმედებებს.",
        "ისწავლეთ მოძრაობაში — იარეთ ოთახში კონსპექტების კითხვისას ან საკუთარი თავისთვის ახსნისას.",
        "გააკეთეთ ხშირი, მაგრამ მოკლე შესვენებები. 25-წუთიანი ფოკუსის შემდეგ აუცილებლად იმოძრავეთ."
      ]
    }
  };

  function startQuiz() {
    quizStartScreen.style.display = 'none';
    quizCounter.style.display = 'block';
    quizProgressBar.style.display = 'block';
    quizQuestionText.style.display = 'block';
    quizOptions.style.display = 'flex';
    quizResultScreen.style.display = 'none';
    
    currentQuestionIndex = 0;
    quizScores = { V: 0, A: 0, R: 0, K: 0 };
    showQuestion();
  }

  function showQuestion() {
    const q = questions[currentQuestionIndex];
    quizCounter.textContent = `კითხვა ${currentQuestionIndex + 1} / ${questions.length}`;
    quizQuestionText.textContent = q.question;
    
    // Update progress bar
    const progressPercent = ((currentQuestionIndex) / questions.length) * 100;
    quizProgressFill.style.width = `${progressPercent}%`;

    quizOptions.innerHTML = '';
    
    const optionLetters = ['A', 'B', 'C', 'D'];
    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.innerHTML = `
        <span class="quiz-option-letter">${optionLetters[idx]}</span>
        <span>${opt.text}</span>
      `;
      btn.addEventListener('click', () => handleOptionClick(opt.type));
      quizOptions.appendChild(btn);
    });
  }

  function handleOptionClick(type) {
    quizScores[type]++;
    currentQuestionIndex++;

    if (currentQuestionIndex < questions.length) {
      showQuestion();
    } else {
      showResults();
    }
  }

  function showResults() {
    quizCounter.style.display = 'none';
    quizProgressBar.style.display = 'none';
    quizQuestionText.style.display = 'none';
    quizOptions.style.display = 'none';
    quizResultScreen.style.display = 'block';

    // Find highest score key
    let highestScoreType = 'V';
    let maxVal = -1;
    for (const key in quizScores) {
      if (quizScores[key] > maxVal) {
        maxVal = quizScores[key];
        highestScoreType = key;
      }
    }

    const result = styleResults[highestScoreType];
    resultTypeBadge.textContent = result.name;
    resultDesc.textContent = result.desc;
    
    resultTipsList.innerHTML = '';
    result.tips.forEach(tip => {
      const li = document.createElement('li');
      li.textContent = tip;
      resultTipsList.appendChild(li);
    });
  }

  startQuizBtn.addEventListener('click', startQuiz);
  restartQuizBtn.addEventListener('click', startQuiz);


  /* ==========================================================================
     6. FAQ Accordion
     ========================================================================== */
  const faqHeaders = document.querySelectorAll('.faq-header');

  faqHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const content = item.querySelector('.faq-content');
      
      const isActive = item.classList.contains('active');
      
      // Close all other items
      document.querySelectorAll('.faq-item').forEach(otherItem => {
        otherItem.classList.remove('active');
        otherItem.querySelector('.faq-content').style.maxHeight = null;
      });

      if (!isActive) {
        item.classList.add('active');
        content.style.maxHeight = content.scrollHeight + 'px';
      } else {
        item.classList.remove('active');
        content.style.maxHeight = null;
      }
    });
  });


  /* ==========================================================================
     7. Contact Form Validation & Submission
     ========================================================================== */
  const contactForm = document.getElementById('contactForm');
  const formSuccessMessage = document.getElementById('formSuccessMessage');

  const nameInput = document.getElementById('formName');
  const emailInput = document.getElementById('formEmail');
  const msgInput = document.getElementById('formMsg');

  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const msgError = document.getElementById('msgError');

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  }

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    let isValid = true;

    // Validate Name
    if (nameInput.value.trim() === '') {
      nameError.style.display = 'block';
      nameInput.style.borderColor = 'var(--danger)';
      isValid = false;
    } else {
      nameError.style.display = 'none';
      nameInput.style.borderColor = 'var(--border-color)';
    }

    // Validate Email
    if (emailInput.value.trim() === '' || !validateEmail(emailInput.value.trim())) {
      emailError.style.display = 'block';
      emailInput.style.borderColor = 'var(--danger)';
      isValid = false;
    } else {
      emailError.style.display = 'none';
      emailInput.style.borderColor = 'var(--border-color)';
    }

    // Validate Message
    if (msgInput.value.trim() === '') {
      msgError.style.display = 'block';
      msgInput.style.borderColor = 'var(--danger)';
      isValid = false;
    } else {
      msgError.style.display = 'none';
      msgInput.style.borderColor = 'var(--border-color)';
    }

    // If form is valid, trigger success transition
    if (isValid) {
      contactForm.style.display = 'none';
      formSuccessMessage.style.display = 'block';
      
      // Clear inputs for future use
      nameInput.value = '';
      emailInput.value = '';
      msgInput.value = '';
    }
  });

});
