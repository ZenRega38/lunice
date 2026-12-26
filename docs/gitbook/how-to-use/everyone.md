# For everyone

How to check a Stellar payment with a link, without an account and without paying anything.

## If someone sent you a receipt

1. **Open the link**, or scan or click the QR code on the PDF.
2. **Look at the address in your browser.** It must start with `https://lunice.vercel.app/verify/`. A fake receipt can carry a QR code that leads somewhere else.
3. **Look at the sign.**
   - Green check: the payment is on the ledger and succeeded.
   - Red cross: it failed, or there is no such payment.
   - Yellow dash: it could not be checked just now. Reload the page.
4. **Scroll down and compare the details.** Is the amount right? Is the receiver your address? Is the time right?

{% hint style="warning" %}
A green check means that the payment happened. It does not mean that it was sent to you. Always compare the amount and the receiver.
{% endhint %}

## If you made a payment and want a receipt

1. **Copy the transaction ID** from your wallet's history. It is 64 letters and numbers long, and is also called the transaction hash. If your wallet links to StellarExpert, you can copy it from there.
2. **Put it after this address** and open it in your browser:

   ```
   https://lunice.vercel.app/verify/
   ```

3. **Scroll down** and choose **Preview or save as PDF**.
4. In the print window, choose **Save as PDF** as the destination, then save.

You can send the PDF or the link. Both lead back to the same check.

## Good to know

- **Checking is free** and cannot move any money.
- **Lunice never asks for your secret key or recovery phrase.** If a page or a person asks for them, it is a scam.
- **The name at the top is not checked.** A shop can put its name on a receipt, and so can anyone else. Trust the amount, the receiver and the time.
- **The page is in English and Indonesian.** The button at the top right changes the language.
