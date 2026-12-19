# MatrixMate

**Interactive Matrix Calculator with an AI-Powered Math Companion**

MatrixMate is a lightweight, responsive web application for practicing six core matrix operations. The calculator runs in the browser and does not need the AI service to calculate. An optional AI Math Companion named **Mati** uses a serverless API endpoint to explain Linear Algebra concepts and answer follow-up questions.

## 1. Features

- Matrix Addition, Subtraction, Multiplication, Transpose, Determinant, and Inverse.
- Dynamic matrix dimensions from 1 × 1 through 5 × 5.
- Positive, negative, decimal, and zero values.
- Dimension and numeric-input validation with readable error messages.
- Determinant computed using Gaussian elimination with partial pivoting.
- Inverse computed using Gauss–Jordan elimination on an augmented matrix.
- Light and dark themes, with the selected theme saved in `localStorage`.
- Optional interface sounds, generated with the Web Audio API and controlled by the user.
- Calculation history saved in `localStorage` (up to 15 recent calculations).
- Formula reference for all six operations.
- Mati chat interface with conversation context, loading feedback, retry behavior, and offline/API error states.
- Five dedicated application views: Home, Calculator, Ask Mati, History, and Settings.
- Premium lavender/violet visual system with layered cards, glass-like surfaces, subtle 3D hover tilt, animated results, and Mati mascot movement.
- Responsive navigation and mobile-friendly matrix editors.
- Reduced-motion preference control, plus support for the operating system's `prefers-reduced-motion` setting.

## 2. Technology and architecture

### Frontend

The frontend uses HTML5, CSS3, and vanilla JavaScript. It has no frontend framework or runtime package dependency. The browser loads the JavaScript files in order from `index.html`.

- `js/matrix.js` — matrix validation, determinant, inverse, and number formatting.
- `js/operations.js` — the six matrix operations and their formula/method descriptions.
- `js/app.js` — matrix editor, result rendering, calculation history UI, and calculator events.
- `js/navigation.js` — five-view application navigation, dashboard composition, settings controls, and restrained 3D interactions.
- `js/theme.js` — light/dark theme and persistence.
- `js/sounds.js` — optional Web Audio sound effects and persistence.
- `js/history.js` — calculation history persistence.
- `js/chatbot.js` — chat interface and requests to the backend.

### Backend

`api/chat.js` is a Vercel serverless function exposed at `POST /api/chat`. It validates the chat payload, applies a basic per-instance request limit, adds Mati's tutor instructions, and sends the conversation to the Google Gemini `generateContent` API. The API key is read only from the server environment variable `GEMINI_API_KEY` and is sent to Google in the `x-goog-api-key` request header. It is never included in frontend code or returned to the browser.

Configure these server-side variables:

- `GEMINI_API_KEY` — private key generated in Google AI Studio.
- `GEMINI_MODEL` — Gemini model identifier available to your API project (default: `gemini-3.5-flash-lite`).

### Data storage

Theme, sound preference, and calculation history are stored in the browser's `localStorage` on the current device. Chat conversations are kept in the active page session and sent to the configured backend when a user submits a message. Matrix calculations do not leave the browser.

## 3. Run the calculator locally

### Option A — Open the HTML file

1. Download and extract the project folder.
2. Open `index.html` in a modern browser.
3. Use the calculator, formula reference, theme toggle, sound toggle, and local calculation history.

The calculator does not require a running backend. The AI chat requires an internet connection and a working `/api/chat` endpoint, so it will show a retryable connection/service message when opened directly from a file or from a static-only server.

### Option B — Use Python's static web server

From the project root:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`. The calculator works normally. This static server does not run the AI serverless function.

### Option C — Run the full app, including AI chat

You need Node.js 18 or later, a Vercel account, and a Gemini API key from Google AI Studio.

1. Install the Vercel CLI:

   ```bash
   npm install --global vercel
   ```

2. Copy `.env.example` to `.env.local` (in Windows File Explorer, make sure the filename is exactly `.env.local`, not `.env.local.txt`).
3. Open `.env.local`. Keep the variable name on the left of `=` and replace only the placeholder on the right. Do not paste a bare key by itself:

   ```dotenv
   GEMINI_API_KEY=PASTE_YOUR_NEW_GEMINI_API_KEY_HERE
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```

4. Start the Vercel development server from the project root:

   ```bash
   vercel dev
   ```

5. Open the local URL printed by the CLI (usually `http://localhost:3000`). Test the chat from that origin.

**Important:** The backend specifically reads `process.env.GEMINI_API_KEY`. If Mati says the AI service is not configured, check that `.env.local` is saved in the same folder as `package.json`, that the line starts with `GEMINI_API_KEY=`, and that you started the project with `vercel dev` (not Live Server or Python static server). Restart `vercel dev` after editing the file. `.env.local` contains a secret. Never upload it to GitHub, send it in screenshots, or put the key in HTML or frontend JavaScript. The `.gitignore` file excludes environment files.

## 4. Configure and deploy to Vercel

### GitHub

1. Create a new, empty GitHub repository named `matrixmate`.
2. Open a terminal in this project folder and run:

   ```bash
   git init
   git add .
   git commit -m "Build MatrixMate matrix calculator"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/matrixmate.git
   git push -u origin main
   ```

3. Replace `YOUR-USERNAME` with the GitHub account that owns the repository.
4. Confirm that `.env.local` is not in the staged or uploaded files. The `.env.example` file is safe to commit because it contains no real credential.

### Vercel

1. Sign in to Vercel and choose **Add New → Project**.
2. Import the `matrixmate` GitHub repository.
3. Keep the project root as the repository root. No frontend build command is required.
4. In **Project Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` — your private Google AI Studio API key.
   - `GEMINI_MODEL` — a Gemini model available to your API project, such as `gemini-3.5-flash-lite`.
5. Add the variables to the environments you intend to use (Preview and Production, as appropriate).
6. Deploy the project. Vercel serves the root HTML/CSS/JS files and deploys `api/chat.js` as a serverless function.
7. After changing environment variables, redeploy so the function receives the updated configuration.
8. Open the deployed Vercel URL. Test the calculator first, then send Mati a question and a follow-up question.

A successful frontend deployment does not by itself prove that the AI integration works. The AI test must be performed after a valid server-side key, endpoint, mode, and model have been configured. API usage may incur charges under the provider account. A public URL is created by Vercel during deployment; this source package has not been deployed to an account on the group's behalf.

## 5. API contract

### Request

`POST /api/chat`

```json
{
  "messages": [
    { "role": "user", "content": "How do I find a determinant?" },
    { "role": "assistant", "content": "For a square matrix..." },
    { "role": "user", "content": "Can you show a 2 by 2 example?" }
  ]
}
```

The endpoint accepts 1–12 recent messages, allows only `user` and `assistant` roles, limits each message to 4,000 characters, caps the serialized payload at 20 KB, and requires the last message to be from the user.

### Success response

```json
{ "reply": "For a 2 × 2 matrix..." }
```

### Error response

```json
{ "error": "The AI service is temporarily unavailable. Please try again." }
```

The frontend displays an error and a retry button rather than inventing an AI answer when the network or service fails.

## 6. Mathematical implementation

Let A and B be matrices, and let C be the result.

| Operation | Rule / condition | Implementation |
|---|---|---|
| Addition | Same dimensions; `cᵢⱼ = aᵢⱼ + bᵢⱼ` | Add corresponding entries. |
| Subtraction | Same dimensions; `cᵢⱼ = aᵢⱼ − bᵢⱼ` | Subtract corresponding entries. |
| Multiplication | Columns of A = rows of B; `cᵢⱼ = Σ aᵢₖbₖⱼ` | Row-by-column dot products. |
| Transpose | `Aᵀ`; m × n becomes n × m | Exchange row and column indices. |
| Determinant | Square matrix only | Gaussian elimination with partial pivoting; multiply pivots and account for row-swap sign. |
| Inverse | Square matrix with nonzero determinant | Gauss–Jordan elimination on `[A | I]`; the right-hand side becomes `A⁻¹`. |

The calculations use JavaScript floating-point numbers (IEEE 754 double precision). Displayed values are rounded to at most six decimal places; the stored calculation is not rounded before display. The engine rejects non-finite results and reports singular matrices when an inverse does not exist.

## 7. Automated tests

Run:

```bash
npm test
```

The Node.js test suite checks addition, subtraction, multiplication, transpose, determinants (including row swaps), inverse calculations, 1 × 1 cases, singular matrices, non-square inputs, incompatible dimensions, invalid matrix shapes, and number formatting.

## 8. Manual quality-assurance checklist

- [ ] Try all six operations with valid matrices.
- [ ] Try different dimensions from 1 × 1 through 5 × 5.
- [ ] Try negative and decimal values, zero, blank cells, and invalid values.
- [ ] Try addition/subtraction with unequal dimensions.
- [ ] Try multiplication with mismatched inner dimensions.
- [ ] Try determinant and inverse with a non-square matrix.
- [ ] Try inverse on a singular matrix, such as `[[1, 2], [2, 4]]`.
- [ ] Switch between light and dark modes, then reload the page.
- [ ] Toggle sounds on and off. Sound is not played automatically on page load.
- [ ] Calculate more than once, reload, and check history persistence.
- [ ] Copy a result and load a saved calculation.
- [ ] Open and close Mati, try a follow-up, and test the retry behavior.
- [ ] Test with the device offline and with the AI environment variables missing.
- [ ] Check mobile and desktop widths.
- [ ] Inspect the deployed browser console and the Vercel function logs for runtime errors.

## 9. Security and deployment notes

- The frontend never receives the provider API key.
- The backend validates method, request size (when a content length is supplied), message count, roles, and message lengths.
- The backend uses a basic in-memory per-instance limit of 20 requests per hour per observed client IP. Serverless instances can scale independently and may restart, so this is best-effort abuse protection, not a durable global quota. For a public production deployment, add a shared rate-limit store or Vercel Firewall/WAF rules and provider-side usage limits.
- Provider error bodies and credentials are not returned to the browser.
- AI chat needs an internet connection; all six calculator operations remain local.
- Do not claim that the project is deployed or that AI was tested against a live account until the group completes those steps with its own credentials.

## 10. Project brief alignment

The project demonstrates the MATH 018 Long Examination 2 brief's suggested Matrix Calculator idea and its listed matrix operations, determinants, and inverses. It provides a working input-process-output program, a web-based interface, source code, execution instructions, and sample computations. The group's final PDF documentation should still include the actual member names, screenshots from the finished running application, and any references or API provider terms used.


## Visual refinement
The `css/professional.css` layer adds a multi-tone studio background, dimensional surfaces, refined typography contrast, and explicit dark-theme readability while preserving the existing application logic and integrations.
