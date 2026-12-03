/* Browser-side camera helper.
 *
 * Captures frames from the *viewer's* device camera (navigator.mediaDevices.getUserMedia)
 * so the app does NOT require a webcam attached to the server. This is what makes
 * camera features work on hosted platforms like Render, where there is no server camera.
 *
 * Requires a secure context: HTTPS, or http://localhost. On Render, your app is served
 * over HTTPS, so navigator.mediaDevices is available. The user must grant permission.
 */
(function () {
  function supported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }

  function stop(videoEl) {
    if (!videoEl) return;
    var stream = videoEl._browserCameraStream || videoEl.srcObject;
    if (stream && stream.getTracks) {
      stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
    }
    videoEl._browserCameraStream = null;
    try { videoEl.srcObject = null; } catch (e) {}
  }

  // Start the viewer's camera into a <video> element. Tries several constraints
  // (like the instructor page) and falls back to a plain `video: true`.
  function start(videoEl, options) {
    options = options || {};
    if (!videoEl) return Promise.reject(new Error("No video element."));
    if (!supported()) {
      return Promise.reject(new Error(
        "Camera access is not supported in this browser/context. Use HTTPS or localhost, or upload photos instead."
      ));
    }
    stop(videoEl);
    var facingMode = options.facingMode || "user";
    var constraintsList = [
      { video: { facingMode: facingMode, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
      { video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
      { video: true, audio: false }
    ];
    var i = 0;
    function attempt() {
      if (i >= constraintsList.length) {
        return Promise.reject(new Error(
          "Could not access camera. Check browser permission, OS privacy settings, and that no other app is using it. Or upload photos instead."
        ));
      }
      return navigator.mediaDevices.getUserMedia(constraintsList[i++]).then(function (stream) {
        videoEl._browserCameraStream = stream;
        videoEl.srcObject = stream;
        videoEl.setAttribute("playsinline", "");
        videoEl.muted = true;
        videoEl.autoplay = true;
        var p = videoEl.play();
        if (p && p.catch) p.catch(function () {});
        return stream;
      }).catch(function (err) {
        var name = err && err.name ? err.name : "";
        // Retry only for "wrong constraints / no such device" style errors.
        if (name === "OverconstrainedError" || name === "NotFoundError" || name === "TypeError") {
          return attempt();
        }
        throw err; // e.g. NotAllowedError / SecurityError — do not retry blindly
      });
    }
    return attempt();
  }

  // Grab a single JPEG frame from a playing <video>. Returns a Promise<Blob>.
  function captureBlob(videoEl, opts) {
    opts = opts || {};
    if (!videoEl) return Promise.reject(new Error("No video element."));
    var w = videoEl.videoWidth, h = videoEl.videoHeight;
    if (!w || !h) return Promise.reject(new Error("Camera is not ready. Wait for the preview, then try again."));
    var canvas = opts.canvas || document.createElement("canvas");
    var maxW = opts.maxWidth || 1280;
    var scale = w > maxW ? maxW / w : 1;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    var ctx = canvas.getContext("2d");
    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (blob && blob.size) resolve(blob);
        else reject(new Error("Could not encode photo. Please try again."));
      }, "image/jpeg", opts.quality || 0.92);
    });
  }

  window.BrowserCamera = { supported: supported, start: start, stop: stop, captureBlob: captureBlob };
})();
