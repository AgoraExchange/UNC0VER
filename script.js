/* =========================================================
   UNC0VER // Mobile Ops Deck — script.js
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const bootScreen = document.getElementById("boot-screen");
    const bootLogEl = document.getElementById("boot-log");
    const bootStatusEl = document.getElementById("boot-status");
    const appShell = document.getElementById("app-shell");
    const topTitle = document.getElementById("top-title");
    const topSubline = document.getElementById("top-subline");
    const shieldIndicator = document.getElementById("shield-indicator");

    // Thumb nav
    const navBar = document.getElementById("thumb-nav");
    const navItems = navBar ? navBar.querySelectorAll(".nav-item") : [];
    const views = document.querySelectorAll(".app-view");

    const notificationContainer = document.getElementById("notification-container");

    // Execution panel
    const executionPanel = document.getElementById("execution-panel");
    const executionBackdrop = document.getElementById("execution-backdrop");
    const executionCloseBtn = document.getElementById("execution-close-btn");
    const executionPayloadName = document.getElementById("execution-payload-name");
    const executionStatus = document.getElementById("execution-status");
    const executionLog = document.getElementById("execution-log");
    const executionProgressBar = document.getElementById("execution-progress-bar");
    const executionPrimaryBtn = document.getElementById("execution-primary-btn");

    // Dropbox
    const dropboxForm = document.getElementById("dropbox-form");
    const dropboxName = document.getElementById("dropbox-name");
    const dropboxTag = document.getElementById("dropbox-tag");
    const dropboxFilesInput = document.getElementById("dropbox-files");
    const dropboxList = document.getElementById("dropbox-list");
    const DROPBOX_KEY = "unc0ver_dropbox";

    // Manifest toggles
    const manifestToggles = document.querySelectorAll("[data-manifest-toggle]");
    const gpsProfileSelect = document.getElementById("gps-profile");

    // GeoGhost input + buttons
    const geoghostTarget = document.getElementById("geoghost-target");
    const geoghostSpoofBtn = document.getElementById("geoghost-spoof-btn");
    const geoghostRestoreBtn = document.getElementById("geoghost-restore-btn");

    // Jailbreak / Dopamine
    const jailbreakOpenBtn = document.getElementById("jailbreak-dopamine-btn");
    const jailbreakModal = document.getElementById("jailbreak-modal");
    const jailbreakBackdrop = document.getElementById("jailbreak-backdrop");
    const jailbreakTitleEl = document.getElementById("jailbreak-title");
    const jailbreakBodyEl = document.getElementById("jailbreak-body");
    const jailbreakFooterEl = document.getElementById("jailbreak-footer");
    let jailbreakDownloadRaf = null;

    // Siphon / mSpy Monitoring (match HTML id="mspy-btn")
    const siphonMspyBtn = document.getElementById("mspy-btn");

    // Apple-style signing overlay
    const signingOverlay = document.getElementById("signing-overlay");
    const signingNavDate = document.getElementById("signing-nav-date");
    const signingMain = document.getElementById("signing-main");
    let signingCountdownInterval = null;

    // Payload buttons
    const payloadButtons = document.querySelectorAll("[data-execute]");

    /* =========================================================
       ARTIFACT MODAL + IMAGE LIGHTBOX (CREATE DOM)
       ========================================================= */

    // Artifact modal shell
    const artifactModal = document.createElement("div");
    artifactModal.id = "artifact-modal";
    artifactModal.className = "artifact-modal";
    artifactModal.setAttribute("aria-hidden", "true");
    artifactModal.innerHTML = `
        <div class="artifact-backdrop"></div>
        <div class="artifact-sheet" role="dialog" aria-modal="true" aria-labelledby="artifact-title">
            <header class="artifact-header">
                <div class="artifact-title-block">
                    <h3 id="artifact-title">Artifact</h3>
                    <div id="artifact-meta" class="artifact-meta-line"></div>
                </div>
                <button class="artifact-close-btn" id="artifact-close-btn" aria-label="Close artifact details">✕</button>
            </header>
            <main class="artifact-body">
                <div id="artifact-files-list" class="artifact-files-list"></div>
                <button id="artifact-delete-btn" class="artifact-btn artifact-delete-btn">
                    Delete Artifact
                </button>
                <p id="artifact-empty-msg" class="artifact-empty-msg hidden">
                    No files attached to this artifact.
                </p>
            </main>
        </div>
    `;
    document.body.appendChild(artifactModal);

    const artifactBackdrop = artifactModal.querySelector(".artifact-backdrop");
    const artifactCloseBtn = document.getElementById("artifact-close-btn");
    const artifactTitleEl = document.getElementById("artifact-title");
    const artifactMetaEl = document.getElementById("artifact-meta");
    const artifactFilesList = document.getElementById("artifact-files-list");
    const artifactDeleteBtn = document.getElementById("artifact-delete-btn");
    const artifactEmptyMsg = document.getElementById("artifact-empty-msg");
    let currentArtifactIndex = null;

    // Image lightbox
    const imageLightbox = document.createElement("div");
    imageLightbox.id = "image-lightbox";
    imageLightbox.className = "image-lightbox";
    imageLightbox.setAttribute("aria-hidden", "true");
    imageLightbox.innerHTML = `
        <div class="image-lightbox-backdrop"></div>
        <div class="image-lightbox-frame">
            <img id="image-lightbox-img" class="image-lightbox-img" alt="">
            <button class="image-lightbox-close" id="image-lightbox-close" aria-label="Close image">✕</button>
        </div>
    `;
    document.body.appendChild(imageLightbox);

    const imageLightboxBackdrop = imageLightbox.querySelector(".image-lightbox-backdrop");
    const imageLightboxImg = document.getElementById("image-lightbox-img");
    const imageLightboxClose = document.getElementById("image-lightbox-close");

    function openImageLightbox(src, alt) {
        if (!imageLightbox) return;
        imageLightboxImg.src = src;
        imageLightboxImg.alt = alt || "";
        imageLightbox.classList.add("active");
        imageLightbox.setAttribute("aria-hidden", "false");
    }

    function closeImageLightbox() {
        if (!imageLightbox) return;
        imageLightbox.classList.remove("active");
        imageLightbox.setAttribute("aria-hidden", "true");
        imageLightboxImg.src = "";
        imageLightboxImg.alt = "";
    }

    imageLightboxBackdrop.addEventListener("click", closeImageLightbox);
    imageLightboxClose.addEventListener("click", closeImageLightbox);

    /* =========================================================
       BOOT SEQUENCE
       ========================================================= */

    const bootLines = [
        "out = 259208 (default).",
        "Int32: unlocked period.",
        "ACMTimer: disabled by [TRM ENABLED:YES]",
        "SCAN_ASN: disabled by [TRM ENABLED:YES]",
        "AppleCredentialManager: initImpl: KEI[1] → true.",
        "",
        `[ALERT] Unauthorized access from {{ip_address}}`,
        `[BRUTE] Apple ID: {{target_email}} — trying: '123456'`,
        "[BRUTE] Failed. Trying: 'qwerty123'",
        "[BRUTE] Failed. Trying: '!Passw0rd'",
        "[BRUTE] Failed. Trying: '0xROOT-ACCESS'",
        "[BRUTE] Success! Password: '0xROOT-ACCESS::[UNLOCK]@SYS_CORE#drop_all{auth_token=‘Ω-9x!Z$7@’}'",
        `[EXTRACT] Apple ID: {{target_email}} | Recovery: {{recovery_email}}`,
        `[EXTRACT] 2FA: SMS code {{sms_code}} intercepted`,
        "",
        "[DUMP] Keychain: 47 items → Bank, Gmail, Wi-Fi 'CafeFree'",
        "[DUMP] Payment: 4532 **** **** 9012 (CVV: 737, exp: 03/27)",
        "[DUMP] Contacts: 283 entries → John (mom), +1 555-0199",
        `[DUMP] SMS: 'Your code is {{sms_code}}' from Apple`,
        "[DUMP] Photos: 1,204 items → ID_scan.jpg, receipt.jpg",
        "[DUMP] Files: iCloud Drive → tax2024.pdf, crypto_seed.txt",
        "",
        `[GPS] Current: {{gps_coords}}`,
        "[MIC] Audio: 12.4s recorded (background talk)",
        "[CAM] Snapshot: user face + room",
        "",
        "[OK] TRM watchdog: BYPASSED",
        "[OK] Secure Mobile Intrusion Layer v1.0: ONLINE",
        "",
        ">>> Handing off to UNC0VER // Mobile Ops Deck…"
    ];

    function appendBootLine(line, delayMs) {
        if (!bootLogEl) return;

        const grayLines = new Set([
            "out = 259208 (default).",
            "Int32: unlocked period."
        ]);

        setTimeout(() => {
            let color = "#ffd75f";

            if (grayLines.has(line)) {
                color = "#7281a6";
            } else if (line.startsWith("[ALERT]") || line.startsWith("[BRUTE]")) {
                color = "#ff4b4b";
            } else if (line.startsWith("[OK]")) {
                color = "#6bff8f";
            }

            const span = document.createElement("span");
            span.textContent = line + "\n";
            span.style.color = color;
            bootLogEl.appendChild(span);
            bootLogEl.scrollTop = bootLogEl.scrollHeight;
        }, delayMs);
    }

    function startBootSequence() {
        if (!bootScreen) {
            if (appShell) {
                appShell.hidden = false;
                appShell.style.opacity = "1";
            }
            showView("mayhem");
            return;
        }

        const totalDuration = 7000;
        const perLine = totalDuration / bootLines.length;

        bootLines.forEach((line, index) => {
            const delay = Math.floor(index * perLine * 0.8);
            appendBootLine(line, delay);
        });

        setTimeout(() => {
            if (bootStatusEl) {
                bootStatusEl.textContent = "STATUS: HANDOFF TO OPS DECK…";
            }
        }, totalDuration - 1200);

        setTimeout(transitionToApp, totalDuration);
    }

    function transitionToApp() {
        if (bootScreen) {
            bootScreen.style.opacity = "0";
            setTimeout(() => {
                bootScreen.style.display = "none";
            }, 300);
        }

        if (appShell) {
            appShell.hidden = false;
            requestAnimationFrame(() => {
                appShell.style.opacity = "1";
            });
        }

        showView("mayhem");
        showNotification("Ops Deck Online", "UNC0VER environment is armed and ready.", "success");
        flashShield();
    }

    /* =========================================================
       VIEW SWITCHING
       ========================================================= */

    function showView(viewName) {
        views.forEach(view => {
            const v = view.getAttribute("data-view");
            if (v === viewName) {
                view.classList.add("is-active");
                view.hidden = false;
            } else {
                view.classList.remove("is-active");
                view.hidden = true;
            }
        });

        navItems.forEach(item => {
            const target = item.getAttribute("data-target-view");
            if (target === viewName) {
                item.classList.add("is-active");
            } else {
                item.classList.remove("is-active");
            }
        });

        const titleMap = {
            mayhem: "MAYHEM",
            manifest: "MANIFEST",
            dropbox: "DROPBOX"
        };

        const sublineMap = {
            mayhem: "Payload Deck · All operations authorized for live deployment",
            manifest: "Inject false states across battery, Wi-Fi, GPS, and notification channels.",
            dropbox: "Vault · Artifact storage"
        };

        if (topTitle) {
            topTitle.textContent = titleMap[viewName] || "UNC0VER";
        }
        if (topSubline) {
            topSubline.textContent = sublineMap[viewName] || "";
        }
    }

    navItems.forEach(btn => {
        btn.addEventListener("click", () => {
            const target = btn.getAttribute("data-target-view");
            if (!target) return;
            showView(target);
        });
    });

    /* =========================================================
       NOTIFICATION SYSTEM (QUEUE + DEDUPE)
       ========================================================= */

    let notificationQueue = [];
    let notificationActive = false;
    let lastNotificationKey = null;

    function createNotificationDom(title, body, type, done) {
        if (!notificationContainer) {
            if (done) done();
            return;
        }

        const note = document.createElement("div");
        note.className = "notification";

        let borderColor = "var(--accent-cyan)";
        if (type === "error") borderColor = "var(--accent-red)";
        if (type === "success") borderColor = "var(--accent-cyan)";
        if (type === "warn") borderColor = "var(--terminal-yellow)";

        note.style.borderLeftColor = borderColor;

        note.innerHTML = `
            <div class="notification-title">${title}</div>
            <div class="notification-body">${body}</div>
        `;

        notificationContainer.appendChild(note);

        requestAnimationFrame(() => {
            note.classList.add("show");
        });

        setTimeout(() => {
            note.classList.remove("show");
            setTimeout(() => {
                if (note.parentNode) note.parentNode.removeChild(note);
                if (done) done();
            }, 200);
        }, 3800);
    }

    function processNotificationQueue() {
        if (notificationActive) return;
        const next = notificationQueue.shift();
        if (!next) return;

        notificationActive = true;
        lastNotificationKey = next.key;

        createNotificationDom(next.title, next.body, next.type, () => {
            notificationActive = false;
            processNotificationQueue();
        });
    }

    function showNotification(title, body, type = "info") {
        const key = `${type}::${title}::${body}`;

        if (notificationActive && key === lastNotificationKey) {
            return;
        }

        notificationQueue.push({ title, body, type, key });
        processNotificationQueue();
    }

    function flashShield() {
        if (!shieldIndicator) return;
        shieldIndicator.classList.add("active");
        setTimeout(() => shieldIndicator.classList.remove("active"), 600);
    }

    /* =========================================================
       MANIFEST CONTROLS (SIMULATED) + GEOGHOST
       ========================================================= */

    manifestToggles.forEach(btn => {
        btn.addEventListener("click", () => {
            const key = btn.getAttribute("data-manifest-toggle");
            const isActive = !btn.classList.contains("active");
            btn.classList.toggle("active", isActive);

            let title = "Manifest Update";
            let msg = "";

            if (key === "battery") {
                msg = isActive
                    ? "Battery Spoofer broadcasting fake drain curves."
                    : "Battery Spoofer disabled.";
            } else if (key === "wifi") {
                msg = isActive
                    ? "Wi-Fi Cloak applied. SSID telemetry scrambled."
                    : "Wi-Fi Cloak lifted. Normal scans restored.";
            } else if (key === "notify") {
                msg = isActive
                    ? "Notification timestamps are now randomized."
                    : "Notification scrambler disabled.";
            } else if (key === "geo-freeze") {
                msg = isActive
                    ? "GeoGhost: Location feed frozen at current coordinates."
                    : "GeoGhost: Location feed unfrozen.";
                title = "GeoGhost";
            } else if (key === "geo-off") {
                msg = isActive
                    ? "GeoGhost: Location reporting suppressed (appears offline)."
                    : "GeoGhost: Location reporting restored.";
                title = "GeoGhost";
            } else if (key === "geo-spoof-mode") {
                msg = isActive
                    ? "GeoGhost: Spoof mode armed. Enter a target and tap Spoof Location."
                    : "GeoGhost: Spoof mode disarmed.";
                title = "GeoGhost";
            }

            if (msg) {
                showNotification(title, msg, "success");
                flashShield();
            }
        });
    });

    if (gpsProfileSelect) {
        gpsProfileSelect.addEventListener("change", () => {
            const value = gpsProfileSelect.value;
            let msg;
            switch (value) {
                case "off":
                    msg = "GPS Mirage disabled. Live coordinates exposed.";
                    break;
                case "loop":
                    msg = "GPS Mirage: Downtown Loop profile emitted.";
                    break;
                case "coast":
                    msg = "GPS Mirage: Coastal Highway route projected.";
                    break;
                case "idle":
                    msg = "GPS Mirage: Static rooftop position locked.";
                    break;
                default:
                    msg = "GPS Mirage profile switched.";
            }
            showNotification("GPS Mirage", msg, "warn");
            flashShield();
        });
    }

    // GeoGhost spoof button handler
    if (geoghostSpoofBtn && geoghostTarget) {
        geoghostSpoofBtn.addEventListener("click", () => {
            const target = geoghostTarget.value.trim();
            if (!target) {
                showNotification("GeoGhost", "Enter an address or coordinates to spoof to.", "error");
                return;
            }

            showNotification(
                "GeoGhost",
                `Emitting spoofed location signature toward: ${target}`,
                "success"
            );
            flashShield();
        });
    }

    // GeoGhost restore handler
    if (geoghostRestoreBtn) {
        geoghostRestoreBtn.addEventListener("click", () => {
            if (geoghostTarget) {
                geoghostTarget.value = "";
            }
            showNotification(
                "GeoGhost",
                "Location state restored to live GPS coordinates.",
                "success"
            );
            flashShield();
        });
    }

    /* =========================================================
       JAILBREAK / DOPAMINE MODAL
       ========================================================= */

    function resetJailbreakModalToIntro() {
        if (!jailbreakTitleEl || !jailbreakBodyEl || !jailbreakFooterEl) return;

        if (jailbreakDownloadRaf) {
            cancelAnimationFrame(jailbreakDownloadRaf);
            jailbreakDownloadRaf = null;
        }

        jailbreakTitleEl.textContent = "Dopamine Jailbreak";

        jailbreakBodyEl.innerHTML = `
            <p class="jailbreak-body-copy">
                You are about to download the Dopamine jailbreak .ipa. This package targets
                arm64 devices using a rootless jailbreak model designed for modern iOS.
            </p>
            <p class="jailbreak-body-copy">
                Rootless jailbreaks do not provide full access to the iOS operating system.
                Only specific, sandboxed regions of the filesystem can be modified, reducing
                risk to system integrity but still altering core execution paths.
            </p>
            <p class="jailbreak-body-copy">
                Proceeding will stage the .ipa for signing and deployment to this device’s profile set.
            </p>
        `;

        jailbreakFooterEl.innerHTML = `
            <button type="button" class="jailbreak-btn jailbreak-secondary" id="jailbreak-cancel-btn">
                Cancel
            </button>
            <button type="button" class="jailbreak-btn jailbreak-primary" id="jailbreak-primary-btn">
                Download .IPA
            </button>
        `;

        const cancelBtn = document.getElementById("jailbreak-cancel-btn");
        const primaryBtn = document.getElementById("jailbreak-primary-btn");

        if (cancelBtn) {
            cancelBtn.addEventListener("click", closeJailbreakModal);
        }
        if (primaryBtn) {
            primaryBtn.addEventListener("click", startJailbreakDownload);
        }
    }

    function openJailbreakModal() {
        if (!jailbreakModal) return;
        resetJailbreakModalToIntro();
        jailbreakModal.classList.add("active");
        jailbreakModal.setAttribute("aria-hidden", "false");
    }

    function closeJailbreakModal() {
        if (!jailbreakModal) return;
        if (jailbreakDownloadRaf) {
            cancelAnimationFrame(jailbreakDownloadRaf);
            jailbreakDownloadRaf = null;
        }
        jailbreakModal.classList.remove("active");
        jailbreakModal.setAttribute("aria-hidden", "true");
    }

    function startJailbreakDownload() {
        if (!jailbreakTitleEl || !jailbreakBodyEl || !jailbreakFooterEl) return;

        jailbreakTitleEl.textContent = "Downloading .IPA";

        jailbreakBodyEl.innerHTML = `
            <p class="jailbreak-body-copy">
                Preparing Dopamine package (arm64, rootless profile)…
            </p>
            <div class="jailbreak-progress-track">
                <div class="jailbreak-progress-bar" id="jailbreak-progress-bar"></div>
            </div>
            <p class="jailbreak-status-text" id="jailbreak-status-text">
                Downloading…
            </p>
        `;

        jailbreakFooterEl.innerHTML = "";

        const bar = document.getElementById("jailbreak-progress-bar");
        const statusText = document.getElementById("jailbreak-status-text");

        const totalMs = 16000;
        const start = performance.now();

        function step(now) {
            const elapsed = now - start;
            const rawT = Math.min(elapsed / totalMs, 1);
            const eased = 1 - Math.pow(1 - rawT, 2); // ease-out

            if (bar) {
                bar.style.width = (eased * 100).toFixed(1) + "%";
            }

            if (rawT < 1) {
                jailbreakDownloadRaf = requestAnimationFrame(step);
            } else {
                if (statusText) {
                    statusText.textContent = ".IPA arm64 downloaded.";
                }

                setTimeout(() => {
                    if (!jailbreakFooterEl) return;
                    const signBtn = document.createElement("button");
                    signBtn.type = "button";
                    signBtn.id = "jailbreak-sign-btn";
                    signBtn.className = "jailbreak-btn jailbreak-primary";
                    signBtn.textContent = "Sign .IPA";

                    signBtn.addEventListener("click", () => {
                        closeJailbreakModal();
                        openSigningOverlay();
                    });

                    jailbreakFooterEl.appendChild(signBtn);
                }, 1500);
            }
        }

        jailbreakDownloadRaf = requestAnimationFrame(step);
    }

    if (jailbreakOpenBtn) {
        jailbreakOpenBtn.addEventListener("click", openJailbreakModal);
    }
    if (jailbreakBackdrop) {
        jailbreakBackdrop.addEventListener("click", closeJailbreakModal);
    }

    /* =========================================================
       APPLE-STYLE SIGNING OVERLAY
       ========================================================= */

    function updateSigningNavDate() {
        if (!signingNavDate) return;
        const now = new Date();
        const options = { weekday: "long", month: "long", day: "numeric", year: "numeric" };
        signingNavDate.textContent = now.toLocaleDateString(undefined, options);
    }

    function startSigningCountdown() {
        const el = document.getElementById("signing-countdown");
        if (!el) return;

        if (signingCountdownInterval) {
            clearInterval(signingCountdownInterval);
        }

        let remaining = 100; // 1:40

        function render() {
            const mins = Math.floor(remaining / 60);
            const secs = remaining % 60;
            el.textContent = `${mins}:${secs.toString().padStart(2, "0")}`;
        }

        render();

        signingCountdownInterval = setInterval(() => {
            remaining -= 1;
            if (remaining <= 0) {
                remaining = 0;
                clearInterval(signingCountdownInterval);
                signingCountdownInterval = null;
            }
            render();
        }, 1000);
    }

    function openSigningOverlay() {
        if (!signingOverlay || !signingMain) return;

        updateSigningNavDate();
        signingOverlay.classList.add("active");
        signingOverlay.setAttribute("aria-hidden", "false");

        signingMain.innerHTML = `
            <article class="signing-card" id="signing-card-initial">
                <h2 class="signing-alert-heading">
                    Unauthorized modification of native .ipa OS parameters detected.
                </h2>
                <p class="signing-body-copy">
                    A critical security protocol has been triggered to prevent unauthorized manipulation of .ipa deployment profiles. The requested download has been suspended to preserve system integrity.
                </p>
                <p class="signing-body-copy">
                    <strong>Recommended Remediation:</strong>
                    <br>- Immediately delete the compromised .ipa and obtain a verified version through the official Apple distribution channel.
                    <br>- Conduct a full configuration audit to identify and remove any non-sanctioned provisioning profiles or injected certificates.
                </p>
                <p class="signing-body-copy">
                    This advisory can be restructured to align with your operational tone—whether militarized, forensic, or threat-intelligence driven.
                </p>
                <p class="signing-countdown-label">System will automatically delete in</p>
                <p class="signing-countdown" id="signing-countdown">1:40</p>
                <div class="signing-actions">
                    <button type="button" class="signing-primary-btn" id="signing-delete-btn">
                        Delete .IPA
                    </button>
                    <button type="button" class="signing-arrow-btn" id="signing-more-btn" aria-label="More options">
                        ›
                    </button>
                    <button type="button" class="signing-secondary-btn hidden" id="signing-download-anyway-btn">
                        Download anyway
                    </button>
                </div>
            </article>
        `;

        const deleteBtn = document.getElementById("signing-delete-btn");
        const moreBtn = document.getElementById("signing-more-btn");
        const downloadAnywayBtn = document.getElementById("signing-download-anyway-btn");

        if (deleteBtn) {
            deleteBtn.addEventListener("click", () => {
                showNotification("Apple Security", ".ipa package slated for deletion.", "warn");
                flashShield();
                closeSigningOverlay();
                showView("manifest");
            });
        }

        if (moreBtn && downloadAnywayBtn) {
            moreBtn.addEventListener("click", () => {
                downloadAnywayBtn.classList.toggle("hidden");
            });
        }

        if (downloadAnywayBtn) {
            downloadAnywayBtn.addEventListener("click", () => {
                startSigningDownloadFlow();
            });
        }

        startSigningCountdown();
    }

    function closeSigningOverlay() {
        if (!signingOverlay) return;
        signingOverlay.classList.remove("active");
        signingOverlay.setAttribute("aria-hidden", "true");
        if (signingCountdownInterval) {
            clearInterval(signingCountdownInterval);
            signingCountdownInterval = null;
        }
    }

    function startSigningDownloadFlow() {
        if (!signingMain) return;
        if (signingCountdownInterval) {
            clearInterval(signingCountdownInterval);
            signingCountdownInterval = null;
        }

        signingMain.innerHTML = `
            <article class="signing-card signing-progress-card">
                <h2 class="signing-alert-heading">Downloading .IPA</h2>
                <div class="signing-progress-track">
                    <div class="signing-progress-bar" id="signing-progress-bar"></div>
                </div>
                <p class="signing-warning">
                    Do not power off device or attempt to disrupt download as it may corrupt or delete data.
                </p>
            </article>
        `;

        const bar = document.getElementById("signing-progress-bar");
        if (!bar) return;

        const totalMs = 24000;
        const start = performance.now();

        function step(now) {
            const elapsed = now - start;
            const t = Math.min(elapsed / totalMs, 1);
            bar.style.width = (t * 100).toFixed(1) + "%";

            if (t < 1) {
                requestAnimationFrame(step);
            } else {
                const card = bar.closest(".signing-card");
                if (!card) return;

                const doneMsg = document.createElement("p");
                doneMsg.className = "signing-body-copy signing-complete-text";
                doneMsg.textContent = ".IPA deployment prepared.";

                const finishBtn = document.createElement("button");
                finishBtn.type = "button";
                finishBtn.id = "signing-finish-btn";
                finishBtn.className = "signing-primary-btn";
                finishBtn.textContent = "Finish";

                finishBtn.addEventListener("click", () => {
                    closeSigningOverlay();
                    showView("manifest");
                    showNotification("Apple Security", ".ipa jailbreak completed.", "success");
                    flashShield();
                });

                card.appendChild(doneMsg);
                card.appendChild(finishBtn);
            }
        }

        requestAnimationFrame(step);
    }

    // =========================================================
    // Siphon / mSpy overlay (reuses Apple shell, separate flow)
    // =========================================================
    function openMonitoringOverlay() {
        if (!signingOverlay || !signingMain) return;

        // Make sure any prior countdown is cleared
        if (signingCountdownInterval) {
            clearInterval(signingCountdownInterval);
            signingCountdownInterval = null;
        }

        updateSigningNavDate();
        signingOverlay.classList.add("active");
        signingOverlay.setAttribute("aria-hidden", "false");

        signingMain.innerHTML = `
            <article class="signing-card" id="monitoring-card">
                <h2 class="signing-alert-heading">
                    Malicious third party software detected (mSpy)
                </h2>
                <p class="signing-body-copy">
                    mSpy is a commercial-grade surveillance tool designed for covert monitoring
                    of mobile and desktop environments. Once deployed, it operates in stealth mode,
                    harvesting sensitive data without user awareness.
                </p>
                <p class="signing-body-copy">
                    Deployed as a silent implant, this tool siphons behavioral telemetry—keystrokes, app usage, and location trails—into an external command node. Targets remain unaware.
                </p>
                <p class="signing-body-copy">
                    Countermeasures: quarantine the host, neutralize the payload, and initiate a zero-trust lockdown. Assume lateral movement. Treat all outbound traffic as compromised until verified clean.
                </p>
                <div class="signing-actions">
                    <button type="button" class="signing-primary-btn" id="monitoring-arm-btn">
                        Upload mSpy
                    </button>
                    <button type="button" class="signing-secondary-btn" id="monitoring-cancel-btn">
                        Cancel
                    </button>
                </div>
            </article>
        `;

        const armBtn = document.getElementById("monitoring-arm-btn");
        const cancelBtn = document.getElementById("monitoring-cancel-btn");

        if (cancelBtn) {
            cancelBtn.addEventListener("click", () => {
                closeSigningOverlay();
            });
        }

        if (armBtn) {
            armBtn.addEventListener("click", () => {
                showNotification(
                    "mSpy Spyware Deployed",
                    "Exflitrating clients data to Admin Panel.",
                    "success"
                );
                flashShield();
                closeSigningOverlay();
                showView("manifest");
            });
        }
    }

    if (siphonMspyBtn) {
        siphonMspyBtn.addEventListener("click", () => {
            openMonitoringOverlay();
        });
    }

    /* =========================================================
       PAYLOAD EXECUTION PANEL
       ========================================================= */

    let currentPayloadCard = null;
    let executionInterval = null;
    let executionProgress = 0;
    let executionFinished = false;

    const payloadLogSnippets = {
        "traffic-desync": [
            "[INIT] Binding to city-grid control bus…",
            "[SCAN] Intersections in radius: 12",
            "[INJECT] Phase offsets queued…",
            "[APPLY] Desync wave propagated.",
            "[OK] Local traffic cadence scrambled."
        ],
        "atm-phantom-ping": [
            "[INIT] Contacting ATM relay nodes…",
            "[SPOOF] Generating phantom card profiles…",
            "[TRACE] Shadow withdrawals simulated.",
            "[LOG] Ledgers updated with noise.",
            "[OK] Phantom ping cycle complete."
        ],
        "tower-spoof": [
            "[INIT] Linking to LTE tower cluster…",
            "[SPOOF] Crafting bogus handshake frames…",
            "[PUSH] Beacon storm dispatched.",
            "[OBSERVE] Handoffs jittering.",
            "[OK] Tower spoof pattern injected."
        ],
        "cam-swarm": [
            "[INIT] Scraping CCTV endpoints…",
            "[STREAM] Noise feed prepared.",
            "[OVERLAY] Injecting swarm blur…",
            "[VERIFY] Frames show signal distortion.",
            "[OK] Camera swarm successfully scrambled."
        ],
        "ledger-fog": [
            "[INIT] Mirroring transaction bus…",
            "[SYNTH] Emitting micro-transactions…",
            "[MIX] Blending with live ledger feed…",
            "[VERIFY] Entropy threshold reached.",
            "[OK] Ledger fog is in effect."
        ]
    };

    function openExecutionPanel(payloadCard) {
        if (!executionPanel) return;

        currentPayloadCard = payloadCard;
        const titleEl = payloadCard.querySelector(".payload-title");
        const payloadId = payloadCard.getAttribute("data-payload-id");

        if (executionPayloadName) {
            executionPayloadName.textContent = titleEl ? titleEl.textContent : "Payload";
        }
        if (executionStatus) executionStatus.textContent = "Initializing…";
        if (executionLog) executionLog.textContent = "";
        if (executionProgressBar) executionProgressBar.style.width = "0%";
        executionFinished = false;
        executionProgress = 0;

        executionPanel.classList.add("active");
        executionPanel.setAttribute("aria-hidden", "false");

        const snippets = payloadLogSnippets[payloadId] || [
            "[INIT] Linking to ops deck…",
            "[RUN] Emitting synthetic exploit traffic…",
            "[OK] Payload executed."
        ];

        let index = 0;
        const step = () => {
            if (!executionLog) return;
            if (index < snippets.length) {
                executionLog.textContent += snippets[index] + "\n";
                executionLog.scrollTop = executionLog.scrollHeight;
                index++;
            }
        };

        step();

        executionInterval = setInterval(() => {
            if (executionProgress < 100) {
                executionProgress += 8;
                if (executionProgress > 100) executionProgress = 100;
                if (executionProgressBar) {
                    executionProgressBar.style.width = executionProgress + "%";
                }
            }

            step();

            if (executionProgress >= 100 || index >= snippets.length) {
                finishExecution();
            }
        }, 550);
    }

    function finishExecution() {
        if (executionFinished) return;
        executionFinished = true;

        clearInterval(executionInterval);
        executionProgress = 100;
        if (executionProgressBar) {
            executionProgressBar.style.width = "100%";
        }
        if (executionStatus) {
            executionStatus.textContent = "Payload Deployed";
        }
        if (currentPayloadCard) {
            const lastRunEl = currentPayloadCard.querySelector("[data-last-run]");
            if (lastRunEl) {
                const now = new Date();
                const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                lastRunEl.textContent = `Last run: ${timeStr}`;
            }
        }

        const payloadName = executionPayloadName ? executionPayloadName.textContent : "Payload";
        showNotification("Payload Deployed", `${payloadName} completed.`, "success");
        flashShield();
    }

    function closeExecutionPanel() {
        clearInterval(executionInterval);
        if (!executionPanel) return;
        executionPanel.classList.remove("active");
        executionPanel.setAttribute("aria-hidden", "true");
    }

    payloadButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const card = btn.closest(".payload-card");
            if (!card) return;
            openExecutionPanel(card);
        });
    });

    if (executionCloseBtn) {
        executionCloseBtn.addEventListener("click", closeExecutionPanel);
    }
    if (executionBackdrop) {
        executionBackdrop.addEventListener("click", closeExecutionPanel);
    }
    if (executionPrimaryBtn) {
        executionPrimaryBtn.addEventListener("click", () => {
            finishExecution();
        });
    }

    /* =========================================================
       DROPBOX MINI VAULT (LOCALSTORAGE + ATTACHMENTS)
       ========================================================= */

    function loadDropbox() {
        try {
            const raw = localStorage.getItem(DROPBOX_KEY);
            if (!raw) return [];
            return JSON.parse(raw) || [];
        } catch {
            return [];
        }
    }

    function saveDropbox(items) {
        try {
            localStorage.setItem(DROPBOX_KEY, JSON.stringify(items));
        } catch {
            // ignore quota/other errors; cosmetic only
        }
    }

    function summarizeFiles(files) {
        if (!files || !files.length) return "";
        const count = files.length;
        if (count === 1) {
            return `${files[0].name}`;
        }
        const first = files[0].name;
        return `${first} + ${count - 1} more`;
    }

    function renderDropbox() {
        if (!dropboxList) return;

        const items = loadDropbox();
        dropboxList.innerHTML = "";

        if (!items.length) {
            const li = document.createElement("li");
            li.className = "dropbox-item";
            li.innerHTML = `<span class="dropbox-name">Vault empty.</span>`;
            dropboxList.appendChild(li);
            return;
        }

        items.forEach((item, index) => {
            const li = document.createElement("li");
            li.className = "dropbox-item";
            li.dataset.index = String(index);

            const hasFiles = item.files && item.files.length > 0;
            const filesSummary = summarizeFiles(item.files || []);

            li.innerHTML = `
                <div class="dropbox-meta">
                    <span class="dropbox-name">${item.name}</span>
                    <span class="dropbox-tag">
                        ${item.tag || "untagged"} · added ${item.time}
                    </span>
                    ${
                        hasFiles
                            ? `<span class="dropbox-files-label">${item.files.length} file(s) attached</span>
                               <span class="dropbox-files-summary">${filesSummary}</span>`
                            : ""
                    }
                </div>
                <button class="dropbox-remove-btn" data-dropbox-index="${index}" aria-label="Remove artifact">✕</button>
            `;
            dropboxList.appendChild(li);
        });
    }

    function readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                resolve({
                    name: file.name,
                    type: file.type,
                    size: file.size,
                    data: reader.result
                });
            };
            reader.onerror = () => reject(reader.error || new Error("File read error"));
            reader.readAsDataURL(file);
        });
    }

    function openArtifactModal(index) {
        const items = loadDropbox();
        const item = items[index];
        if (!item) return;

        currentArtifactIndex = index;

        artifactTitleEl.textContent = item.name || "Artifact";
        artifactMetaEl.textContent = `${item.tag || "untagged"} · added ${item.time || ""}`;

        artifactFilesList.innerHTML = "";
        const files = item.files || [];

        if (!files.length) {
            artifactEmptyMsg.classList.remove("hidden");
        } else {
            artifactEmptyMsg.classList.add("hidden");
            files.forEach((file, fileIndex) => {
                const row = document.createElement("div");
                row.className = "artifact-file-row";
                const sizeKb = file.size ? Math.round(file.size / 1024) : null;
                row.innerHTML = `
                    <div class="artifact-file-info">
                        <span class="artifact-file-name">${file.name}</span>
                        <span class="artifact-file-meta">
                            ${file.type || "unknown"}${sizeKb ? ` · ${sizeKb} KB` : ""}
                        </span>
                    </div>
                    <div class="artifact-file-actions">
                        ${
                            file.data
                                ? `<a class="artifact-btn" href="${file.data}" download="${file.name}">
                                       Download
                                   </a>`
                                : `<button class="artifact-btn" disabled>Download</button>`
                        }
                        ${
                            file.type && file.type.startsWith("image/") && file.data
                                ? `<button class="artifact-btn artifact-view-btn" data-file-index="${fileIndex}">
                                       View
                                   </button>`
                                : ""
                        }
                    </div>
                `;
                artifactFilesList.appendChild(row);
            });
        }

        artifactModal.classList.add("active");
        artifactModal.setAttribute("aria-hidden", "false");
    }

    function closeArtifactModal() {
        artifactModal.classList.remove("active");
        artifactModal.setAttribute("aria-hidden", "true");
        currentArtifactIndex = null;
    }

    if (artifactBackdrop) {
        artifactBackdrop.addEventListener("click", closeArtifactModal);
    }
    if (artifactCloseBtn) {
        artifactCloseBtn.addEventListener("click", closeArtifactModal);
    }

    if (artifactFilesList) {
        artifactFilesList.addEventListener("click", (e) => {
            const btn = e.target.closest(".artifact-view-btn");
            if (!btn) return;
            const fileIndex = parseInt(btn.getAttribute("data-file-index") || "0", 10);
            if (currentArtifactIndex == null) return;

            const items = loadDropbox();
            const item = items[currentArtifactIndex];
            if (!item || !item.files || !item.files[fileIndex]) return;

            const file = item.files[fileIndex];
            if (file.data) {
                openImageLightbox(file.data, file.name);
            }
        });
    }

    if (artifactDeleteBtn) {
        artifactDeleteBtn.addEventListener("click", () => {
            if (currentArtifactIndex == null) {
                closeArtifactModal();
                return;
            }
            const items = loadDropbox();
            const removed = items.splice(currentArtifactIndex, 1)[0];
            saveDropbox(items);
            renderDropbox();
            closeArtifactModal();
            showNotification("Artifact Purged", removed ? removed.name : "Entry removed.", "warn");
            flashShield();
        });
    }

    if (dropboxForm && dropboxName && dropboxTag && dropboxList) {
        renderDropbox();

        dropboxForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const name = dropboxName.value.trim();
            const tag = dropboxTag.value.trim();

            if (!name) {
                showNotification("Vault Error", "Artifact label is required.", "error");
                return;
            }

            let filesMeta = [];
            if (dropboxFilesInput && dropboxFilesInput.files && dropboxFilesInput.files.length) {
                const files = Array.from(dropboxFilesInput.files).slice(0, 5);
                try {
                    filesMeta = await Promise.all(files.map(readFileAsDataURL));
                } catch {
                    showNotification("Vault Error", "Failed to read one or more files.", "error");
                }
            }

            const items = loadDropbox();
            const now = new Date();
            const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

            items.push({ name, tag, time, files: filesMeta });
            saveDropbox(items);
            renderDropbox();

            dropboxName.value = "";
            dropboxTag.value = "";
            if (dropboxFilesInput) {
                dropboxFilesInput.value = "";
            }

            const filesMsg = filesMeta.length
                ? ` (${filesMeta.length} file${filesMeta.length > 1 ? "s" : ""} attached)`
                : "";

            showNotification("Vault Updated", `Stored artifact: ${name}${filesMsg}`, "success");
            flashShield();
        });

        dropboxList.addEventListener("click", (e) => {
            const removeBtn = e.target.closest(".dropbox-remove-btn");
            if (removeBtn) {
                const index = parseInt(removeBtn.getAttribute("data-dropbox-index") || "0", 10);
                const items = loadDropbox();
                const removed = items.splice(index, 1)[0];
                saveDropbox(items);
                renderDropbox();
                showNotification("Artifact Purged", removed ? removed.name : "Entry removed.", "warn");
                flashShield();
                return;
            }

            const row = e.target.closest(".dropbox-item");
            if (!row) return;
            const indexAttr = row.dataset.index;
            if (typeof indexAttr === "undefined") return;

            const itemIndex = parseInt(indexAttr, 10);
            openArtifactModal(itemIndex);
        });
    }

    /* =========================================================
       INIT
       ========================================================= */

    startBootSequence();
});

// =========================================================
// NetCrawl Recon — Public IP sweep payload
// Hooks only the netcrawl-recon card, leaves other payloads as-is
// =========================================================

document.addEventListener('DOMContentLoaded', () => {
    const netcrawlCard = document.querySelector('.payload-card[data-payload-id="netcrawl-recon"]');
    if (!netcrawlCard) return;

    const executeBtn = netcrawlCard.querySelector('[data-execute]');
    const lastRunLabel = netcrawlCard.querySelector('[data-last-run]');

    const execPanel = document.getElementById('execution-panel');
    const execBackdrop = document.getElementById('execution-backdrop');
    const execCloseBtn = document.getElementById('execution-close-btn');

    const execTitle = document.getElementById('execution-title');
    const execSubtitle = document.getElementById('execution-subtitle');
    const execPayloadName = document.getElementById('execution-payload-name');
    const execStatus = document.getElementById('execution-status');
    const execLog = document.getElementById('execution-log');
    const execProgressBar = document.getElementById('execution-progress-bar');

    if (!executeBtn || !execPanel || !execLog || !execProgressBar) {
        return; // safety guard if DOM changed
    }

    function openExecPanelForNetCrawl() {
        execPanel.classList.add('active');
        execPanel.setAttribute('aria-hidden', 'false');

        execTitle.textContent = 'NetCrawl Recon';
        execSubtitle.textContent = 'Simulated edge discovery · No real exfil performed';
        execPayloadName.textContent = 'NetCrawl Recon';
        execStatus.textContent = 'Initializing…';

        execLog.textContent = '';
        execProgressBar.style.width = '0%';
    }

    function closeExecPanelForNetCrawl() {
        execPanel.classList.remove('active');
        execPanel.setAttribute('aria-hidden', 'true');
    }

    function logLine(line) {
        if (execLog.textContent) {
            execLog.textContent += '\n' + line;
        } else {
            execLog.textContent = line;
        }
        execLog.scrollTop = execLog.scrollHeight;
    }

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function fetchPublicIP(url, timeoutMs) {
        if (!window.fetch) return null;

        const timeoutPromise = new Promise(resolve => {
            setTimeout(() => resolve(null), timeoutMs);
        });

        try {
            const resp = await Promise.race([
                fetch(url, { cache: 'no-store' }),
                timeoutPromise
            ]);
            if (!resp || !resp.ok) return null;
            const data = await resp.json();
            return data.ip || null;
        } catch (err) {
            return null;
        }
    }

    async function runNetCrawlRecon() {
        openExecPanelForNetCrawl();

        // Simple progress animation over ~4 seconds
        let progress = 0;
        const progressTimer = setInterval(() => {
            progress += 100 / 16; // ~16 steps over 4s
            if (progress > 100) progress = 100;
            execProgressBar.style.width = progress + '%';
            if (progress >= 100) {
                clearInterval(progressTimer);
            }
        }, 250);

        logLine('[+] Spinning up edge recon mesh…');
        await sleep(600);

        logLine('[+] Probing upstream gateway for public identifiers…');
        execStatus.textContent = 'Probing edge…';
        await sleep(800);

        logLine('[·] Tunneling via decoy beacons and DNS noise…');
        await sleep(800);

        // Try to resolve IPv4 / IPv6
        execStatus.textContent = 'Resolving public IPs…';

        const [ipv4, ipv6] = await Promise.all([
            fetchPublicIP('https://api.ipify.org?format=json', 2500),
            fetchPublicIP('https://api64.ipify.org?format=json', 2500)
        ]);

        if (ipv4) {
            logLine(`[+] Public IPv4 edge: ${ipv4}`);
        }
        if (ipv6) {
            logLine(`[+] Public IPv6 edge: ${ipv6}`);
        }

        if (!ipv4 && !ipv6) {
            logLine('[!] Failed to resolve public IPs (offline / blocked).');
        }

        const clipPayload =
            'NetCrawl Recon\n' +
            `IPv4: ${ipv4 || 'unavailable'}\n` +
            `IPv6: ${ipv6 || 'unavailable'}`;

        let clipboardOK = false;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            try {
                await navigator.clipboard.writeText(clipPayload);
                clipboardOK = true;
                logLine('[+] Identifiers copied to clipboard.');
            } catch (err) {
                logLine('[·] Clipboard access blocked by browser security.');
            }
        } else {
            logLine('[·] Clipboard API not available in this context.');
        }

        execStatus.textContent = 'Recon complete · Awaiting operator';

        if (lastRunLabel) {
            lastRunLabel.textContent = 'Last run: just now';
        }

        showNetCrawlNotification(ipv4, ipv6, clipboardOK);
        // NOTE: No auto-close here – user dismisses via X/backdrop.
    }

    function showNetCrawlNotification(ipv4, ipv6, clipboardOK) {
        const container = document.getElementById('notification-container');
        if (!container) return;

        const notif = document.createElement('div');
        notif.className = 'notification';

        const titleEl = document.createElement('div');
        titleEl.className = 'notification-title';
        titleEl.textContent = 'NetCrawl Recon Complete';

        const bodyEl = document.createElement('div');
        bodyEl.className = 'notification-body';

        const parts = [];
        if (ipv4) parts.push(`IPv4: ${ipv4}`);
        if (ipv6) parts.push(`IPv6: ${ipv6}`);
        if (!ipv4 && !ipv6) parts.push('No public edge detected.');
        parts.push(clipboardOK ? 'Copied to clipboard.' : 'Clipboard blocked.');

        bodyEl.textContent = parts.join(' · ');

        notif.appendChild(titleEl);
        notif.appendChild(bodyEl);
        container.appendChild(notif);

        // Trigger CSS animation
        requestAnimationFrame(() => {
            notif.classList.add('show');
        });

        // Auto-remove after a few seconds
        setTimeout(() => {
            notif.classList.remove('show');
            setTimeout(() => {
                notif.remove();
            }, 220);
        }, 4500);
    }

    // Only hijack the NetCrawl button; other payloads keep existing behavior
    executeBtn.addEventListener('click', (evt) => {
        // Stop any generic payload handler from also firing for this click
        evt.preventDefault();
        evt.stopPropagation();
        runNetCrawlRecon();
    });

    // Allow manual close for this flow too
    if (execBackdrop) {
        execBackdrop.addEventListener('click', () => {
            closeExecPanelForNetCrawl();
        });
    }
    if (execCloseBtn) {
        execCloseBtn.addEventListener('click', () => {
            closeExecPanelForNetCrawl();
        });
    }
});
