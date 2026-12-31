"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const G = require("../model/groove");
const example = require("../model/example.json");

function editor() {
    const messages = [], errors = [];
    const context = vm.createContext({
        outlet: (n,value) => messages.push([n,structuredClone(value)]),
        error: e => errors.push(e)
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname,"gb_m1.js"),"utf8"),context);
    return {context, messages, errors};
}

test("whole inactive bank is populated before a single publication", () => {
    const {context,messages} = editor();
    context.initialize();
    const rows = G.compile(example);
    assert.equal(messages.length, rows.length + 2);
    rows.forEach((row,i) => {
        assert.deepEqual(messages[i],[0,[65536+i,...(row || [0,0,0,8192])]]);
    });
    assert.deepEqual(messages.at(-2),[1,[3840,65536]]);
    messages.length = 0;
    context.transpose(1);
    assert.deepEqual(messages[1152],[0,[1152,2,37,96,8192]]);
    assert.deepEqual(messages.at(-3),[1,[3840,0]]);
    context.resetgroove();
    assert.deepEqual(messages.at(-3),[1,[3840,65536]]);
});

test("saved groove takes precedence over initialization and does not echo", () => {
    const original = editor();
    original.context.initialize();
    original.context.transpose(-1);
    const stored = original.messages.find(([n])=>n===2)[1];
    const restored = editor();
    restored.context.restore(stored);
    restored.context.initialize();
    assert.deepEqual(restored.messages[1152],[0,[65536+1152,2,35,96,8192]]);
    assert.equal(restored.messages.filter(([n]) => n===1).length,1);
    assert.equal(restored.messages.filter(([n]) => n===2).length,0);
});

test("failed edits leave the sounding plan and stored groove alone", () => {
    const {context,messages,errors} = editor();
    context.initialize();
    messages.length = 0;
    context.transpose(128);
    context.replacegroove("bad");
    context.restore(encodeURIComponent('{"version":999}'));
    assert.equal(errors.length,3);
    assert.equal(messages.length,0);
    context.transpose(-2);
    assert.equal(messages[1152][1][2],34);
});

test("replacement can resize the loop, store Unicode and clear all voices", () => {
    const {context,messages} = editor();
    const song = G.add(G.empty(2), {...example.gestures[0],id:"滑り"});
    context.replacegroove(encodeURIComponent(G.serialize(song)));
    assert.deepEqual(messages.at(-3),[1,[1920,65536]]);
    assert.deepEqual(G.parse(decodeURIComponent(messages.at(-2)[1])), song);
    messages.length = 0;
    context.replacegroove(encodeURIComponent(G.serialize(G.empty())));
    assert.ok(messages.slice(0,3840).every(([n,row])=>n===0 && row[1]===0 && row[4]===8192));
});
