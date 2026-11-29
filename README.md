# DhvaniSync

Team: Harshita Thakur, Aditi Singh, Atharva Raghuvanshi

A voice-first accessibility prototype for visually impaired and low-vision people in India. It helps the user find, scan, and verify a UPI QR code before paying: the app guides the camera by voice, reads the payee name and amount aloud in Hindi (English fallback), and asks for a spoken yes or no. After a yes, one tap opens the user's UPI app with the scanned payment link.

It is a prototype of a feature meant to live inside UPI apps. It does not move money and it does not detect fraud. It only reads aloud what the QR code says, so the user can decide.

## Run with Docker (one command)
```
docker compose up --build
```
Then open http://localhost:3000 in Chrome. The app starts without any keys or environment variables (there is no .env file to set).

Camera and microphone need a secure page. `http://localhost` counts as secure. On a phone, use an https link.

## How to use
1. Tap anywhere (or press space) to start. The app speaks a welcome.
2. Say "scan QR" (or tap again). Move the phone slowly; the app says left, right, up, down, closer, or back.
3. When the code is found, the app reads the payee name and amount. Say "haan / yes" or "nahi / no".
4. After yes, tap the screen to open your UPI app. The app never enters a PIN.

Other commands: repeat, help, stop. If your answer is not understood twice, touch mode starts: tap once for yes, press and hold for no.

Add `?debug=1` to the URL to see detector status. Add `?qr=1` to show a large test QR (needs internet) to scan with another phone.

## Files
- `index.html`: the page (one large button, hidden live text for screen readers)
- `style.css`: high-contrast look, light and dark
- `parser.js`: reads the UPI link (payee address, name, amount)
- `speech.js`: Hindi and English messages, speaking, listening, yes/no understanding
- `scanner.js`: camera, QR detection (built-in detector, jsQR, ZXing), audio guidance
- `app.js`: the main flow, taps, redirect to the UPI app, test QR mode
- `vendor/`: local copies of jsQR and ZXing (add the two files described in `vendor/README.txt`)
- `Dockerfile`, `docker-compose.yml`: serve the app with nginx on port 3000

## What it depends on
- Browser speech recognition and speech synthesis (Chrome on Android works best). Chrome's speech recognition uses the browser's speech service, so it needs internet.
- jsQR and ZXing, open-source QR libraries. The app loads them from the `vendor` folder first (see `vendor/README.txt` for the two files to put there) and falls back to a CDN if they are missing.
- No backend, no database, no secret keys. No camera images or payment details are stored or sent by the app.

## Known limits
Noisy places reduce speech accuracy (touch mode is the fallback). Hindi voice must be installed on the phone. Only `upi://pay` QR codes are supported (other formats such as BharatQR are reported as "not a UPI code"). Not yet tested with a large group of visually impaired users.
