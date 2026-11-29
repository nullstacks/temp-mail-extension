(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(min-width: 621px) and (hover: hover) and (pointer: fine)");

  for (const scene of document.querySelectorAll("[data-trail-scene]")) {
    const canvas = scene.querySelector(".cta-drawing");
    const target = scene.querySelector("[data-trail-anchor]");
    const context = canvas.getContext("2d");
    if (!target || !context) continue;
    let pointer;
    let frame;
    function draw() {
      frame = undefined;
      if (!fine.matches || reduced.matches) {
        canvas.classList.remove("active");
        return;
      }
      const bounds = canvas.getBoundingClientRect();
      const action = target.getBoundingClientRect();
      const cx = action.left - bounds.left + action.width / 2;
      const cy = action.top - bounds.top + action.height / 2;
      const x = pointer ? pointer.x - bounds.left : Math.max(12, action.left - bounds.left - 122);
      const y = pointer ? pointer.y - bounds.top : cy + 36;
      const dx = x - cx;
      const dy = y - cy;
      const edge = Math.max(Math.abs(dx) / (action.width / 2 + 9), Math.abs(dy) / (action.height / 2 + 9));
      if (edge < 1.1 || x < 0 || y < 0 || x > bounds.width || y > bounds.height) {
        canvas.classList.remove("active");
        return;
      }
      const tipX = cx + dx / edge;
      const tipY = cy + dy / edge;
      const approachX = x + (tipX - x) * .72;
      const approachY = y + (tipY - y) * .72;
      const bend = Math.min(43, Math.hypot(tipX - x, tipY - y) * .22);
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const width = Math.round(bounds.width * ratio);
      const height = Math.round(bounds.height * ratio);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      context.setTransform(ratio,0,0,ratio,0,0);
      context.clearRect(0,0,bounds.width,bounds.height);
      context.strokeStyle = getComputedStyle(scene).getPropertyValue("--trail-ink").trim();
      context.lineWidth = 1.8;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.setLineDash([5,6]);
      context.beginPath();
      context.moveTo(x,y);
      context.bezierCurveTo(x + (tipX - x) * .2, y + bend, approachX, approachY, tipX, tipY);
      context.stroke();
      context.setLineDash([]);
      const angle = Math.atan2(tipY - approachY, tipX - approachX);
      const spread = Math.PI / 6;
      context.beginPath();
      context.moveTo(tipX - 10 * Math.cos(angle - spread), tipY - 10 * Math.sin(angle - spread));
      context.lineTo(tipX,tipY);
      context.lineTo(tipX - 10 * Math.cos(angle + spread), tipY - 10 * Math.sin(angle + spread));
      context.stroke();
      canvas.classList.add("active");
    }
    function queue() {
      if (frame === undefined) frame = requestAnimationFrame(draw);
    }
    scene.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || !fine.matches || reduced.matches) return;
      pointer = {x:event.clientX,y:event.clientY};
      queue();
    }, {passive:true});
    scene.addEventListener("pointerleave", () => { pointer = undefined; queue(); });
    addEventListener("scroll", () => { if (pointer) queue(); }, {passive:true});
    new ResizeObserver(queue).observe(scene);
    reduced.addEventListener("change",queue);
    fine.addEventListener("change",queue);
    queue();
  }

  const sprites = {
    parcel: { label:"Parcel", body:"#a98cf2", light:"#f2d6ff", shade:"#8562cf", shape:"box" },
    express: { label:"Express Mail", body:"#f5a286", light:"#fff0a3", shade:"#b75a6a", shape:"wing" },
    stamp: { label:"Postage Stamp", body:"#81dbbb", light:"#cff9db", shade:"#46978f", shape:"stamp" },
    butter: { label:"Butter Biscuit", body:"#efd276", light:"#ffef9d", shade:"#c08c4d", shape:"box" },
    berry: { label:"Berry Cookie", body:"#ed94b7", light:"#ffd3e9", shade:"#b85482", shape:"chip" },
    crumb: { label:"Mint Crumb", body:"#87d8b7", light:"#d7f7bf", shade:"#549a88", shape:"chip" }
  };
  const motions = [
    ["none","translateY(-9px) scale(.94,1.08)","translateY(0) scale(1.08,.9)","translateY(-4px)","none"],
    ["none","rotate(-13deg) translateX(-3px)","rotate(17deg) translateX(6px)","rotate(-5deg)","none"],
    ["none","scale(.86,1.11)","translateY(-7px) rotate(-12deg)","translateY(-2px) rotate(12deg)","none"]
  ];
  const pets = [];
  const visible = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.toggleAttribute("data-motion-visible",entry.isIntersecting);
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
  }, {rootMargin:"70px"});
  function paint(pet,x=0,y=0,smile=false) {
    const {context,style} = pet;
    const ink = "#472c5a";
    const box = (left,top,width,height,color) => {
      context.fillStyle = color;
      context.fillRect(left,top,width,height);
    };
    context.clearRect(0,0,24,24);
    box(6,3,12,18,ink); box(4,5,16,14,ink); box(3,8,18,8,ink);
    box(5,7,14,11,style.body); box(6,5,12,3,style.light); box(6,17,12,3,style.shade);
    if (style.shape === "wing") {
      box(1,10,5,4,ink); box(0,11,4,2,style.light);
      box(18,10,5,4,ink); box(20,11,4,2,style.light);
    } else if (style.shape === "box") {
      box(11,4,2,15,style.light); box(5,8,14,2,style.shade);
    } else if (style.shape === "stamp") {
      for (const left of [4,8,12,16]) { box(left,4,2,2,style.light); box(left,18,2,2,style.light); }
    } else {
      for (const [left,top] of [[6,7],[15,6],[17,14],[7,17]]) box(left,top,2,2,style.shade);
    }
    for (const left of [7,13]) {
      box(left,10,3,4,"#fff7e9");
      box(left+1+x,11+y,1,2,ink);
    }
    box(10,15,3,smile?2:1,ink);
    box(7,19,2,2,ink); box(15,19,2,2,ink);
  }
  for (const lane of document.querySelectorAll("[data-extra-pets]")) {
    const scene = lane.closest(".pet-stage");
    observer.observe(scene);
    lane.dataset.extraPets.split(" ").forEach((key,index) => {
      const style = sprites[key];
      const button = document.createElement("button");
      const canvas = document.createElement("canvas");
      button.className = "scene-pet";
      button.type = "button";
      button.setAttribute("aria-label","Tap " + style.label);
      canvas.width = canvas.height = 24;
      canvas.setAttribute("aria-hidden","true");
      button.append(canvas);
      lane.append(button);
      const pet = {canvas,style,context:canvas.getContext("2d"),scene};
      pets.push(pet);
      paint(pet);
      let reaction;
      button.addEventListener("click",() => {
        clearTimeout(reaction);
        paint(pet,0,0,true);
        reaction = setTimeout(() => paint(pet),540);
        if (reduced.matches) return;
        for (const animation of canvas.getAnimations()) animation.cancel();
        canvas.animate(motions[index].map(transform=>({transform})),{duration:440,easing:"cubic-bezier(.22,.75,.24,1)"});
      });
    });
  }
  let frame;
  let cursor;
  if (pets.length) window.addEventListener("pointermove",event => {
    if (event.pointerType !== "mouse" || reduced.matches) return;
    cursor = {x:event.clientX,y:event.clientY};
    if (frame !== undefined) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      const direction = number => Math.abs(number) > 14 ? Math.sign(number) : 0;
      for (const pet of pets) {
        if (!visible.has(pet.scene)) continue;
        const rect = pet.canvas.getBoundingClientRect();
        paint(pet,direction(cursor.x - rect.left - rect.width / 2),direction(cursor.y - rect.top - rect.height / 2));
      }
    });
  }, {passive:true});

  for (const image of document.querySelectorAll("[data-demo-image], [data-preview-image]")) {
    image.addEventListener("load",() => {
      if (reduced.matches) return;
      for (const animation of image.getAnimations()) animation.cancel();
      image.animate([{opacity:.55,transform:"translateY(3px)"},{opacity:1,transform:"none"}],{duration:185,easing:"ease-out"});
    });
  }
})();
