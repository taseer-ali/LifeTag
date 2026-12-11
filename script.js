
let generated = false;

function generateCard() {

    let name = document.getElementById("name").value.trim();
    let blood = document.getElementById("blood").value;
    let contact = document.getElementById("contact").value.trim();
    let person = document.getElementById("person").value.trim();
    let medical = document.getElementById("medical").value.trim();
    let consent = document.getElementById("consent").checked;

    if (name === "" || contact === "") {
        alert("Please enter your name and emergency contact number.");
        return;
    }

    let phoneDigits = contact.replace(/\D/g, "");

    if (!/^\+?[\d\s()-]+$/.test(contact) ||
        phoneDigits.length < 7 || phoneDigits.length > 15) {

        alert("Please enter a valid emergency contact number.");
        return;
    }

    if (consent === false) {
        alert("Please accept the information sharing agreement.");
        return;
    }

    if (person === "") {
        person = "Not provided";
    }

    if (medical === "") {
        medical = "Not provided";
    }

    document.getElementById("cardName").textContent = name;
    document.getElementById("cardBlood").textContent = blood;
    document.getElementById("cardContact").textContent = contact;
    document.getElementById("cardPerson").textContent = person;
    document.getElementById("cardMedical").textContent = medical;

    let data = {
        name: name,
        blood: blood,
        contact: contact,
        person: person,
        medical: medical
    };

    let qrText;

    if (location.protocol === "https:" || location.protocol === "http:") {

        let emergencyURL = new URL("emergency.html", window.location.href);

        emergencyURL.hash = encodeURIComponent(JSON.stringify(data));

        qrText = emergencyURL.href;

    } else {

        qrText = "LifeTag Emergency ID\n"
            + "Name: " + name + "\n"
            + "Blood Group: " + blood + "\n"
            + "Emergency Contact: " + contact + "\n"
            + "Contact Person: " + person + "\n"
            + "Medical Information: " + medical;
    }

    document.getElementById("qrcode").innerHTML = "";

    generated = false;
    setButtons(false);

    try {

        new QRCode(document.getElementById("qrcode"), {
            text: qrText,
            width: 256,
            height: 256,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.M
        });

        document.getElementById("qrMessage").textContent =
            "Scan to access emergency information";

        generated = true;

        setButtons(true);

    } catch (error) {

        document.getElementById("qrcode").innerHTML = "";

        document.getElementById("qrMessage").textContent =
            "QR generation failed.";

        alert("QR generation failed. Check your internet connection or shorten the entered information.");
    }
}

function setButtons(status) {

    document.getElementById("downloadButton").disabled = !status;
    document.getElementById("qrButton").disabled = !status;
    document.getElementById("printButton").disabled = !status;
}

function downloadCard() {

    if (generated === false) {
        alert("Please generate your LifeTag first.");
        return;
    }

    html2canvas(document.getElementById("lifeCard"), {
        scale: 2,
        backgroundColor: null
    }).then(function(canvas) {

        let link = document.createElement("a");

        link.download = "LifeTag-Card.png";
        link.href = canvas.toDataURL("image/png");

        link.click();

    }).catch(function() {
        alert("Card download failed. Please try again.");
    });
}

function downloadQR() {

    if (generated === false) {
        alert("Please generate your QR code first.");
        return;
    }

    let qrCanvas = document.querySelector("#qrcode canvas");

    if (!qrCanvas) {
        alert("QR code is not available.");
        return;
    }

    let canvas = document.createElement("canvas");

    canvas.width = qrCanvas.width + 64;
    canvas.height = qrCanvas.height + 64;

    let context = canvas.getContext("2d");

    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.drawImage(qrCanvas, 32, 32);

    let link = document.createElement("a");

    link.download = "LifeTag-QR.png";
    link.href = canvas.toDataURL("image/png");

    link.click();
}

function resetCard() {

    document.getElementById("name").value = "";
    document.getElementById("blood").selectedIndex = 0;
    document.getElementById("contact").value = "";
    document.getElementById("person").value = "";
    document.getElementById("medical").value = "";
    document.getElementById("consent").checked = false;

    document.getElementById("cardName").textContent = "Your Name";
    document.getElementById("cardBlood").textContent = "--";
    document.getElementById("cardContact").textContent = "Not provided";
    document.getElementById("cardPerson").textContent = "Not provided";
    document.getElementById("cardMedical").textContent = "Not provided";

    document.getElementById("qrcode").innerHTML = "";
    document.getElementById("qrMessage").textContent = "";

    generated = false;

    setButtons(false);
}

document.querySelectorAll("#generator input, #generator select, #generator textarea")
.forEach(function(field) {

    field.addEventListener("input", function() {

        if (generated) {

            generated = false;
            setButtons(false);

            document.getElementById("qrcode").innerHTML = "";

            document.getElementById("qrMessage").textContent =
                "Information changed. Please generate your card again.";
        }
    });
});
