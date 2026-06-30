const TO_EMAIL = process.env.CONTACT_TO_EMAIL || "ktmulti19@gmail.com";
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "KT Multiservices <onboarding@resend.dev>";

function sendJson(response, statusCode, payload) {
  response.setHeader("Content-Type", "application/json");
  response.status(statusCode).send(JSON.stringify(payload));
}

function sanitize(value) {
  return String(value || "").trim();
}

function escapeHtml(value) {
  return sanitize(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

module.exports = async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return sendJson(response, 405, { ok: false, error: "Method not allowed." });
  }

  if (!process.env.RESEND_API_KEY) {
    return sendJson(response, 500, {
      ok: false,
      error: "Email delivery is not configured. Missing RESEND_API_KEY."
    });
  }

  let body = request.body || {};
  if (typeof request.body === "string") {
    try {
      body = JSON.parse(request.body || "{}");
    } catch (error) {
      return sendJson(response, 400, { ok: false, error: "Invalid request body." });
    }
  }
  const fullName = sanitize(body.fullName);
  const email = sanitize(body.email);
  const phone = sanitize(body.phone);
  const service = sanitize(body.service);
  const message = sanitize(body.message);
  const formType = sanitize(body.formType) || "Contact form";
  const preferredDate = sanitize(body.preferredDate);

  if (!fullName || !email || !phone || !service || !message) {
    return sendJson(response, 400, {
      ok: false,
      error: "Please complete name, email, phone, service, and message."
    });
  }

  const subject = `New ${formType} submission - ${service}`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #15233a;">
      <h2 style="color: #061a35;">New KT Multiservices Submission</h2>
      <p><strong>Form:</strong> ${escapeHtml(formType)}</p>
      <p><strong>Full Name:</strong> ${escapeHtml(fullName)}</p>
      <p><strong>Email Address:</strong> ${escapeHtml(email)}</p>
      <p><strong>Phone Number:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Service Requested:</strong> ${escapeHtml(service)}</p>
      ${preferredDate ? `<p><strong>Preferred Date:</strong> ${escapeHtml(preferredDate)}</p>` : ""}
      <p><strong>Message:</strong></p>
      <p>${escapeHtml(message).replace(/\n/g, "<br />")}</p>
    </div>
  `;

  const text = [
    "New KT Multiservices Submission",
    `Form: ${formType}`,
    `Full Name: ${fullName}`,
    `Email Address: ${email}`,
    `Phone Number: ${phone}`,
    `Service Requested: ${service}`,
    preferredDate ? `Preferred Date: ${preferredDate}` : "",
    "Message:",
    message
  ].filter(Boolean).join("\n");

  try {
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [TO_EMAIL],
        reply_to: email,
        subject,
        html,
        text
      })
    });

    const resendBody = await resendResponse.json().catch(() => ({}));

    if (!resendResponse.ok) {
      return sendJson(response, 502, {
        ok: false,
        error: resendBody.message || "Resend could not deliver the email."
      });
    }

    return sendJson(response, 200, { ok: true, id: resendBody.id });
  } catch (error) {
    return sendJson(response, 500, {
      ok: false,
      error: "The email service could not be reached. Please try again."
    });
  }
};
