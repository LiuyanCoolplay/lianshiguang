import Ably from "ably";

const API_KEY = import.meta.env.VITE_ABLY_KEY;
let ably = null;
let channel = null;
let currentRoom = null;
const listeners = {};

function channelName(roomCode) {
  return `love-dining-${roomCode.trim().toUpperCase()}`;
}

export function connect(roomCode) {
  if (!roomCode || !API_KEY) return;
  const name = channelName(roomCode);
  if (channel && currentRoom === name) return;

  disconnect();

  ably = new Ably.Realtime({ key: API_KEY });
  channel = ably.channels.get(name);
  currentRoom = name;

  channel.subscribe("event", (msg) => {
    const { type, data } = msg.data || {};
    if (!type) return;
    const handlers = listeners[type] || [];
    handlers.forEach((fn) => fn(data));
  });
}

export function send(type, data = {}) {
  if (channel) {
    channel.publish("event", { type, data });
  }
}

export function on(type, callback) {
  if (!listeners[type]) listeners[type] = [];
  listeners[type].push(callback);
  return () => {
    const idx = listeners[type].indexOf(callback);
    if (idx >= 0) listeners[type].splice(idx, 1);
  };
}

export function disconnect() {
  if (channel) {
    channel.unsubscribe();
    channel = null;
  }
  if (ably) {
    ably.close();
    ably = null;
  }
  currentRoom = null;
}
