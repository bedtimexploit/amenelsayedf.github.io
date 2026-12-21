(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.getElementById("cairo");
  if (canvas && canvas.getContext("2d")) drawCairo(canvas);

  if (reduced.matches || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("arrive");
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll(".stories li, .reviews, .contact")
    .forEach(element => observer.observe(element));

  function drawCairo(view) {
    // Draw the skyline and the moon just once, then move them at different depths.
    const ink = "#10100f";
    const tau = 2 * Math.PI;
    let seed = 127;
    function random() {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    function layer() {
      const c = document.createElement("canvas");
      c.width = view.width;
      c.height = view.height;
      const ctx = c.getContext("2d");
      ctx.scale(2, 2);
      return ctx;
    }
    function dot(ctx, x, y, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fill();
    }
    const sky = layer();
    const glow = sky.createRadialGradient(330,260,125,330,260,295);
    glow.addColorStop(0, "#db451a51");
    glow.addColorStop(1, "#b9451200");
    sky.fillStyle = glow;
    sky.fillRect(0,0,640,520);
    for (let i=0; i<270; i++) {
      const x=random()*640, y=random()*347, r=random();
      dot(sky,x,y,r*.95,"#ffebc4a0");
      if (r > .975) {
        sky.fillStyle="#ffddb8b0";
        sky.fillRect(x-3,y-.35,6,.7);
        sky.fillRect(x-.35,y-4,.7,8);
      }
    }

    const moon = layer();
    const light = moon.createLinearGradient(0,55,0,400);
    light.addColorStop(0,"#ffb075");
    light.addColorStop(.52,"#ff6a3b");
    light.addColorStop(1,"#e13911");
    dot(moon,335,239,181,light);
    moon.clip();
    // Fine print texture and horizontal haze around the horizon.
    for (let i=0; i<37000; i++) {
      moon.fillStyle = random()<.5 ? "#65190833" : "#ffd5a133";
      moon.fillRect(152+random()*365,57+random()*365,random()*1.7,.85);
    }
    moon.fillStyle = "#70140028";
    for (let y=162; y<400; y+=4) moon.fillRect(150,y,370,(y-160)*.008);
    for (let i=0; i<32; i++) {
      const y=170+random()*162;
      moon.fillStyle=i%3 ? "#87240d35" : "#ffe4b944";
      moon.fillRect(i%2 ? 145 : 530, y, (i%2 ? 1 : -1)*random()*168,random()*2);
    }

    const city = layer();
    function shape(path,color=ink) {
      city.fillStyle=color;
      city.fill(new Path2D(path));
    }
    function buildings(base, color, windows) {
      let x=0;
      while (x<640) {
        const w=9+random()*30;
        const y=base-random()*48;
        city.fillStyle=color;
        city.fillRect(x,y,w+1,375-y);
        city.fillRect(x+w*.24,y-5,w*.4,7);
        if (random()>.5) city.fillRect(x+w*.33,y-16,1,13);
        for (let wy=y+4; wy<367; wy+=6) {
          for (let wx=x+4; wx<x+w-2; wx+=5) {
            if (random()>windows) continue;
            city.fillStyle=random()>.7 ? "#ffb05b" : "#ed6a3780";
            city.fillRect(wx,wy,2,2.4);
          }
        }
        x+=w;
      }
    }
    buildings(332,"#632718",.04);
    buildings(350,"#341c16",.07);

    // Lattice shaft, observation decks and antenna of Cairo Tower.
    const tower = new Path2D("M230 343 Q251 202 233 151 H270 Q252 202 274 343Z");
    city.fillStyle="#181310";
    city.fill(tower);
    city.save();
    city.clip(tower);
    city.lineWidth=1.15;
    city.strokeStyle="#bf623e";
    for (let i=-16; i<19; i++) {
      city.beginPath();
      city.moveTo(228,147+i*14);
      city.lineTo(275,219+i*14);
      city.moveTo(228,219+i*14);
      city.lineTo(275,147+i*14);
      city.stroke();
    }
    city.restore();
    shape("M233 155L228 139H232V133H237V126H242V119H261V126H266V133H271V139H275L270 155Z");
    city.fillStyle=ink;
    city.fillRect(250,80,2.5,46);
    city.fillRect(247,108,9,16);
    city.fillStyle="#e98254";
    city.fillRect(233,141,37,2);
    for (let x=235;x<270;x+=5) city.fillRect(x,147,2,3);
    dot(city,251,80,1.8,"#ffe4a0");

    // Domes and pencil minarets on the other bank.
    function minaret(x,y,scale) {
      city.save();
      city.translate(x,y);
      city.scale(scale,scale);
      shape("M-6 153L-5 60L-8 54V51H-4V37L-6 34V31H-3L0 0L3 31H6V34L4 37V51H8V54L5 60L6 153Z");
      city.restore();
    }
    minaret(386,205,1.04);
    minaret(458,214,.98);
    minaret(503,247,.8);
    shape("M378 360V319H391V306H400Q402 283 421 277L423 264L425 277Q445 283 446 306H455V320H468V362Z");
    dot(city,394,319,11,ink);
    dot(city,451,319,11,ink);
    buildings(374,ink,.12);
    city.fillStyle=ink;
    city.fillRect(0,365,640,12);
    for (let x=20; x<640; x+=6+random()*10) {
      dot(city,x,369,random()*1.5,"#ff965a");
    }

    const ctx=view.getContext("2d");
    ctx.scale(2,2);
    const ripples=Array.from({length:620},()=>{
      const y=random();
      return {x:326+(random()-.5)*(375+140*y), y, length:random()*26+1, phase:random()*tau};
    });
    const start=performance.now();
    let dx=0, dy=0, targetX=0, targetY=0, frame=0;
    function paint(now) {
      const elapsed=Math.max(0,now-start);
      const rise=reduced.matches ? 0 : Math.pow(Math.max(0,1-elapsed/1500),3);
      dx+=(targetX-dx)*.11;
      dy+=(targetY-dy)*.11;
      ctx.fillStyle=ink;
      ctx.fillRect(0,0,640,520);
      ctx.drawImage(sky.canvas,0,0,640,520);
      ctx.drawImage(moon.canvas,dx,dy+rise*32,640,520);
      ctx.drawImage(city.canvas,-dx*.32,0,640,520);
      const time=reduced.matches ? 0 : Math.min(1,elapsed/4200);
      for (const wave of ripples) {
        const wobble=Math.sin(time*8+wave.phase+dx*.06+dy*.05);
        const fade=Math.max(0,1-Math.abs(wave.x-334)/200);
        ctx.globalAlpha=fade*(1-wave.y)*(.63+wobble*.32);
        ctx.fillStyle=wave.phase>4 ? "#ffac6f" : "#ff6037";
        ctx.fillRect(wave.x+wobble*6,378+wave.y*127,wave.length,.5+wave.y*1.7);
      }
      ctx.globalAlpha=1;
      frame=0;
      if (!reduced.matches && (time<1 || Math.abs(targetX-dx)+Math.abs(targetY-dy)>.05)) {
        frame=requestAnimationFrame(paint);
      }
    }
    function move(x,y) {
      targetX=x;
      targetY=y;
      if (!frame) frame=requestAnimationFrame(paint);
    }
    view.addEventListener("pointermove",e=>{
      if (reduced.matches || e.pointerType!=="mouse") return;
      const box=view.getBoundingClientRect();
      move(20*((e.clientX-box.left)/box.width-.5),12*((e.clientY-box.top)/box.height-.5));
    });
    view.addEventListener("pointerleave",()=>move(0,0));
    paint(start);
    view.classList.add("ready");
  }
})();
