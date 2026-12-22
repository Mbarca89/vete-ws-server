const test = require("node:test");
const assert = require("node:assert/strict");
const EventEmitter = require("node:events");

test("text and files never replay uncertain sends", async (t) => {
  const calls = [];
  let failure;
  let result = { id: { id: "mock" }, ack: 0 };
  class Client extends EventEmitter {
    initialize() { this.emit("ready"); }
    async destroy() {}
    async sendMessage(...args) {
      calls.push(args);
      if (failure) throw new Error(failure);
      return result;
    }
  }
  const key = require.resolve("whatsapp-web.js");
  require.cache[key] = { exports: { Client, LocalAuth: class {},
    MessageMedia: class {
      constructor(mimetype, data, filename) { Object.assign(this, { mimetype, data, filename }); }
    }
  }};
  const client = require("../src/client/client");
  t.after(async () => { await client.destroy(); delete require.cache[key]; });
  await client.initialize();
  const text = require("../src/controllers/sendMessage");
  const file = require("../src/controllers/sendFileMessage");
  const req = { body: { number: "5490000000000", message: "test", file: "YQ==", mimeType: "application/pdf" }};
  const res = { status(code) { return { json: () => code }; } };
  assert.equal(await file(req, res), 200);
  assert.equal(calls[0][1].filename, "receta.pdf");
  result = undefined;
  assert.equal(await text(req, res), 200);
  result = { ack: 0 };
  req.body.mimeType = "image/png";
  assert.equal(await file(req, res), 200);
  failure = "getMessageModel serialize";
  assert.equal(await file(req, res), 502);
  failure = "No LID";
  assert.equal(await text(req, res), 400);
  failure = "Runtime.callFunctionOn timed out";
  assert.equal(await text(req, res), 504);
  assert.equal(client.isReady(), false);
  assert.equal(calls.length, 6);
});
