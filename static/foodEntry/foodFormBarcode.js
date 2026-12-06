function FoodFormBarcode(addFood) {
  let stream = null;
  let detector = null;

  const container = document.createElement("div");
  container.className = "foodForm barcodeFoodForm";

  const video = document.createElement("video");
  video.setAttribute("playsinline", "");
  video.muted = true;
  video.style.width = "100%";
  video.style.maxWidth = "400px";
  video.style.display = "block";

  const photoButton = document.createElement("button");
  photoButton.textContent = "Take Photo";

  const message = document.createElement("p");
  message.textContent = "Starting camera...";

  container.append(video, photoButton, message);

  function showPopup(text, buttons) {
    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;" +
      "align-items:center;justify-content:center;z-index:1000;";

    const box = document.createElement("div");
    box.style.cssText =
      "background:#fff;color:#000;padding:20px;border-radius:8px;" +
      "max-width:300px;text-align:center;";

    const p = document.createElement("p");
    p.textContent = text;
    box.appendChild(p);

    buttons.forEach((b) => {
      const btn = document.createElement("button");
      btn.textContent = b.label;
      btn.style.margin = "4px";
      btn.onclick = function () {
        overlay.remove();
        if (b.onClick) b.onClick();
      };
      box.appendChild(btn);
    });

    overlay.appendChild(box);
    document.body.appendChild(overlay);
  }

  function stop() {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      stream = null;
    }
  }

  // called whenever a barcode is found (live scan or photo)
  function handleDetected(code) {
    stop();
    showPopup("Barcode detected: " + code, [
      { label: "Look up product", onClick: () => lookUpBarcode(code) },
      { label: "Scan again", onClick: start },
    ]);
  }

  async function start() {
    message.textContent = "Starting camera...";
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
    } catch (err) {
      message.textContent =
        "Couldn't access the camera. Check permissions (and that you're on https or localhost).";
      return;
    }

    video.srcObject = stream;
    await video.play();

    if (!("BarcodeDetector" in window)) {
      message.textContent =
        "Camera is on. Automatic barcode scanning isn't supported in this browser.";
      return;
    }

    message.textContent = "Point the camera at a barcode.";
    detector = new BarcodeDetector({
      formats: ["ean_13", "ean_8", "upc_a", "upc_e"],
    });

    async function scan() {
      if (!stream) return;
      try {
        const codes = await detector.detect(video);
        if (codes.length > 0) {
          handleDetected(codes[0].rawValue);
          return;
        }
      } catch (err) {
        // ignore a failed frame
      }
      requestAnimationFrame(scan);
    }
    scan();
  }

  // Take Photo: grab a frame and look for a barcode in it
  photoButton.onclick = async function () {
    if (!stream) {
      message.textContent = "Camera isn't running.";
      return;
    }
    if (!detector) {
      showPopup("Barcode reading isn't supported in this browser.", [
        { label: "OK" },
      ]);
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);

    try {
      const codes = await detector.detect(canvas);
      if (codes.length > 0) {
        handleDetected(codes[0].rawValue);
      } else {
        showPopup("No barcode found. Try again.", [{ label: "OK" }]);
      }
    } catch (err) {
      showPopup("Couldn't read the photo. Try again.", [{ label: "OK" }]);
    }
  };

  async function lookUpBarcode(code) {
    try {
      const response = await fetch(
        "https://world.openfoodfacts.org/api/v0/product/" + code + ".json"
      );
      const data = await response.json();

      if (data.status === 1) {
        showConfirm(data.product?.product_name || code, code);
      } else {
        showPopup("Product not found for barcode " + code, [
          { label: "Scan again", onClick: start },
        ]);
      }
    } catch (err) {
      showPopup("Lookup failed. Check your connection.", [
        { label: "OK", onClick: start },
      ]);
    }
  }

  function showConfirm(name, barcode) {
    container.innerHTML = "";

    const title = document.createElement("p");
    title.textContent = "Found: " + name;

    const expiryLabel = document.createElement("label");
    expiryLabel.textContent = "Expiry Date";
    const expiryInput = document.createElement("input");
    expiryInput.type = "date";

    const quantityLabel = document.createElement("label");
    quantityLabel.textContent = "Quantity";
    const quantityInput = document.createElement("input");
    quantityInput.type = "number";
    quantityInput.min = "1";
    quantityInput.value = "1";

    const addButton = document.createElement("button");
    addButton.textContent = "Add to fridge";
    addButton.onclick = async function () {
      if (expiryInput.value === "" || quantityInput.value < 1) {
        alert("Please complete all fields");
        return;
      }
      const added = await addFood({
        text: name,
        category: "Other",
        storage: "Fridge",
        expiry: expiryInput.value,
        quantity: quantityInput.value,
        barcode: barcode,
      });
      if (!added) {
        return;
      }
      container.innerHTML = "";
      const done = document.createElement("p");
      done.textContent = "Added " + name + "!";
      container.appendChild(done);
    };

    container.append(
      title,
      expiryLabel,
      document.createElement("br"),
      expiryInput,
      document.createElement("br"),
      quantityLabel,
      document.createElement("br"),
      quantityInput,
      document.createElement("br"),
      addButton
    );
  }

  container.stop = stop;
  start();
  return container;
}

export default FoodFormBarcode;