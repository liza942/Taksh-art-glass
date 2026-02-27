document.addEventListener("DOMContentLoaded", () => {
    const btnGravity = document.getElementById("btn-gravity");
    const btnReset = document.getElementById("btn-reset");
    
    // Physics Engine State
    let isGravityActive = false;
    let physicsBodies = [];
    let animationFrameId = null;

    // Constants
    const GRAVITY = 0.5;
    const BOUNCE_FACTOR = 0.6;
    const FRICTION = 0.98;

    // Collect elements
    // We selected major parts that can fall
    const elementsToFall = document.querySelectorAll('.gravity-item:not(.gravity-controls), h1, h2, p:not(.gravity-item p), .btn:not(#btn-gravity):not(#btn-reset), .glass-shape, .gallery-item, .service-card, input, textarea');

    btnGravity.addEventListener("click", activateGravity);
    btnReset.addEventListener("click", resetGravity);

    function activateGravity() {
        if (isGravityActive) return;
        isGravityActive = true;
        
        // Hide Activate, Show Reset
        btnGravity.classList.add("hidden");
        btnReset.classList.remove("hidden");

        // Prepare elements for physics
        physicsBodies = [];
        
        elementsToFall.forEach(el => {
            // Get original styling context to restore later
            const rect = el.getBoundingClientRect();
            
            // Generate some random initial pop/velocity and rotation
            const body = {
                el: el,
                width: rect.width,
                height: rect.height,
                x: rect.left,
                y: rect.top,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 1) * 15 - 5, // initial upward pop
                rotation: 0,
                vRot: (Math.random() - 0.5) * 5,
                // store original inline styles to restore later
                origCssText: el.style.cssText
            };

            // Switch element to fixed, detach from layout flow
            // Apply it safely via cssText
            el.style.cssText = el.style.cssText + `
                position: fixed !important;
                top: 0 !important;
                left: 0 !important;
                width: ${rect.width}px !important;
                height: ${rect.height}px !important;
                margin: 0 !important;
                transform: translate(${rect.left}px, ${rect.top}px) !important;
                z-index: 9999 !important;
                transition: none !important;
                pointer-events: none !important; /* disabled interaction while falling */
            `;
            
            physicsBodies.push(body);
        });

        // Add body constraints to hide scrollbar if preferred, but not strictly needed
        document.body.style.overflow = 'hidden';

        // Start Physics Engine RequestAnimationFrame
        updatePhysics();
    }

    function updatePhysics() {
        if (!isGravityActive) return;

        const bounds = {
            width: window.innerWidth,
            height: window.innerHeight
        };

        physicsBodies.forEach(body => {
            // Apply Gravity
            body.vy += GRAVITY;

            // Apply Friction
            body.vx *= FRICTION;

            // Update positions
            body.x += body.vx;
            body.y += body.vy;
            body.rotation += body.vRot;

            // Collisions with walls
            if (body.x < 0) {
                body.x = 0;
                body.vx *= -BOUNCE_FACTOR;
                body.vRot += body.vy * 0.01;
            } else if (body.x + body.width > bounds.width) {
                body.x = bounds.width - body.width;
                body.vx *= -BOUNCE_FACTOR;
                body.vRot -= body.vy * 0.01;
            }

            // Collision with floor
            if (body.y + body.height > bounds.height) {
                body.y = bounds.height - body.height;
                body.vy *= -BOUNCE_FACTOR;
                
                // Friction on floor
                body.vx *= 0.8; 
                body.vRot *= 0.8;

                // Stop minute movements
                if (Math.abs(body.vy) < 1) body.vy = 0;
                if (Math.abs(body.vx) < 0.1) body.vx = 0;
                if (Math.abs(body.vRot) < 0.1) body.vRot = 0;
            }

            // Apply transform
            body.el.style.transform = `translate(${body.x}px, ${body.y}px) rotate(${body.rotation}deg)`;
        });

        animationFrameId = requestAnimationFrame(updatePhysics);
    }

    function resetGravity() {
        isGravityActive = false;
        if (animationFrameId) cancelAnimationFrame(animationFrameId);

        // Restore Elements Original State
        physicsBodies.forEach(body => {
            body.el.style.cssText = body.origCssText;
        });

        physicsBodies = [];
        document.body.style.overflow = '';

        // UI Reset
        btnReset.classList.add("hidden");
        btnGravity.classList.remove("hidden");
        
        // Minor animation to fade back in layout smoothly
        document.body.style.opacity = '0';
        setTimeout(() => {
            document.body.style.transition = 'opacity 0.5s ease';
            document.body.style.opacity = '1';
        }, 50);
    }
});
