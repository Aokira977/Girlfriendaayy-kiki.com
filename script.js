/* ==========================================================================
   STATE MANAGEMENT & DATA
   ========================================================================== */
const state = {
    currentTrackIndex: 0,
    isPlaying: false,
    currentQuestionIndex: 0
};

// Playlist Audio dengan Link MP3 CDN yang Stabil & Tidak Tertahan CORS
const playlist = [
    { 
        title: "Until I Found You", 
        artist: "Stephen Sanchez", 
        // Menggunakan CDN MP3 yang pasti langsung terputar di browser
        src: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-112199.mp3" 
    }
];

// 10 Pertanyaan Hubungan
const questions = [
    "Di mana pertama kali kita kenalan?",
    "Apa makanan favorit kita waktu bareng?",
    "Siapa yang biasanya lebih sering ngambek?",
    "Momen paling lucu menurut kamu?",
    "Kalau bisa mengulang satu hari bersama, hari apa?",
    "Apa hal yang paling kamu suka dari aku?",
    "Apa hal kecil yang bikin kamu senyum kalau ingat aku?",
    "Kalau kita liburan, pengen kemana?",
    "Kalau suatu saat kita jauh, apa yang akan kamu lakukan?",
    "Setelah semua yang kita lewati, apa harapan kamu buat kita?"
];

const fortuneQuotes = [
    "Bersamamu, rumah bukan lagi tentang tempat, tapi tentang siapa.",
    "Setiap senyumanmu adalah alasan terbaikku bersyukur hari ini.",
    "Mencintaimu adalah keputusan paling mudah yang pernah kubuat.",
    "Kamu adalah bait favorit dalam puisi hidupku.",
    "Dunia mungkin bising, tapi bersamamu semuanya terasa tenang.",
    "Jika aku harus memilih lagi, aku akan tetap memilihmu. Tanpa ragu.",
    "Terima kasih sudah menjadi bagian terindah dari perjalananku.",
    "Kamu bukan sekadar pasangan, kamu adalah tempat teramanku."
];

const typingTexts = [
    "Hai Kiki...",
    "Mungkin website ini sederhana.",
    "Tapi semua halaman di dalamnya dibuat khusus buat kamu.",
    "Semoga kamu suka yaa.",
    "Happy Girlfriend Day 💜"
];

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
    initParticles();
    initCursorGlow();
    initCountdown();
    setupLoadingScreen();
    renderQuestion();
    setupMusicPlayer(); // Inisialisasi event player musik
});

// Particles System
function initParticles() {
    const canvas = document.getElementById("particleCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let particles = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + 20;
            this.size = Math.random() * 15 + 8;
            this.speedY = Math.random() * 1.5 + 0.5;
            this.speedX = Math.sin(Math.random() * Math.PI) * 0.5;
            this.opacity = Math.random() * 0.7 + 0.3;
            this.char = ["💜", "💖", "✨", "🌸", "⭐"][Math.floor(Math.random() * 5)];
        }
        update() {
            this.y -= this.speedY;
            this.x += this.speedX;
            if (this.y < -20) this.reset();
        }
        draw() {
            ctx.globalAlpha = this.opacity;
            ctx.font = `${this.size}px Arial`;
            ctx.fillText(this.char, this.x, this.y);
        }
    }

    for (let i = 0; i < 40; i++) particles.push(new Particle());

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animate);
    }
    animate();
}

function initCursorGlow() {
    const glow = document.getElementById("cursorGlow");
    if (!glow) return;
    document.addEventListener("mousemove", (e) => {
        glow.style.left = `${e.clientX}px`;
        glow.style.top = `${e.clientY}px`;
    });
}

/* ==========================================================================
   OPENING & LOADING
   ========================================================================== */
function setupLoadingScreen() {
    setTimeout(() => {
        const btn = document.getElementById("openHeartBtn");
        if (btn) btn.classList.remove("hidden");
    }, 1200);

    const openHeartBtn = document.getElementById("openHeartBtn");
    if (openHeartBtn) {
        openHeartBtn.addEventListener("click", () => {
            const doorLeft = document.querySelector(".door-left");
            const doorRight = document.querySelector(".door-right");
            if (doorLeft) doorLeft.classList.add("door-open-left");
            if (doorRight) doorRight.classList.add("door-open-right");
            
            setTimeout(() => {
                document.getElementById("loadingScreen").style.display = "none";
                document.getElementById("mainApp").classList.remove("hidden");
                
                // Muter lagu begitu tombol dibuka
                playMusic();
                startTypingEffect();
            }, 800);
        });
    }
}

/* ==========================================================================
   MUSIC PLAYER CONTROLLER (FIXED PLAY/PAUSE LOGIC)
   ========================================================================== */
const audio = document.getElementById("audioElement");
const playPauseBtn = document.getElementById("playPauseBtn");

function setupMusicPlayer() {
    if (!audio || !playPauseBtn) return;

    // Pasang src awal
    audio.src = playlist[0].src;

    // Klik tombol Play / Pause
    playPauseBtn.addEventListener("click", () => {
        if (audio.paused) {
            playMusic();
        } else {
            pauseMusic();
        }
    });

    // Event listener bawaan audio HTML5 (Mencegah tombol gak sinkron!)
    audio.addEventListener("play", () => {
        state.isPlaying = true;
        playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    });

    audio.addEventListener("pause", () => {
        state.isPlaying = false;
        playPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
    });

    // Progress bar otomatis berjalan
    audio.addEventListener("timeupdate", () => {
        const progressBar = document.getElementById("progressBar");
        if (progressBar && audio.duration) {
            const progress = (audio.currentTime / audio.duration) * 100;
            progressBar.style.width = `${progress}%`;
        }
    });

    // Volume Slider
    const volumeSlider = document.getElementById("volumeSlider");
    if (volumeSlider) {
        volumeSlider.addEventListener("input", (e) => {
            audio.volume = e.target.value;
        });
    }
}

function playMusic() {
    if (!audio) return;
    audio.play().catch(err => {
        console.log("Play error:", err);
    });
}

function pauseMusic() {
    if (!audio) return;
    audio.pause();
}

/* ==========================================================================
   TYPING EFFECT
   ========================================================================== */
function startTypingEffect() {
    const el = document.getElementById("typingElement");
    if (!el) return;
    let lineIdx = 0, charIdx = 0;

    function type() {
        if (lineIdx < typingTexts.length) {
            if (charIdx < typingTexts[lineIdx].length) {
                el.innerHTML += typingTexts[lineIdx].charAt(charIdx);
                charIdx++;
                setTimeout(type, 50);
            } else {
                el.innerHTML += "<br>";
                lineIdx++;
                charIdx = 0;
                setTimeout(type, 500);
            }
        }
    }
    type();
}

/* ==========================================================================
   COUNTDOWN TIMER (1 AUGUST)
   ========================================================================== */
function initCountdown() {
    const targetDate = new Date("August 1, 2026 00:00:00").getTime();

    setInterval(() => {
        const now = new Date().getTime();
        const diff = targetDate - now;

        const timerEl = document.getElementById("countdownTimer");
        if (!timerEl) return;

        if (diff <= 0) {
            timerEl.innerHTML = "<h3 class='gradient-text'>Happy Girlfriend Day Kiki! 💜</h3>";
            return;
        }

        const days = document.getElementById("days");
        const hours = document.getElementById("hours");
        const minutes = document.getElementById("minutes");
        const seconds = document.getElementById("seconds");

        if (days) days.innerText = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0');
        if (hours) hours.innerText = String(Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
        if (minutes) minutes.innerText = String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
        if (seconds) seconds.innerText = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');
    }, 1000);
}

/* ==========================================================================
   10 QUESTIONS WIZARD
   ========================================================================== */
function renderQuestion() {
    const container = document.getElementById("questionContainer");
    if (!container) return;

    const qText = questions[state.currentQuestionIndex];
    
    container.innerHTML = `
        <h3 style="margin-bottom: 15px;">${qText}</h3>
        <textarea id="answerInput" class="glass-card" style="width:100%; height:100px; padding:12px; color:white; border-radius:12px;" placeholder="Tulis jawaban manis kamu di sini..."></textarea>
    `;

    const qStep = document.getElementById("questionStep");
    const qProgress = document.getElementById("wizardProgress");
    const prevBtn = document.getElementById("prevQBtn");

    if (qStep) qStep.innerText = `Question ${state.currentQuestionIndex + 1} of 10`;
    if (qProgress) qProgress.style.width = `${((state.currentQuestionIndex + 1) / 10) * 100}%`;
    if (prevBtn) prevBtn.disabled = state.currentQuestionIndex === 0;
}

const nextQBtn = document.getElementById("nextQBtn");
if (nextQBtn) {
    nextQBtn.addEventListener("click", () => {
        if (state.currentQuestionIndex < questions.length - 1) {
            state.currentQuestionIndex++;
            renderQuestion();
        } else {
            showPopup("Terima Kasih 💜", "Terima kasih sudah menjawab semuanya!");
        }
    });
}

const prevQBtn = document.getElementById("prevQBtn");
if (prevQBtn) {
    prevQBtn.addEventListener("click", () => {
        if (state.currentQuestionIndex > 0) {
            state.currentQuestionIndex--;
            renderQuestion();
        }
    });
}

/* ==========================================================================
   INTERACTIVE FEATURES
   ========================================================================== */
function openMemoryBox() {
    showPopup("Memory Box 🎁", "Ingatkah saat pertama kali kita tertawa lepas bareng? Itu salah satu momen favoritku!");
}

function generateFortuneQuote() {
    const randomQuote = fortuneQuotes[Math.floor(Math.random() * fortuneQuotes.length)];
    const display = document.getElementById("quoteDisplay");
    if (display) display.innerText = `"${randomQuote}"`;
}

function startLoveMeter() {
    const fill = document.getElementById("meterFill");
    const text = document.getElementById("meterPercent");
    if (!fill || !text) return;

    let percent = 0;
    const interval = setInterval(() => {
        percent += 2;
        fill.style.width = `${percent}%`;
        text.innerText = `${percent}%`;
        if (percent >= 100) {
            clearInterval(interval);
            showPopup("Love Meter", "100% Perfect Match! 💜");
        }
    }, 20);
}

function triggerSecretMessage() {
    showPopup("Secret Message 🤫", "I Love You So Much, Kiki! 💜");
}

/* ==========================================================================
   MODAL UTILITIES
   ========================================================================== */
function openFullscreen(card) {
    const img = card.querySelector("img");
    if (img) {
        document.getElementById("modalImg").src = img.src;
        document.getElementById("photoModal").classList.add("active");
    }
}

function closeFullscreen() {
    document.getElementById("photoModal").classList.remove("active");
}

function showPopup(title, content) {
    document.getElementById("popupTitle").innerText = title;
    document.getElementById("popupContent").innerText = content;
    document.getElementById("popupModal").classList.add("active");
}

function closePopup() {
    document.getElementById("popupModal").classList.remove("active");
}

function triggerFireworks() {
    showPopup("Fireworks! 🎆", "Selamat Hari Girlfriend Day, Kiki! 💜");
}

