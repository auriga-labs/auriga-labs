/* =============================================================
   Auriga Labs — ブランディングページ 挙動
   1. 星空 canvas（まばたき・マウスパララックス・流れ星）
   2. スクロールリビール（IntersectionObserver）
   3. 星図の星 ⇔ プロダクトカードのホバー連動
   姉妹アプリと同じく素の JavaScript（IIFE 単一モジュール）。
   ============================================================= */
(() => {
    'use strict';

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ===== 1. 星空 canvas ===== */
    const sky = document.getElementById('sky');
    if (sky) {
        const ctx = sky.getContext('2d');
        let stars = [];
        let width = 0, height = 0, dpr = 1;

        // マウスパララックス（目標値へゆっくり追従させる）
        let mx = 0, my = 0;        // 現在のオフセット
        let tx = 0, ty = 0;        // 目標オフセット

        // 流れ星（常に 0 or 1 個だけ）
        let meteor = null;
        let nextMeteorAt = performance.now() + 6000 + Math.random() * 8000;

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            sky.width = width * dpr;
            sky.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            seed();
        }

        // 星を撒き直す（画面サイズに比例した個数・3 層の奥行き）
        function seed() {
            const count = Math.round((width * height) / 9000); // 約 200 個 @ FHD
            stars = Array.from({ length: count }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                z: 0.3 + Math.random() * 0.7,              // 奥行き（パララックス係数）
                r: 0.4 + Math.random() * 1.3,              // 半径
                p: Math.random() * Math.PI * 2,            // まばたき位相
                s: 0.5 + Math.random() * 1.5,              // まばたき速度
                // ほんのり色づく星を 1 割ほど混ぜる（ブランドカラー）
                c: Math.random() < 0.1
                    ? ['#FFD93B', '#8F7BFF', '#4FB3D9', '#FF8FAB'][Math.floor(Math.random() * 4)]
                    : '#E7EAF0',
            }));
        }

        function spawnMeteor() {
            const fromX = width * (0.2 + Math.random() * 0.7);
            meteor = {
                x: fromX,
                y: -20,
                vx: -(2 + Math.random() * 2),   // 左下へ流れる
                vy: 3 + Math.random() * 2,
                life: 1,
            };
        }

        function draw(now) {
            ctx.clearRect(0, 0, width, height);

            // パララックスをイージングで追従
            mx += (tx - mx) * 0.05;
            my += (ty - my) * 0.05;

            for (const st of stars) {
                const tw = reducedMotion
                    ? 0.75
                    : 0.55 + 0.45 * Math.sin(st.p + now * 0.001 * st.s);
                ctx.globalAlpha = tw * st.z;
                ctx.fillStyle = st.c;
                ctx.beginPath();
                ctx.arc(st.x + mx * st.z, st.y + my * st.z, st.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            // 流れ星
            if (!reducedMotion) {
                if (meteor) {
                    meteor.x += meteor.vx;
                    meteor.y += meteor.vy;
                    meteor.life -= 0.012;
                    if (meteor.life <= 0 || meteor.y > height + 40) {
                        meteor = null;
                        nextMeteorAt = now + 8000 + Math.random() * 10000;
                    } else {
                        const tail = 14; // 尾の長さ（フレーム換算）
                        const grad = ctx.createLinearGradient(
                            meteor.x, meteor.y,
                            meteor.x - meteor.vx * tail, meteor.y - meteor.vy * tail
                        );
                        grad.addColorStop(0, `rgba(231, 234, 240, ${0.9 * meteor.life})`);
                        grad.addColorStop(1, 'rgba(231, 234, 240, 0)');
                        ctx.strokeStyle = grad;
                        ctx.lineWidth = 1.5;
                        ctx.beginPath();
                        ctx.moveTo(meteor.x, meteor.y);
                        ctx.lineTo(meteor.x - meteor.vx * tail, meteor.y - meteor.vy * tail);
                        ctx.stroke();
                    }
                } else if (now > nextMeteorAt) {
                    spawnMeteor();
                }
            }

            if (!reducedMotion) requestAnimationFrame(draw);
        }

        window.addEventListener('resize', resize);
        window.addEventListener('pointermove', (e) => {
            // 画面中心からのずれを ±8px のパララックスに変換
            tx = ((e.clientX / width) - 0.5) * -16;
            ty = ((e.clientY / height) - 0.5) * -16;
        }, { passive: true });

        resize();
        // モーション低減時は静止画を 1 枚だけ描く
        if (reducedMotion) draw(0);
        else requestAnimationFrame(draw);
    }

    /* ===== 2. スクロールリビール ===== */
    const revealTargets = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !reducedMotion) {
        const io = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-in');
                    io.unobserve(entry.target);
                }
            }
        }, { threshold: 0.15 });
        revealTargets.forEach((el) => io.observe(el));
    } else {
        revealTargets.forEach((el) => el.classList.add('is-in'));
    }

    /* ===== 3. 星図 ⇔ カードのホバー連動 ===== */
    // 星に触れると対応カードが灯り、カードに触れると星が瞬く。
    for (const star of document.querySelectorAll('.star[data-product]')) {
        const card = document.getElementById(star.dataset.product);
        if (!card) continue;

        const link = (on) => {
            card.classList.toggle('is-hot', on);
            star.classList.toggle('is-hot', on);
        };
        star.addEventListener('pointerenter', () => link(true));
        star.addEventListener('pointerleave', () => link(false));
        star.addEventListener('focus', () => link(true));
        star.addEventListener('blur', () => link(false));
        card.addEventListener('pointerenter', () => link(true));
        card.addEventListener('pointerleave', () => link(false));
    }

    /* ===== フッターの年号 ===== */
    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
})();
