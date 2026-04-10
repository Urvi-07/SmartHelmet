from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

EMAIL_USER = os.getenv("EMAIL_USER")
EMAIL_PASS = os.getenv("EMAIL_PASS")

# Request schema
class EmailRequest(BaseModel):
    to: str = ""
    subject: str
    message: str
    names: str = ""
    phones: str = ""
    emails: str = ""
    relationships: str = ""

def parse_csv(value: str):
    return [v.strip() for v in (value or "").split(",") if v.strip()]


def build_contacts_block(names, phones, emails, relationships):
    rows = []
    max_len = max(len(names), len(phones), len(emails), len(relationships), 1)
    for i in range(max_len):
        n = names[i] if i < len(names) else ""
        p = phones[i] if i < len(phones) else ""
        e = emails[i] if i < len(emails) else ""
        r = relationships[i] if i < len(relationships) else ""
        rows.append(f"{i + 1}. Name: {n or '-'}, Phone: {p or '-'}, Email: {e or '-'}, Relationship: {r or '-'}")
    return "\n".join(rows)


def send_email(to_emails, subject, message):
    try:
        msg = MIMEMultipart()
        msg["From"] = EMAIL_USER
        msg["To"] = ", ".join(to_emails)
        msg["Subject"] = subject

        msg.attach(MIMEText(message, "plain"))

        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()
        server.login(EMAIL_USER, EMAIL_PASS)
        server.sendmail(EMAIL_USER, to_emails, msg.as_string())
        server.quit()

    except Exception as e:
        raise Exception(f"Email failed: {str(e)}")
    

@app.post("/send-email")
def send_email_api(data: EmailRequest):
    try:
        names = parse_csv(data.names)
        phones = parse_csv(data.phones)
        emails = parse_csv(data.emails)
        relationships = parse_csv(data.relationships)

        recipients = emails if emails else parse_csv(data.to)
        if not recipients:
            raise HTTPException(status_code=400, detail="No recipient email provided")

        contacts_block = build_contacts_block(names, phones, emails, relationships)
        full_message = (
            f"{data.message}\n\n"
            f"Emergency Contacts:\n"
            f"{contacts_block}"
        )

        send_email(recipients, data.subject, full_message)
        return {"status": "success", "message": f"Email sent to {len(recipients)} recipient(s)"}
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))