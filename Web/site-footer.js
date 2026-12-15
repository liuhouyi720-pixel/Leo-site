(() => {
  const root = new URL('.', document.currentScript.src);
  for (const footer of document.querySelectorAll('[data-site-footer]')) {
    footer.innerHTML = `<div class="footer-inner">
      <div><a class="footer-name" href="${root}index.html">Houyi (Leo) Liu</a><p>MSBA at Gies, UIUC<br>Urbana, Illinois</p><small>&copy; ${new Date().getFullYear()} Houyi Liu</small></div>
      <div><strong>Explore</strong><a href="${root}who-am-i.html">About</a><a href="${root}my-experience.html">Experience</a><a href="${root}projects.html">Projects</a><a href="${root}perspectives.html">Perspectives</a><a href="${root}gallery.html">Gallery</a></div>
      <div><strong>Connect</strong><a href="https://www.linkedin.com/in/houyi-liu-leo">LinkedIn</a><a href="https://github.com/liuhouyi720-pixel">GitHub</a><a href="mailto:liuhy0720@outlook.com">Email</a><a href="${root}Houyi-Liu-Resume.pdf">Resume</a></div>
    </div>`;
  }
})();
