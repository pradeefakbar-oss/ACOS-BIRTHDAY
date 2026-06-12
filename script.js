const pages = Array.from(document.querySelectorAll('.page'));
const nextButtons = Array.from(document.querySelectorAll('.next-btn'));
const prevBtn = document.getElementById('prevBtn');
const nextNavBtn = document.getElementById('nextBtn');
const surpriseBtn = document.getElementById('surpriseBtn');
const countdownEl = document.getElementById('countdown');
const loader = document.getElementById('loader');
const particlesContainer = document.getElementById('particles');
const starsContainer = document.getElementById('stars');
const heartsContainer = document.getElementById('hearts');
const confettiContainer = document.getElementById('confetti');
const canvas = document.getElementById('fireworks');
const ctx = canvas.getContext('2d');

let currentPage = 0;
let countdownStarted = false;
let fireworksActive = false;
let fireworksInterval = null;
let animationFrameId = null;

const pageCount = pages.length;
const premiumPageIndex = pageCount - 1;

const random = (min, max) => Math.random() * (max - min) + min;
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

function showPage(index) {
    currentPage = clamp(index, 0, pageCount - 1);

    pages.forEach((page, idx) => {
        page.classList.toggle('active', idx === currentPage);
    });

    prevBtn.disabled = currentPage === 0;
    nextNavBtn.disabled = currentPage === pageCount - 1;

    if (currentPage === 8 && !countdownStarted) {
        startCountdown();
    }
}

function goToPage(index) {
    showPage(index);
}

function nextPage() {
    if (currentPage < pageCount - 1) {
        goToPage(currentPage + 1);
    }
}

function prevPage() {
    if (currentPage > 0) {
        goToPage(currentPage - 1);
    }
}

function startCountdown() {
    countdownStarted = true;
    let value = 3;
    countdownEl.textContent = value;
    countdownEl.style.transform = 'scale(1.2)';

    const tick = () => {
        if (value > 1) {
            value -= 1;
            countdownEl.textContent = value;
            countdownEl.style.opacity = '0';
            countdownEl.style.transform = 'scale(0.85)';

            setTimeout(() => {
                countdownEl.style.opacity = '1';
                countdownEl.style.transform = 'scale(1.2)';
            }, 100);

            setTimeout(tick, 900);
        } else {
            countdownEl.textContent = '1';
            setTimeout(() => {
                countdownEl.textContent = '✨ Ready ✨';
                const revealButton = pages[8].querySelector('.next-btn');
                if (revealButton) {
                    revealButton.textContent = 'Reveal Surprise 🎆';
                }
            }, 800);
        }
    };

    setTimeout(() => {
        tick();
    }, 1000);
}

function createStar() {
    const star = document.createElement('div');
    star.className = 'star';
    const size = random(2, 4);
    const x = random(2, 98);
    const y = random(2, 75);
    const duration = random(3, 6);
    const driftDuration = random(12, 22);

    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${x}%`;
    star.style.top = `${y}%`;
    star.style.animation = `twinkle ${duration}s infinite ease-in-out, drift ${driftDuration}s infinite ease-in-out`;

    starsContainer.appendChild(star);
}

function createParticle() {
    const particle = document.createElement('div');
    particle.className = 'particle';
    const size = random(6, 12);
    const left = random(5, 95);
    const top = random(10, 90);
    const duration = random(5, 10);
    const delay = random(0, 2);
    const opacity = random(0.65, 0.9);

    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${left}%`;
    particle.style.top = `${top}%`;
    particle.style.opacity = opacity;
    particle.style.animationDuration = `${duration}s`;
    particle.style.animationDelay = `${delay}s`;

    particlesContainer.appendChild(particle);
}

function spawnHeart() {
    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.textContent = '💙';

    const size = random(18, 45);
    const left = random(5, 95);
    const duration = random(7, 14);
    const delay = random(0, 3);

    heart.style.fontSize = `${size}px`;
    heart.style.left = `${left}%`;
    heart.style.animationDuration = `${duration}s`;
    heart.style.animationDelay = `${delay}s`;

    heartsContainer.appendChild(heart);

    heart.addEventListener('animationend', () => {
        heart.remove();
    });
}

function fillBackground() {
    for (let i = 0; i < 40; i += 1) {
        createStar();
    }

    for (let i = 0; i < 22; i += 1) {
        createParticle();
    }

    for (let i = 0; i < 6; i += 1) {
        spawnHeart();
    }

    setInterval(() => {
        spawnHeart();
    }, 900);
}

class Firework {
    constructor(x, y, targetY, hue) {
        this.x = x;
        this.y = y;
        this.startY = y;
        this.targetY = targetY;
        this.hue = hue;
        this.speed = random(5, 9);
        this.angle = random(-Math.PI / 4, Math.PI / 4);
        this.distance = this.startY - this.targetY;
        this.traveled = 0;
        this.trail = [];
    }

    update() {
        const vx = Math.cos(this.angle) * this.speed;
        const vy = -Math.sin(this.angle) * this.speed;

        this.x += vx;
        this.y += vy;
        this.traveled += Math.sqrt(vx * vx + vy * vy);

        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 8) this.trail.shift();

        return this.y <= this.targetY || this.traveled >= this.distance;
    }

    draw() {
        ctx.beginPath();
        ctx.strokeStyle = `hsl(${this.hue}, 100%, 75%)`;
        ctx.lineWidth = 2;
        ctx.moveTo(this.x, this.y);
        const last = this.trail[0];
        if (last) ctx.lineTo(last.x, last.y);
        ctx.stroke();
    }
}

class FireworkParticle {
    constructor(x, y, hue) {
        this.x = x;
        this.y = y;
        this.hue = hue;
        this.speed = random(2, 7);
        this.angle = random(0, Math.PI * 2);
        this.gravity = 0.15;
        this.alpha = 1;
        this.decay = random(0.015, 0.025);
    }

    update() {
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed + this.gravity;
        this.alpha -= this.decay;
        return this.alpha <= 0;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.fillStyle = `hsl(${this.hue}, 100%, 75%)`;
        ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

const fireworks = [];
const particles = [];

function launchFirework() {
    const x = random(100, canvas.width - 100);
    const y = canvas.height;
    const targetY = random(canvas.height * 0.2, canvas.height * 0.45);
    const hue = random(0, 360);

    fireworks.push(new Firework(x, y, targetY, hue));
}

function createExplosion(x, y, hue) {
    const count = 28;
    for (let i = 0; i < count; i += 1) {
        particles.push(new FireworkParticle(x, y, hue));
    }
}

function animateFireworks() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'lighter';

    fireworks.forEach((firework, index) => {
        firework.draw();
        if (firework.update()) {
            createExplosion(firework.x, firework.y, firework.hue);
            fireworks.splice(index, 1);
        }
    });

    particles.forEach((particle, index) => {
        particle.draw();
        if (particle.update()) {
            particles.splice(index, 1);
        }
    });

    animationFrameId = requestAnimationFrame(animateFireworks);
}

function startFireworks() {
    if (fireworksActive) return;
    fireworksActive = true;
    resizeCanvas();
    animateFireworks();
    fireworksInterval = setInterval(launchFirework, 450);
    setTimeout(stopFireworks, 9000);
}

function stopFireworks() {
    fireworksActive = false;
    clearInterval(fireworksInterval);
    setTimeout(() => {
        cancelAnimationFrame(animationFrameId);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }, 600);
}

function createConfetti() {
    const colors = ['#ffd166', '#06d6a0', '#ef476f', '#118ab2', '#073b4c', '#ff9a8d'];
    const count = 120;

    for (let i = 0; i < count; i += 1) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.backgroundColor = colors[Math.floor(random(0, colors.length))];
        piece.style.left = `${random(0, 100)}%`;
        piece.style.top = `${random(-15, 0)}vh`;
        piece.style.width = `${random(6, 12)}px`;
        piece.style.height = `${random(10, 18)}px`;
        piece.style.animationDuration = `${random(4, 7)}s`;
        piece.style.animationDelay = `${random(0, 1.5)}s`;
        piece.style.transform = `rotate(${random(0, 360)}deg)`;

        confettiContainer.appendChild(piece);

        setTimeout(() => {
            piece.remove();
        }, 8500);
    }
}

function triggerPremiumSurprise() {
    createConfetti();
    startFireworks();
    document.body.classList.add('premium-active');
}

function hideLoader() {
    loader.style.opacity = '0';
    loader.style.pointerEvents = 'none';
    setTimeout(() => {
        loader.style.display = 'none';
    }, 800);
}

function init() {
    resizeCanvas();
    fillBackground();
    showPage(0);

    nextButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (currentPage === 8) {
                goToPage(9);
                return;
            }
            nextPage();
        });
    });

    prevBtn.addEventListener('click', prevPage);
    nextNavBtn.addEventListener('click', nextPage);

    surpriseBtn.addEventListener('click', () => {
        goToPage(premiumPageIndex);
        triggerPremiumSurprise();
    });

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('load', () => {
        setTimeout(() => {
            hideLoader();
        }, 1800);
    });
}

init();
