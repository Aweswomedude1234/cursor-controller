// Detect OS and show appropriate download
function detectOS() {
  const userAgent = navigator.userAgent;
  const downloadBtn = document.getElementById('download-btn');
  const downloadLinks = document.getElementById('download-links');

  if (userAgent.includes('Win')) {
    downloadBtn.innerHTML = '📥 Download for Windows (.exe)';
    downloadBtn.href = 'https://github.com/yourusername/cursor/releases/latest/download/cursor_0.1.0_x64-setup.exe';
  } else if (userAgent.includes('Mac')) {
    if (userAgent.includes('ARM64') || userAgent.includes('aarch64')) {
      downloadBtn.innerHTML = '📥 Download for macOS M1/M2 (.dmg)';
      downloadBtn.href = 'https://github.com/yourusername/cursor/releases/latest/download/cursor_0.1.0_aarch64.dmg';
    } else {
      downloadBtn.innerHTML = '📥 Download for macOS Intel (.dmg)';
      downloadBtn.href = 'https://github.com/yourusername/cursor/releases/latest/download/cursor_0.1.0_x64.dmg';
    }
  } else {
    downloadBtn.innerHTML = '📥 View All Downloads';
    downloadBtn.onclick = (e) => {
      e.preventDefault();
      downloadLinks.style.display = downloadLinks.style.display === 'none' ? 'flex' : 'none';
    };
  }

  // Set CTA button
  document.getElementById('cta-btn').href = downloadBtn.href;
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// Run on page load
window.addEventListener('load', detectOS);
