/**
 * Copyright 2018-present, Facebook, Inc. All rights reserved.
 *
 * This source code is licensed under the license found in the
 * LICENSE file in the root directory of this source tree.
 *
 *
 * Starter Project for Support bot of the Messenger Platform Inter-bot Tutorial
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
    app = express().use(body_parser.json({ verify: verifyRequestSignature })); // creates express http server

// Sets server port and logs message on success
app.listen(process.env.PORT || 5001, () => console.log('webhook is listening'));

// Accepts POST requests at the /webhook endpoint
app.post('/webhook', (req, res) => {

    // Parse the request body from the POST
    let body = req.body;

    // Check the webhook event is from a Page subscription
    if (body.object === 'page') {

        body.entry.forEach(entry => {

            // Gets the body of the webhook event
            let webhook_event = entry.messaging[0];
            console.log(webhook_event);

            // Get the sender PSID
            let sender_psid = webhook_event.sender.id;
            console.log(`Sender PSID: ${sender_psid}`);

            // Check if the event is a message or postback and
            // pass the event to the appropriate handler function
            if (webhook_event.message) {
                handleMessage(sender_psid, webhook_event.message);
            } else if (webhook_event.postback) {
                handleIncoming(sender_psid, webhook_event.postback);
            } else if (webhook_event.referral) {
                handleIncoming(sender_psid, webhook_event.referral);
            }
        });

        // Return a '200 OK' response to all events
        res.status(200).send('EVENT_RECEIVED');

    } else {
        // Return a '404 Not Found' if event is not from a page subscription
        res.sendStatus(404);
    }

});

// Accepts GET requests at the /webhook endpoint
app.get('/webhook', (req, res) => {
    const verifyToken = process.env.TOKEN;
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

// Handle incoming messages to bot
function handleMessage(sender_psid, received_message) {
    let response;

    if (received_message.text.replace(/[^\w\s]/gi, '').trim().toLowerCase()) {
        response = {
            "text": `You sent the message: "${received_message.text}".`
        };

    } else {
        response = {
            "text": `Sorry, I don't understand what you mean.`
        }
    }

    // Send the response message
    callSendAPI(sender_psid, response);
}

// Handle incoming messages from marketing bot
function handleIncoming(sender_psid, received_postback) {
    let response;
    if (received_postback.ref) {
        response = {"text": `Nice to see you again. I have your original message, "${received_postback.ref}". \n Let me see how I can help.`}
    } else {
        let payload = received_postback.payload;
        if (payload === 'get_started') {
            response = {"text": `Welcome. I have your original message, "${received_postback.referral.ref}". \n Let me see how I can help.`}
        }
    }
    // Send the message to acknowledge the postback
    callSendAPI(sender_psid, response);
}

// Sends response messages via the Send API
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
        "qs": {"access_token": process.env.ACCESS_TOKEN},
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
