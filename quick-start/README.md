# Quick Start Tutorial - Finished Project

This is the final code for the [Messenger Platform quick start tutorial](https://developers.facebook.com/docs/messenger-platform/getting-started/quick-start). 

If you want to follow the quick start from scratch, download the starter code from the [Quick Start Folder](https://github.com/fbsamples/messenger-platform-samples/tree/master/quick-start) of this repo.

### Running the sample

Use Node.js 22 or newer. Run `npm install` from this directory, set `VERIFY_TOKEN`, `PAGE_ACCESS_TOKEN`, `APP_SECRET`, and `PORT` as described in the tutorial, then run `npm start`. Run `npm test` to check Send API requests with a mocked `fetch`; no credentials or network calls are needed for the tests.

### Verify your webhook

Choose a random string for `VERIFY_TOKEN` and set it in the environment where you run the sample. In the App Dashboard's webhook settings, enter the same value in **Verify token** and use your app's public HTTPS URL ending in `/webhook` as the **Callback URL**. The verify token is a value you choose, not your Page access token or app secret. Keep all three out of source control.

Start the sample before clicking **Verify and Save**. If verification fails, check that the callback reaches `/webhook` and that both copies of `VERIFY_TOKEN` match exactly. Restart the sample after changing its environment. A successful verification logs `WEBHOOK_VERIFIED`; it does not confirm that message events are subscribed.

### More Resources

To learn more about the Messenger Platform, check out these other resources:

- **[📚 Docs Docs Docs](https://developers.facebook.com/docs/messenger-platform/)**: Learn about all the features available for building awesome Messenger bots.
- **[📱 Advanced Sample Apps](https://github.com/fbsamples/messenger-bot-samples)**: Download our samples that show off some of the Platform's most popular features.
- **[😺 Developer Community](https://www.facebook.com/groups/messengerplatform/)**: Join our developer community! Get help. Give help. Ship ❤️
