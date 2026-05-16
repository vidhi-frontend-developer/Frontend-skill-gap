import { useRef, useEffect } from "react";

function LeafCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return; // safety check

    const ctx = canvas.getContext("2d");

    let width, height, leaves = [];
  const leafCount = 35;

  const leafColors = ['#d35400', '#e67e22', '#f39c12', '#c0392b'];

  function init() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    leaves = [];
    for (let i = 0; i < leafCount; i++) {
      leaves.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 15 + 10,
        color: leafColors[Math.floor(Math.random() * leafColors.length)],
        speedY: Math.random() * 1.5 + 1,
        speedX: Math.random() * 2 - 1,
        rotation: Math.random() * 360,
        rotationSpeed: Math.random() * 2 - 1,
        oscillation: Math.random() * 0.02 + 0.01,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function drawLeaf(l) {
    ctx.save();
    const currentX = l.x + Math.sin(l.phase) * 30;
    ctx.translate(currentX, l.y);
    ctx.rotate((l.rotation * Math.PI) / 180);

    ctx.fillStyle = l.color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(l.size, -l.size, 0, -l.size * 2);
    ctx.quadraticCurveTo(-l.size, -l.size, 0, 0);
    ctx.fill();

    ctx.restore();
  }

  function update() {
    ctx.clearRect(0, 0, width, height);

    leaves.forEach(l => {
      l.y += l.speedY;
      l.rotation += l.rotationSpeed;
      l.phase += l.oscillation;

      if (l.y > height + 20) {
        l.y = -40;
        l.x = Math.random() * width;
      }

      drawLeaf(l);
    });

    requestAnimationFrame(update);
  }

  window.addEventListener("resize", init);

  init();
  update();

  return () => {
    window.removeEventListener("resize", init);
  };
}, []);

  return <canvas ref={canvasRef} id="leaf-canvas"></canvas>;
}

export default LeafCanvas;