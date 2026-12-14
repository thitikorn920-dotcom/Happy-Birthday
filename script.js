// =====================================================================
//  ✏️ ตั้งค่าตรงนี้ (แก้แค่ส่วนนี้ก็พอ ข้างล่างไม่ต้องแตะ)
// =====================================================================

// วัน-เวลาเป้าหมายสำหรับนับถอยหลัง  รูปแบบ: 'ปี-เดือน-วันTชั่วโมง:นาที:วินาที+07:00'
const TARGET_DATE = '2026-12-15T00:00:00+07:00';

// ความดังเพลงพื้นหลัง 0 ถึง 1 (0.5 = ครึ่งหนึ่ง)
const MUSIC_VOLUME = 0.6;

// =====================================================================

document.addEventListener('DOMContentLoaded', function () {

    // --- ตัวนับเวลาถอยหลัง + ล็อคหน้าเปิดของขวัญ ---
    const targetDate = new Date(TARGET_DATE);
    const countdownElement = document.getElementById('countdown');
    const lockStatus = document.getElementById('lock-status');
    const lockCountdown = document.getElementById('lock-countdown');
    const overlay = document.getElementById('intro-overlay');
    const openBtn = document.getElementById('open-gift-btn');

    let countdownTimer = null;
    function updateCountdown() {
        const diff = targetDate - new Date();
        if (diff <= 0) {
            if (countdownElement) {
                countdownElement.innerHTML = '🎉 สุขสันต์วันเกิดนะ baifern! ถึงวันเกิดเธอแล้ว 💖';
            }
            if (lockStatus) lockStatus.textContent = 'ถึงเวลาแล้ว! กดเปิดของขวัญได้เลย 🎉';
            if (lockCountdown) lockCountdown.textContent = '';
            if (openBtn) {
                openBtn.disabled = false;
                openBtn.textContent = 'แตะเพื่อเปิด 🎁';
                openBtn.classList.remove('opacity-60', 'cursor-not-allowed');
                openBtn.classList.add('hover:scale-105');
            }
            if (countdownTimer) clearInterval(countdownTimer);
            return;
        }

        if (overlay) document.body.style.overflow = 'hidden';

        const totalSeconds = Math.floor(diff / 1000);
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        const text = `${days} วัน ${hours} ชั่วโมง ${minutes} นาที ${seconds} วินาที`;
        if (countdownElement) countdownElement.innerHTML = text;
        if (lockStatus) lockStatus.textContent = 'ของขวัญชิ้นนี้จะเปิดได้เมื่อถึงวันที่ 15 ธ.ค. เวลา 00:00 น. 🎂';
        if (lockCountdown) lockCountdown.textContent = text;
    }
    if (countdownElement || lockCountdown) {
        updateCountdown();
        countdownTimer = setInterval(updateCountdown, 1000);
    }

    // --- แอนิเมชันตอนเลื่อนหน้า ---
    AOS.init({
        duration: 800,
        once: true,
    });

    // --- แกลเลอรีรูป (กดแล้วขยาย) ---
    lightGallery(document.getElementById('lightgallery'), {
        speed: 500,
        download: false
    });

    // --- ปุ่มเลื่อนการ์ดซ้าย/ขวา ---
    const scroller = document.getElementById('hall-of-fame-scroller');
    const scrollLeftBtn = document.getElementById('scroll-left-btn');
    const scrollRightBtn = document.getElementById('scroll-right-btn');
    if (scroller && scrollLeftBtn && scrollRightBtn) {
        const step = () => {
            const card = scroller.querySelector('.snap-center');
            return card.offsetWidth + parseInt(getComputedStyle(card.parentElement).gap || 0);
        };
        scrollRightBtn.addEventListener('click', () => scroller.scrollBy({ left: step(), behavior: 'smooth' }));
        scrollLeftBtn.addEventListener('click', () => scroller.scrollBy({ left: -step(), behavior: 'smooth' }));
    }

    // --- รูปที่ยังไม่ได้ใส่ไฟล์: โชว์กล่อง "ใส่รูปตรงนี้" แทนรูปแตก ---
    const placeholder = (name) =>
        'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">
               <rect width="100%" height="100%" fill="#FFE4EC"/>
               <text x="50%" y="45%" font-size="48" text-anchor="middle" fill="#E75480" font-family="sans-serif">📷 ใส่รูปตรงนี้</text>
               <text x="50%" y="58%" font-size="30" text-anchor="middle" fill="#B04A6A" font-family="sans-serif">${name}</text>
             </svg>`);
    document.querySelectorAll('img').forEach((img) => {
        const showPlaceholder = () => {
            if (img.dataset.placeholder) return;
            img.dataset.placeholder = '1';
            const name = img.getAttribute('src');
            img.src = placeholder(name);
            const link = img.closest('a');
            if (link) link.href = img.src;
        };
        img.addEventListener('error', showPlaceholder);
        if (img.complete && img.naturalWidth === 0) showPlaceholder();
    });

    // --- วิดีโอที่ยังไม่ได้ใส่ไฟล์: โชว์ข้อความบอก ---
    document.querySelectorAll('.video-card video').forEach((video) => {
        const sources = video.querySelectorAll('source');
        const last = sources[sources.length - 1] || video;
        last.addEventListener('error', () => {
            const src = (sources[0] && sources[0].getAttribute('src')) || video.getAttribute('src');
            const box = document.createElement('div');
            box.className = 'video-missing';
            box.innerHTML = `🎬 ใส่วิดีโอตรงนี้<br><small>${src}</small>`;
            video.replaceWith(box);
        });
    });

    // =================================================================
    //  เพลงพื้นหลัง
    // =================================================================
    const music = document.getElementById('bg-music');
    const musicBtn = document.getElementById('music-toggle');
    let musicWanted = true;       // ผู้ใช้อยากให้เพลงเล่นไหม (กดปุ่มปิดแล้วจะเป็น false)
    let pausedForVideo = false;   // หยุดเพราะมีวิดีโอเล่นอยู่

    if (music) music.volume = MUSIC_VOLUME;

    function refreshMusicBtn() {
        if (!musicBtn) return;
        const playing = music && !music.paused;
        musicBtn.classList.toggle('is-playing', playing);
        musicBtn.textContent = playing ? '🎵' : '🔇';
    }

    function playMusic() {
        if (!music) return;
        music.play().then(refreshMusicBtn).catch(refreshMusicBtn);
    }

    // หน้าจอ "แตะเพื่อเปิด" → ปิดหน้าจอแล้วเริ่มเพลง (เปิดได้เมื่อถึงเวลาเป้าหมายแล้ว)
    if (overlay && openBtn) {
        openBtn.addEventListener('click', () => {
            if (new Date() < targetDate) return;
            document.body.style.overflow = '';
            overlay.classList.add('hide');
            setTimeout(() => overlay.remove(), 800);
            playMusic();
        });
    }

    // ปุ่มเปิด/ปิดเพลง
    if (musicBtn && music) {
        musicBtn.addEventListener('click', () => {
            if (music.paused) {
                musicWanted = true;
                playMusic();
            } else {
                musicWanted = false;
                music.pause();
                refreshMusicBtn();
            }
        });
        music.addEventListener('play', refreshMusicBtn);
        music.addEventListener('pause', refreshMusicBtn);
        music.addEventListener('error', () => {
            musicBtn.title = 'ยังไม่ได้ใส่ไฟล์เพลง img/song.mp3';
            musicBtn.textContent = '🔇';
        });
    }

    // ตอนวิดีโอ (ที่มีเสียง) เล่น → หยุดเพลงไว้ก่อน, วิดีโอหยุด/จบ → เล่นเพลงต่อ
    document.querySelectorAll('.video-card video').forEach((video) => {
        video.addEventListener('play', () => {
            if (!video.muted && music && !music.paused) {
                music.pause();
                pausedForVideo = true;
            }
        });
        const resume = () => {
            if (pausedForVideo && musicWanted) {
                pausedForVideo = false;
                playMusic();
            }
        };
        video.addEventListener('pause', resume);
        video.addEventListener('ended', resume);
    });

    refreshMusicBtn();


    // =================================================================
    //  กลีบดอกไม้ร่วง (ไม่ต้องแก้)
    // =================================================================
    const canvas = document.getElementById('sakura-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let petals = [];
        const numPetals = 50;

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        function Petal() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height * 2 - canvas.height;
            this.w = 25 + Math.random() * 15;
            this.h = 20 + Math.random() * 10;
            this.opacity = this.w / 40;
            this.flip = Math.random();
            this.xSpeed = 1.5 + Math.random() * 2;
            this.ySpeed = 1 + Math.random() * 1;
            this.flipSpeed = Math.random() * 0.03;
        }

        Petal.prototype.draw = function () {
            if (this.y > canvas.height || this.x > canvas.width) {
                this.x = -this.w;
                this.y = Math.random() * canvas.height * 2 - canvas.height;
                this.xSpeed = 1.5 + Math.random() * 2;
                this.ySpeed = 1 + Math.random() * 1;
                this.flip = Math.random();
            }
            ctx.globalAlpha = this.opacity;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.bezierCurveTo(this.x + this.w / 2, this.y - this.h / 2, this.x + this.w, this.y, this.x + this.w / 2, this.y + this.h / 2);
            ctx.bezierCurveTo(this.x, this.y + this.h, this.x - this.w / 2, this.y, this.x, this.y);
            ctx.closePath();
            ctx.fillStyle = '#FFB7C5';
            ctx.fill();
        };

        Petal.prototype.update = function () {
            this.x += this.xSpeed;
            this.y += this.ySpeed;
            this.flip += this.flipSpeed;
            this.draw();
        };

        for (let i = 0; i < numPetals; i++) petals.push(new Petal());

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            petals.forEach((petal) => petal.update());
            requestAnimationFrame(animate);
        }
        animate();
    }
});
