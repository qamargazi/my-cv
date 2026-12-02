$(document).ready(function () {
  const $window = $(window);
  const $header = $(".site-header");
  const $progressBar = $("#scroll-progress");
  const $backToTop = $("#back-to-top");
  const $navLinks = $(".navbar-nav .nav-link");
  const $sections = $("main section[id]");

  const BOOTSTRAP_LTR =
    "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css";
  const BOOTSTRAP_RTL =
    "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css";

  let currentLang = localStorage.getItem("portfolio_lang") || "en";

  /* ==========================================================================
     1. Bilingual Engine (EN / AR + Bootstrap RTL Swap)
     ========================================================================== */
  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("portfolio_lang", lang);

    const isArabic = lang === "ar";
    $("html").attr({
      lang: lang,
      dir: isArabic ? "rtl" : "ltr",
    });

    // Swap Bootstrap LTR / RTL stylesheet
    $("#bootstrap-css").attr("href", isArabic ? BOOTSTRAP_RTL : BOOTSTRAP_LTR);

    // Update switcher label
    $("#lang-label").text(isArabic ? "EN" : "AR");

    // Translate text nodes
    $("[data-i18n]").each(function () {
      const key = $(this).data("i18n");
      if (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) {
        $(this).text(TRANSLATIONS[lang][key]);
      }
    });

    // Translate placeholders
    $("[data-i18n-placeholder]").each(function () {
      const key = $(this).data("i18n-placeholder");
      if (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) {
        $(this).attr("placeholder", TRANSLATIONS[lang][key]);
      }
    });

    // Update document title
    document.title = TRANSLATIONS[lang].page_title;
  }

  // Initialize saved language
  applyLanguage(currentLang);

  // Toggle language button click
  $("#lang-toggle").on("click", function () {
    const nextLang = currentLang === "en" ? "ar" : "en";
    applyLanguage(nextLang);
  });

  /* ==========================================================================
     2. Scroll Effects: Progress Bar, Sticky Header, Back-to-Top & ScrollSpy
     ========================================================================== */
  function handleScroll() {
    const scrollTop = $window.scrollTop();
    const docHeight = $(document).height() - $window.height();
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    $progressBar.css("width", scrollPercent + "%");
    $header.toggleClass("scrolled", scrollTop > 30);
    $backToTop.toggleClass("show", scrollTop > 400);

    const scrollPos = scrollTop + 120;
    $sections.each(function () {
      const $sec = $(this);
      const top = $sec.offset().top;
      const bottom = top + $sec.outerHeight();
      const id = $sec.attr("id");

      if (scrollPos >= top && scrollPos < bottom) {
        $navLinks.removeClass("active");
        $('.navbar-nav .nav-link[href="#' + id + '"]').addClass("active");
      }
    });
  }

  $window.on("scroll", handleScroll);
  handleScroll();

  /* ==========================================================================
     3. Smooth Scroll & Auto-Close Mobile Menu
     ========================================================================== */
  $('a[href^="#"]').on("click", function (e) {
    const targetId = $(this).attr("href");
    if (targetId.length > 1 && $(targetId).length) {
      e.preventDefault();
      $("html, body").animate(
        { scrollTop: $(targetId).offset().top - 78 },
        500,
      );

      const $navbarCollapse = $("#mainNavbar");
      if ($navbarCollapse.hasClass("show")) {
        bootstrap.Collapse.getInstance($navbarCollapse[0]).hide();
      }
    }
  });

  $backToTop.on("click", function () {
    $("html, body").animate({ scrollTop: 0 }, 500);
  });

  /* ==========================================================================
     4. Interactive Skills Filter
     ========================================================================== */
  $(".filter-btn").on("click", function () {
    const $btn = $(this);
    const filter = $btn.data("filter");

    $(".filter-btn").removeClass("active");
    $btn.addClass("active");

    if (filter === "all") {
      $(".skill-group").stop(true, true).fadeIn(350);
    } else {
      $(".skill-group").hide();
      $('.skill-group[data-category="' + filter + '"]')
        .stop(true, true)
        .fadeIn(350);
    }
  });

  /* ==========================================================================
     5. Copy Email to Clipboard (Bilingual Feedback)
     ========================================================================== */
  $("#copy-email-btn").on("click", function () {
    const email = $("#email-address-text").text().trim();
    const $btn = $(this);
    const $label = $btn.find(".btn-label");

    if (navigator.clipboard) {
      navigator.clipboard.writeText(email).then(function () {
        $label.text(TRANSLATIONS[currentLang].btn_copied);
        $btn.addClass("bg-secondary-soft");
        setTimeout(function () {
          $label.text(TRANSLATIONS[currentLang].btn_copy_email);
          $btn.removeClass("bg-secondary-soft");
        }, 2000);
      });
    }
  });

  /* ==========================================================================
     6. Contact Form Validation & Submission (Bilingual Feedback)
     ========================================================================== */
  $("#contact-form").on("submit", function (e) {
    e.preventDefault();
    const form = this;

    if (!form.checkValidity()) {
      $(form).addClass("was-validated");
      return;
    }

    const $submitBtn = $("#submit-btn");
    const $btnText = $submitBtn.find(".btn-text");
    const $btnIcon = $submitBtn.find(".btn-icon");
    const $spinner = $submitBtn.find(".spinner-border");
    const $status = $("#form-status");

    $submitBtn.prop("disabled", true);
    $btnText.text(TRANSLATIONS[currentLang].form_sending);
    $btnIcon.addClass("d-none");
    $spinner.removeClass("d-none");

    setTimeout(function () {
      $submitBtn.prop("disabled", false);
      $btnText.text(TRANSLATIONS[currentLang].form_submit);
      $btnIcon.removeClass("d-none");
      $spinner.addClass("d-none");

      $status.removeClass("d-none").addClass("d-flex").hide().fadeIn(300);
      form.reset();
      $(form).removeClass("was-validated");

      setTimeout(function () {
        $status.fadeOut(400, function () {
          $(this).addClass("d-none").removeClass("d-flex");
        });
      }, 5000);
    }, 800);
  });

  /* ==========================================================================
     7. Scroll Reveal Animation
     ========================================================================== */
  const revealObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          $(entry.target).addClass("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  $(".reveal").each(function () {
    revealObserver.observe(this);
  });
});
