/**
 * Copyright 2021-present, Facebook, Inc. All rights reserved.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const appPath = require.resolve('./app');
const appSource = readFileSync(appPath, 'utf8');
const noop = () => {};

function replyTo(message) {
  const replies = [];
  const context = {
    console: { log: noop, error: noop },
    process: { env: {} },
    require(name) {
      switch (name) {
        case 'dotenv':
          return { config: noop };
        case 'express':
          return () => ({ use: noop, get: noop, post: noop, listen: noop });
        case 'body-parser':
          return { urlencoded: noop, json: noop };
        case '../utils/webhook-signature':
          return { verifyRequestSignature: noop };
        case './send-api':
          return { sendMessage: async (_sender, reply) => { replies.push(reply); } };
        default:
          throw new Error(`Unexpected dependency: ${name}`);
      }
    },
  };
  runInNewContext(appSource, context, { filename: appPath });
  context.handleMessage('test-recipient', message);
  assert.equal(replies.length, 1);
  return replies[0];
}

test('asks for an image when a fallback attachment has no payload', () => {
  const reply = replyTo({ attachments: [{ type: 'fallback' }] });

  assert.equal(reply.text, 'Please send me an image.');
  assert.equal(reply.attachment, undefined);
});

test('asks for an image instead of using an audio URL as a picture', () => {
  const reply = replyTo({
    attachments: [{ type: 'audio', payload: { url: 'https://example.invalid/sample.mp3' } }],
  });

  assert.equal(reply.text, 'Please send me an image.');
  assert.equal(reply.attachment, undefined);
});

test('uses an image attachment in the picture confirmation template', () => {
  const url = 'https://example.invalid/sample.png';
  const reply = replyTo({ attachments: [{ type: 'image', payload: { url } }] });

  assert.equal(reply.attachment.type, 'template');
  assert.equal(reply.attachment.payload.elements[0].image_url, url);
});

test('echoes text and asks for an image', () => {
  const reply = replyTo({ text: 'Hello' });

  assert.equal(reply.text, "You sent the message: 'Hello'. Now send me an image!");
});
