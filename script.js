
document.addEventListener("DOMContentLoaded", () => {
  const music = document.getElementById("bgMusic");
  const volumeControl = document.getElementById("volumeControl");
  const musicToggle = document.getElementById("musicToggle");
  const copyStatus = document.getElementById("copyStatus");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");

  const setStatus = (message) => {
    if (!copyStatus) return;
    copyStatus.textContent = message;
    clearTimeout(setStatus._timer);
    setStatus._timer = setTimeout(() => {
      if (copyStatus.textContent === message) copyStatus.textContent = "";
    }, 1800);
  };

const hamburger = document.getElementById("hamburger");
let isScrolling = false;

if (hamburger) {
  hamburger.addEventListener("click", () => {
    // Se já estiver rolando, o clique para a rolagem (efeito toggle)
    if (isScrolling) {
      isScrolling = false;
      return;
    }

    isScrolling = true;
    
    // Alvo: rolar até a metade da tela atual
    const targetScroll = window.scrollY + (window.innerHeight / 1.5);

    function smoothLoop() {
      // Para o loop se o usuário cancelou ou se chegou ao destino/fim da página
      if (!isScrolling || window.scrollY >= targetScroll || (window.innerHeight + window.scrollY) >= document.body.offsetHeight) {
        isScrolling = false;
        return;
      }

      // Altere o número '4' para ajustar a velocidade (maior = mais rápido)
      window.scrollBy(0, 6); 
      
      // Chama o próximo frame da animação
      requestAnimationFrame(smoothLoop);
    }

    requestAnimationFrame(smoothLoop);
  });
}


  const savedTime = Number(localStorage.getItem("musicTime"));
  const savedVolume = localStorage.getItem("volume");
  const savedPlaying = localStorage.getItem("musicPlaying") === "true";

  if (music) {
    music.volume = savedVolume !== null ? Number(savedVolume) : 0.3;
    if (!Number.isNaN(savedTime) && savedTime > 0) {
      music.currentTime = savedTime;
    }
    if (volumeControl) {
      volumeControl.value = String(music.volume);
    }

    const syncToggle = () => {
      if (!musicToggle) return;
      musicToggle.textContent = music.paused ? "Tocar música" : "Pausar música";
    };

    const tryPlay = () => {
      music.play().then(() => {
        localStorage.setItem("musicPlaying", "true");
        syncToggle();
      }).catch(() => {});
    };

    if (savedPlaying) {
      tryPlay();
    }

    const startOnce = () => {
      if (!music.paused) return;
      tryPlay();
    };

    document.addEventListener("pointerdown", startOnce, { once: true, passive: true });
    document.addEventListener("keydown", startOnce, { once: true });

    music.addEventListener("play", syncToggle);
    music.addEventListener("pause", syncToggle);

    if (musicToggle) {
      musicToggle.addEventListener("click", () => {
        if (music.paused) {
          music.play().catch(() => {});
          localStorage.setItem("musicPlaying", "true");
        } else {
          music.pause();
          localStorage.setItem("musicPlaying", "false");
        }
        syncToggle();
      });
    }

    if (volumeControl) {
      volumeControl.addEventListener("input", () => {
        music.volume = Number(volumeControl.value);
        localStorage.setItem("volume", volumeControl.value);
      });
    }

    setInterval(() => {
      if (!music.paused) {
        localStorage.setItem("musicTime", String(music.currentTime));
      }
    }, 1000);
  }

  document.querySelectorAll("[data-copy-target]").forEach((button) => {
    button.addEventListener("click", async () => {
      const selector = button.getAttribute("data-copy-target");
      const target = selector ? document.querySelector(selector) : null;
      const value = target ? target.textContent.trim() : "";

      try {
        await navigator.clipboard.writeText(value);
        setStatus(`${value} copiado para a área de transferência.`);
      } catch (error) {
        const fallback = document.createElement("textarea");
        fallback.value = value;
        document.body.appendChild(fallback);
        fallback.select();
        document.execCommand("copy");
        fallback.remove();
        setStatus(`${value} copiado para a área de transferência.`);
      }
    });
  });

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  const navLinks = document.querySelectorAll(".site-nav a");
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (href === currentPage) link.classList.add("active");
  });

  const openLightbox = (item) => {
    if (!lightbox || !lightboxImg || !lightboxTitle) return;
    const img = item.querySelector("img");
    const title = item.getAttribute("data-title") || img?.alt || "";
    const full = item.getAttribute("data-full") || img?.src || "";
    lightboxImg.src = full;
    lightboxImg.alt = title;
    lightboxTitle.textContent = title;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lightboxImg) lightboxImg.removeAttribute("src");
  };

  document.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => openLightbox(item));
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(item);
      }
    });
  });

  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox || event.target.classList.contains("lightbox-close")) {
        closeLightbox();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLightbox();
  });
});


