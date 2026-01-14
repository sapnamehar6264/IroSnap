let colorWheel, arr;
colorWheel = document.querySelector(".color-wheel");
arr = [];
for (let i = 0; i <= 360; i++) {
    arr.push(`hsl(${i-90}, 100%, 50%)`);
}

arr = arr.toString();
colorWheel.style.backgroundImage = `conic-gradient(${arr})`;

const wheel = document.querySelector(".color-wheel");
const topBoxes = document.querySelectorAll(".top-color-boxes .square-box");
const bottomBoxes = document.querySelectorAll(".color-palettes .color-box");

const numPointers = 5;
const pointers = [];
const lines = [];
const radius = wheel.offsetWidth / 2 - 14; // 14 = pointer radius
const pointerSize = 28;

// Create pointers and lines
for (let i = 0; i < numPointers; i++) {
    const p = document.createElement("div");
    p.className = "pointer";
    wheel.appendChild(p);
    pointers.push(p);

    const line = document.createElement("div");
    line.className = "line";
    wheel.appendChild(line);
    lines.push(line);
}

// Initial angles evenly spaced
let angles = Array.from({length: numPointers}, (_, i) => i * 360 / numPointers);

function updatePointers() {
    const cx = wheel.offsetWidth / 2;
    const cy = wheel.offsetHeight / 2;

    pointers.forEach((p, i) => {
        const angleRad = angles[i] * Math.PI / 180;
        const x = cx + radius * Math.cos(angleRad) - pointerSize / 2;
        const y = cy + radius * Math.sin(angleRad) - pointerSize / 2;
        p.style.left = x + "px";
        p.style.top = y + "px";

        // Pointer color based on its angle
        const color = `hsl(${angles[i]},100%,50%)`;
        p.style.background = color;

        // Update top boxes
        if (topBoxes[i]) topBoxes[i].style.background = color;

        // Update bottom boxes
        if (bottomBoxes[i]) {
            bottomBoxes[i].style.background = color;
            bottomBoxes[i].textContent = hslToHex(angles[i]);
        }

        // Update line connecting center → pointer
        const dx = (x + pointerSize / 2) - cx;
        const dy = (y + pointerSize / 2) - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const lineAngle = Math.atan2(dy, dx) * 180 / Math.PI;

        lines[i].style.width = dist + "px";
        lines[i].style.left = cx + "px";
        lines[i].style.top = cy + "px";
        lines[i].style.transform = `rotate(${lineAngle}deg)`;
        lines[i].style.background = "white"; // line color
    });
}


// Convert HSL to HEX
function hslToHex(h) {
    const tmp = document.createElement("div");
    tmp.style.color = `hsl(${h},100%,50%)`;
    document.body.appendChild(tmp);
    const rgb = getComputedStyle(tmp).color;
    document.body.removeChild(tmp);
    const [r, g, b] = rgb.match(/\d+/g).map(Number);
    return "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("");
}

// Drag logic
pointers.forEach((p, i) => {
    p.addEventListener("pointerdown", e => {
        e.preventDefault(); 
        const draggingPointer = i;
        p.setPointerCapture(e.pointerId);

        const move = ev => {
            const rect = wheel.getBoundingClientRect();
            const cx = rect.width / 2;
            const cy = rect.height / 2;
            const x = ev.clientX - rect.left;
            const y = ev.clientY - rect.top;

            // Angle for color
            let angle = Math.atan2(y - cy, x - cx) * 180 / Math.PI;
            if (angle < 0) angle += 360;
            angles[draggingPointer] = angle;

            // Update all elements based on the new angle
            updatePointers(); 
        };

        const up = () => {
            p.releasePointerCapture(e.pointerId);
            wheel.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
        };

        wheel.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
    });
});

// Initial render and resize listener
updatePointers();
window.addEventListener("resize", updatePointers);