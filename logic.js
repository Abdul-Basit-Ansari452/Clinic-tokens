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

    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].phone === phone && tokens[i].status === "waiting") {
        return { ok: false, error: "This phone number already has a waiting token." };
      }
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
    return { ok: false, error: "Cancel is not available yet." };
  }

  function callNext() {
    return { ok: false, error: "No one is waiting." };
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
