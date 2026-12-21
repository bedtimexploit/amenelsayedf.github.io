(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const figure = document.querySelector(".figure");
  if (figure) {
    // Limit tilt to the key itself. Native anchors still work without scripting.
    const key = figure.querySelector(".drawing");
    const reset = () => {
      key.style.removeProperty("--rx");
      key.style.removeProperty("--ry");
      figure.classList.remove("pressed");
    };
    figure.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || reduced.matches) return;
      const box = figure.getBoundingClientRect();
      key.style.setProperty("--rx", 38 - 12 * (event.clientY - box.top) / box.height + "deg");
      key.style.setProperty("--ry", 3 + 16 * (event.clientX - box.left) / box.width + "deg");
    });
    figure.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    window.addEventListener("keydown", event => {
      if (event.key === "Control" && !reduced.matches) figure.classList.add("pressed");
    });
    window.addEventListener("keyup", event => {
      if (event.key === "Control") figure.classList.remove("pressed");
    });
  }

  if (!("IntersectionObserver" in window) || reduced.matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("arrive");
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll(".studio-copy, .section-head, .stories li, .reviews, .contact")
    .forEach(element => observer.observe(element));
})();
