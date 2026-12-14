// Start the LinuxServer kclient audio stream without a click on the speaker icon.
// Browsers block audio until the user interacts with the page, so the stream
// starts on the first click, tap or key press. The speaker button stays a normal
// mute toggle.
(function () {
  var GESTURES = ["pointerdown", "keydown"];
  var done = false;

  function audioIsOn() {
    var button = document.getElementById("audioButton");
    return button !== null && button.classList.contains("icons-selected");
  }

  function onGesture(event) {
    if (done) return;
    var button = document.getElementById("audioButton");
    if (typeof window.audio !== "function" || button === null) return;
    // The user's own click on the speaker button decides on or off.
    if (event.target === button || (event.target.closest && event.target.closest("#audioButton"))) {
      done = true;
      return;
    }
    done = true;
    if (!audioIsOn()) {
      window.audio();
    }
  }

  function bind(doc) {
    GESTURES.forEach(function (name) {
      doc.addEventListener(name, onGesture, true);
    });
  }

  // The VNC screen is an iframe, so listen there too. Same origin, so this works.
  function bindFrame() {
    var frame = document.querySelector("iframe.vnc");
    if (frame === null) return;
    try {
      var doc = frame.contentDocument;
      if (doc !== null && !doc.kclientAudioBound) {
        doc.kclientAudioBound = true;
        bind(doc);
      }
    } catch (error) {
      // Frame not ready yet, or not same origin. Try again on the next load.
    }
  }

  bind(document);

  var frame = document.querySelector("iframe.vnc");
  if (frame !== null) {
    frame.addEventListener("load", function () {
      setTimeout(bindFrame, 500);
    });
    setTimeout(bindFrame, 1500);
  }
})();
