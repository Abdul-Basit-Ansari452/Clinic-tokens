// logic.js: clinic token rules only (no DOM, no localStorage).

function createClinic(options) {
  var opts = options || {};
  var limit = (typeof opts.limit === "number" && opts.limit > 0) ? opts.limit : 20;
  var tokens = Array.isArray(opts.tokens) ? opts.tokens.map(function (t) {
    return {
      token: t.token,
      name: t.name,
      phone: t.phone,
      status: t.status
    };
  }) : [];

  var nextToken = 1;
  for (var i = 0; i < tokens.length; i++) {
    if (typeof tokens[i].token === "number" && tokens[i].token >= nextToken) {
      nextToken = tokens[i].token + 1;
    }
  }

  function book(input) {
    var data = input || {};
    var name = typeof data.name === "string" ? data.name.trim() : "";
    var phone = typeof data.phone === "string" ? data.phone.trim() : "";

    if (!name || !phone) {
      return { ok: false, error: "Name and phone number are required." };
    }

    var activeCount = 0;
    var phoneCount = 0;
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].status !== "cancelled") {
        activeCount += 1;
      }
      if (tokens[i].phone === phone) {
        phoneCount += 1;
        if (tokens[i].status === "waiting") {
          return { ok: false, error: "This phone number already has a waiting token." };
        }
      }
    }

    if (activeCount >= limit) {
      return { ok: false, error: "Daily limit reached. No more tokens can be issued today." };
    }

    if (phoneCount >= 2) {
      return { ok: false, error: "This phone number has already booked 2 tokens today." };
    }

    var tokenNumber = nextToken;
    nextToken += 1;
    tokens.push({
      token: tokenNumber,
      name: name,
      phone: phone,
      status: "waiting"
    });

    return { ok: true, token: tokenNumber };
  }

  function cancel(token) {
    var found = null;
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].token === token) {
        found = tokens[i];
        break;
      }
    }

    if (!found) {
      return { ok: false, error: "Token not found." };
    }

    if (found.status !== "waiting") {
      return { ok: false, error: "Only a waiting token can be cancelled." };
    }

    found.status = "cancelled";
    return { ok: true };
  }

  function callNext() {
    var next = null;
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].status === "waiting") {
        if (next === null || tokens[i].token < next.token) {
          next = tokens[i];
        }
      }
    }

    if (!next) {
      return { ok: false, error: "No one is waiting." };
    }

    next.status = "called";
    return { ok: true, token: next.token };
  }

  function getTokens() {
    return tokens.map(function (t) {
      return {
        token: t.token,
        name: t.name,
        phone: t.phone,
        status: t.status
      };
    });
  }

  return {
    book: book,
    cancel: cancel,
    callNext: callNext,
    getTokens: getTokens
  };
}
