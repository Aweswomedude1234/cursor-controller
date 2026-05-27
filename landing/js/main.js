const REPO = 'Aweswomedude1234/cursor-controller';
const RELEASES_API = `https://api.github.com/repos/${REPO}/releases`;

// Fetch latest release and set download links
async function setupDownloads() {
  const downloadBtn = document.getElementById('download-btn');
  const downloadLinks = document.getElementById('download-links');

  try {
    const response = await fetch(RELEASES_API);
    const releases = await response.json();

    if (!releases || releases.length === 0) {
      downloadBtn.textContent = 'Download';
      return;
    }

    const latestRelease = releases[0];
    const windowsAsset = latestRelease.assets.find(a => a.name.endsWith('.exe'));
    const macIntelAsset = latestRelease.assets.find(a => a.name.includes('x64') && a.name.endsWith('.dmg'));
    const macArmAsset = latestRelease.assets.find(a => a.name.includes('aarch64') && a.name.endsWith('.dmg'));

    // Set download links
    if (windowsAsset) {
      document.getElementById('download-windows').href = windowsAsset.browser_download_url;
    }
    if (macIntelAsset) {
      document.getElementById('download-macos-intel').href = macIntelAsset.browser_download_url;
    }
    if (macArmAsset) {
      document.getElementById('download-macos-arm').href = macArmAsset.browser_download_url;
    }

    // Detect OS and set primary button
    const userAgent = navigator.userAgent;
    if (userAgent.includes('Win')) {
      if (windowsAsset) {
        downloadBtn.href = windowsAsset.browser_download_url;
        downloadBtn.textContent = 'Download for Windows';
      }
    } else if (userAgent.includes('Mac')) {
      if (userAgent.includes('ARM64') || userAgent.includes('aarch64')) {
        if (macArmAsset) {
          downloadBtn.href = macArmAsset.browser_download_url;
          downloadBtn.textContent = 'Download for macOS (Apple Silicon)';
        }
      } else {
        if (macIntelAsset) {
          downloadBtn.href = macIntelAsset.browser_download_url;
          downloadBtn.textContent = 'Download for macOS (Intel)';
        }
      }
    } else {
      downloadBtn.textContent = 'View All Downloads';
      downloadBtn.onclick = (e) => {
        e.preventDefault();
        downloadLinks.style.display = downloadLinks.style.display === 'none' ? 'flex' : 'none';
      };
    }

    // Set CTA button
    if (downloadBtn.href) {
      document.getElementById('cta-btn').href = downloadBtn.href;
    } else {
      document.getElementById('cta-btn').onclick = (e) => {
        e.preventDefault();
        downloadBtn.click();
      };
    }
  } catch (error) {
    console.error('Failed to fetch releases:', error);
    downloadBtn.textContent = 'Download';
  }
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    if (this.getAttribute('href') === '#') return;
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// Run on page load
window.addEventListener('load', setupDownloads);
