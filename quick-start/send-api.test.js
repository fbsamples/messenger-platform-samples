/**
 * Copyright 2021-present, Facebook, Inc. All rights reserved.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { sendMessage } = require('./send-api');

const message = { text: 'Hello' };

test('sends the recipient and message as JSON with an encoded token', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('{}'));

  await sendMessage('test-recipient', message, 'test +&token');

  assert.equal(fetch.mock.callCount(), 1);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url.origin, 'https://graph.facebook.com');
  assert.equal(url.pathname, '/v2.6/me/messages');
  assert.equal(url.searchParams.get('access_token'), 'test +&token');
  assert.equal(options.method, 'POST');
  assert.equal(options.headers['Content-Type'], 'application/json');
  assert.deepEqual(JSON.parse(options.body), {
    recipient: { id: 'test-recipient' },
    message
  });
});

test('reports a non-success HTTP response without including the response body', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('private details', { status: 400 }));

  await assert.rejects(sendMessage('test-recipient', message, 'test-token'), {
    message: 'Send API returned HTTP 400'
  });
});

test('propagates a network failure to the caller', async t => {
  const error = new Error('connection failed');
  t.mock.method(globalThis, 'fetch', async () => { throw error; });

  await assert.rejects(sendMessage('test-recipient', message, 'test-token'), err => err === error);
});
