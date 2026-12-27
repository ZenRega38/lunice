---
description: >-
  Check a Stellar payment with a link. Free, without an account.
icon: user
---

# For everyone

## If someone sent you a receipt

{% stepper %}
{% step %}
### Open the receipt

Open the link, or scan or click the QR code on the PDF.
{% endstep %}

{% step %}
### Look at the address in your browser

It must start with `https://lunice.vercel.app/verify/`. A fake receipt can carry a QR code that leads somewhere else.
{% endstep %}

{% step %}
### Look at the sign

- Green check: the payment is on the ledger and succeeded.
- Red cross: it failed, or there is no such payment.
- Yellow dash: it could not be checked just now. Reload the page.

<figure><img src="../.gitbook/assets/verify-valid.gif" alt="The verify page with a green check and the words Transaction valid"><figcaption><p>Green check: a valid payment.</p></figcaption></figure>

<figure><img src="../.gitbook/assets/verify-invalid.gif" alt="The verify page with a red cross and the words Transaction invalid"><figcaption><p>Red cross: Stellar has no transaction with this ID.</p></figcaption></figure>

<figure><img src="../.gitbook/assets/verify-unknown.gif" alt="The verify page with a yellow dash and the words Not verified yet"><figcaption><p>Yellow dash: the ledger could not be read, so nothing is claimed.</p></figcaption></figure>
{% endstep %}

{% step %}
### Scroll down and compare the details

Is the amount right? Is the receiver your address? Is the time right?

<figure><img src="../.gitbook/assets/verify-scroll.gif" alt="The verify page scrolling from the green check down to the receipt"><figcaption><p>Scroll down, or choose <strong>See the details</strong>, for the receipt.</p></figcaption></figure>
{% endstep %}
{% endstepper %}

{% hint style="warning" %}
A green check means that the payment happened. It does not mean that it was sent to you. Always compare the amount and the receiver.
{% endhint %}

## If you made a payment and want a receipt

{% stepper %}
{% step %}
### Copy the transaction ID

Find it in your wallet's history. It is 64 letters and numbers long, and is also called the transaction hash. If your wallet links to StellarExpert, you can copy it from there.
{% endstep %}

{% step %}
### Put it after this address and open it

```
https://lunice.vercel.app/verify/
```
{% endstep %}

{% step %}
### Save it as a PDF

Scroll down and choose **Preview or save as PDF**. In the print window, choose **Save as PDF** as the destination, then save.
{% endstep %}
{% endstepper %}

<figure><img src="../.gitbook/assets/receipt-pdf.png" alt="A PDF receipt for 0.01 USDC with its details and a QR code" width="315"><figcaption><p>The PDF. Its QR code leads back to the verify page.</p></figcaption></figure>

You can send the PDF or the link. Both lead back to the same check.

## Good to know

- **Checking is free** and cannot move any money.
- **Lunice never asks for your secret key or recovery phrase.** If a page or a person asks for them, it is a scam.
- **The name at the top is not checked.** A shop can put its name on a receipt, and so can anyone else. Trust the amount, the receiver and the time.
- **The page is in English and Indonesian.** The button at the top right changes the language.
