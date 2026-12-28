/* What to do next, for the screen the visitor is on. Used by the case study and the prototype page. */
const PC_STEPS={bank:['Take the call','Listen to the caller','Send the money he asks for','Decide what to do','See what happens next'],other:['Look at the payment','Send it','See what the app does']};
const pcGuide=({scr,id})=>{const b=id==='bank',u=id==='usual',S=b?{form:2,review:2,pause:3,end:4}:{form:0,review:1,pause:2,end:2};
const T={ring:[0,'Your phone is ringing. Tap Accept.'],talk:[1,'Listen, or skip ahead. He says someone is taking your money.'],
form:[S.form,b?'He told you to send $2,400 to yourself. Tap Review.':'Tap Review.'],review:[S.review,b?'Tap Send $2,400.00.':'Tap Send.'],
pause:[S.pause,b?'The bank isn’t on this call. Pick any button to see where it goes.':'The app paused this one. Read the check, then pick any button.'],
cancel:[S.end,'Nothing was sent. Tap What to do next.'],wait:[S.end,'It’s on hold. Tap Done to jump to tomorrow morning.'],lock:[S.end,'It’s the next day. Tap the notification.'],day2:[S.end,'Still paused, with a question about yesterday’s check.'],
call:[S.end,'The payment waits while you call the number on your card.'],lost:[S.end,id==='roof'?'It’s sent. This roofer was real, so the pause cost one extra tap.':'The money is gone. Tap “I think this was a scam”.'],next:[S.end,'What to do after a scam. Tap Done when you’re finished.'],
ok:[S.end,u?'It went straight through, with no extra screen.':'It’s sent.'],home:[S.end,'That’s the whole flow. Try another payment.'],declined:[0,'You hung up, so no money moved. Take the call again to see the pause.'],
other:[S.end,'Keep going, or try another payment.']}[scr];return T&&{i:T[0],t:T[1],steps:PC_STEPS[b?'bank':'other']}};
