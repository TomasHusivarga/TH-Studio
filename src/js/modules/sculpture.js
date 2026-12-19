import { getMotionPreferences } from './motionPreferences.js';

const turn = Math.PI * 2;
const slices = 210;

function point(t, tilt) {
  const radius = 3 + Math.cos(3 * t);
  const x = radius * Math.cos(2 * t);
  const y = radius * Math.sin(2 * t);
  const z = 1.65 * Math.sin(3 * t);
  return [x, y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)];
}

function draw(context, tilt) {
  const sections = [];
  for (let i = 0; i < slices; i++) {
    const t = i / slices * turn;
    const [x, y, z] = point(t, tilt);
    const [x2, y2, z2] = point(t + 0.001, tilt);
    const depth = (z2 - z) / Math.hypot(x2 - x, y2 - y, z2 - z);
    sections.push({ x, y, z, depth, angle: Math.atan2(y2 - y, x2 - x) });
  }

  context.clearRect(0, 0, 1120, 1120);
  context.save();
  context.translate(525, 553);
  context.rotate(-0.3);
  context.scale(102, 102);
  // Draw the farthest cross-sections first so the three loops weave through each other.
  for (const { x, y, z, depth, angle } of sections.sort((a, b) => a.z - b.z)) {
    const shade = Math.min(1, Math.max(0, (z + 2.5) / 5));
    const gradient = context.createLinearGradient(x - 0.8, y - 1.1, x + 0.68, y + 1);
    gradient.addColorStop(0, '#ffb081');
    gradient.addColorStop(0.23, '#ff5920');
    gradient.addColorStop(0.62, '#ee3406');
    gradient.addColorStop(1, '#630b02');
    context.beginPath();
    context.ellipse(x, y, 0.085 + 1.03 * Math.abs(depth), 1.12, angle, 0, turn);
    context.fillStyle = gradient;
    context.fill();
    context.fillStyle = `rgba(65, 6, 0, ${(1 - shade) * 0.64})`;
    context.fill();
    context.lineWidth = 0.021;
    context.strokeStyle = '#611603';
    context.stroke();
    context.save();
    context.translate(-0.009, -0.02);
    context.strokeStyle = `rgba(255, 192, 119, ${0.35 + shade * 0.6})`;
    context.lineWidth = 0.013;
    context.stroke();
    context.restore();
  }
  context.restore();
}

export function initSculpture() {
  const canvas = document.querySelector('.sculpture canvas');
  const context = canvas?.getContext('2d');
  if (!context) return;
  draw(context, 0.32);
  const motion = getMotionPreferences();
  let frame;
  canvas.addEventListener('pointermove', event => {
    if (motion.reduced || event.pointerType !== 'mouse') return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      draw(context, 0.32 + (event.offsetY / canvas.clientHeight - 0.5) * 0.55);
    });
  });
}
