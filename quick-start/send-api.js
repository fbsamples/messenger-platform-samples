/**
 * Copyright 2021-present, Facebook, Inc. All rights reserved.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use strict';

async function sendMessage(senderPsid, message, accessToken) {
  const url = new URL('https://graph.facebook.com/v2.6/me/messages');
  url.searchParams.set('access_token', accessToken);

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipient: { id: senderPsid }, message })
  });

  // Consume the body even if callers only need the HTTP status.
  await response.arrayBuffer();
  if (!response.ok) {
    throw new Error(`Send API returned HTTP ${response.status}`);
  }
}

module.exports = { sendMessage };
