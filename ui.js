// ui.js: connects the page to logic.js and handles localStorage (R7).

(function () {
  var STORAGE_KEY = "clinicTokensData";
  var clinic = createClinic(loadSavedData());

  var form = document.getElementById("book-form");
  var nameInput = document.getElementById("name");
  var phoneInput = document.getElementById("phone");
  var callNextBtn = document.getElementById("call-next-btn");
  var cancelInput = document.getElementById("cancel-token");
  var cancelBtn = document.getElementById("cancel-btn");
  var messageEl = document.getElementById("message");
  var tokensBody = document.getElementById("tokens-body");
  var tokensTable = document.getElementById("tokens-table");
  var tokensEmpty = document.getElementById("tokens-empty");

  function loadSavedData() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return undefined;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        return undefined;
      }

      var data = {};
      if (typeof parsed.limit === "number") {
        data.limit = parsed.limit;
      }
      if (Array.isArray(parsed.tokens)) {
        data.tokens = parsed.tokens;
      }
      return data;
    } catch (e) {
      return undefined;
    }
  }

  function saveData() {
    var tokens = clinic.getTokens();
    var nextToken = 1;
    for (var i = 0; i < tokens.length; i++) {
      if (typeof tokens[i].token === "number" && tokens[i].token >= nextToken) {
        nextToken = tokens[i].token + 1;
      }
    }

    var data = {
      limit: 20,
      nextToken: nextToken,
      tokens: tokens
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      showMessage("Could not save data in this browser.", true);
    }
  }

  function showMessage(text, isError) {
    messageEl.textContent = text;
    messageEl.className = isError ? "error" : "success";
  }

  function clearMessage() {
    messageEl.textContent = "";
    messageEl.className = "";
  }

  function renderTokens() {
    var tokens = clinic.getTokens();
    tokensBody.innerHTML = "";

    if (tokens.length === 0) {
      tokensTable.style.display = "none";
      tokensEmpty.style.display = "block";
      return;
    }

    tokensTable.style.display = "table";
    tokensEmpty.style.display = "none";

    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      var tr = document.createElement("tr");

      var tdToken = document.createElement("td");
      tdToken.textContent = String(t.token);
      tr.appendChild(tdToken);

      var tdName = document.createElement("td");
      tdName.textContent = t.name;
      tr.appendChild(tdName);

      var tdPhone = document.createElement("td");
      tdPhone.textContent = t.phone;
      tr.appendChild(tdPhone);

      var tdStatus = document.createElement("td");
      tdStatus.textContent = t.status;
      tdStatus.className = "status-" + t.status;
      tr.appendChild(tdStatus);

      tokensBody.appendChild(tr);
    }
  }

  // Task 5: UI structure + load/save/restore wiring. Action handlers are connected in Task 6.
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    showMessage("Booking action will be connected in Task 6.", true);
  });

  callNextBtn.addEventListener("click", function () {
    showMessage("Call-next action will be connected in Task 6.", true);
  });

  cancelBtn.addEventListener("click", function () {
    showMessage("Cancel action will be connected in Task 6.", true);
  });

  renderTokens();
  clearMessage();
})();
