/**
 * Copyright 2018-present, Facebook, Inc. All rights reserved.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 *
 *
 * Starter Project for Marketing bot of the Messenger Platform Inter-bot Tutorial
 *
 * Use this project as the starting point for following the tutorial.
 *
 * https://blog.messengerdevelopers.com/transferring-customer-support-requests-between-facebook-pages-241e23c7000c
 *
 */

'use strict';

// Imports dependencies and set up http server
const
    request = require('request'),
    express = require('express'),
    body_parser = require('body-parser'),
    { verifyRequestSignature } = require('../../utils/webhook-signature'),
    access_token = process.env.ACCESS_TOKEN,
    app = express().use(body_parser.json({ verify: verifyRequestSignature })); // creates express http server

// Sets server port and logs message on success
app.listen(process.env.PORT || 5000, () => console.log('webhook is listening'));

// Accepts POST requests at the /webhook endpoint
app.post('/webhook', (req, res) => {
    // Parse the request body from the POST
    let body = req.body;

    // Check the webhook event is from a Page subscription
    if (body.object === 'page') {
        body.entry.forEach(entry => {
            if (entry.messaging) {
                // Gets the body of the webhook event
                let webhook_event = entry.messaging[0];

                // Get the sender PSID
                let sender_psid = webhook_event.sender.id;
                console.log(`Sender PSID: ${sender_psid}`);

                // Check if the event is a message or postback and
                // pass the event to the appropriate handler function
                if (webhook_event.message) {
                    handleMessage(sender_psid, webhook_event.message);
                }
            } else if (entry.changes) {
                processComments(entry.changes[0].value);
            }
        });

        // Return a '200 OK' response to all events
        res.status(200).send('EVENT_RECEIVED');

    } else {
        // Return a '404 Not Found' if event is not from a page subscription
        res.sendStatus(404);
    }

});

// Processes incoming posts to page to get ID of the poster
function processComments(comment) {
    let comment_id;
    if (comment.item == 'post') {
        comment_id = comment.post_id;
    } else if (comment.item == 'comment') {
        comment_id = comment.comment_id;
    }
    console.log("id: " + comment_id);
    let encode_message = encodeURIComponent(comment.message);
    let message_body = `Thank you for your question, to better assist you I am passing you to our support department. Click the link below to be transferred. https://m.me/acmeincsupport?ref=${encode_message}`;
    let request_body = {
        "message": message_body
    };
    request({
        "uri": `https://graph.facebook.com/v2.12/${comment_id}/private_replies`,
        "qs": {"access_token": access_token},
        "method": "POST",
        "json": request_body
    }, (err, res) => {
        if (!err) {
            console.log("Private reply sent");
        }
    });
}

// Accepts GET requests at the /webhook endpoint
app.get('/webhook', (req, res) => {
    const verifyToken = process.env.VERIFY_TOKEN;
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode !== 'subscribe' || typeof token !== 'string' || !token ||
        typeof challenge !== 'string' || !challenge) {
        return res.sendStatus(400);
    }
    if (!verifyToken || token !== verifyToken) {
        return res.sendStatus(403);
    }

    console.log('WEBHOOK_VERIFIED');
    res.status(200).type('text/plain').set('X-Content-Type-Options', 'nosniff').send(challenge);
});

function callSendAPI(sender_psid, response) {
    // Construct the message body
    let request_body = {
        "recipient": {
            "id": sender_psid
        },
        "message": response
    };

    // Send the HTTP request to the Messenger Platform
    request({
        "uri": "https://graph.facebook.com/v2.6/me/messages",
        "qs": {"access_token": access_token},
        "method": "POST",
        "json": request_body
    }, (err, res, body) => {
        if (!err) {
            console.log('message sent!')
        } else {
            console.error("Unable to send message:" + err);
        }
    });
}
